-- Only the server can call these functions. Never return credentials, QR or reset keys.
grant select on theyep_privacy.choices to service_role;
create function public.vip_privacy(venue text, member_id uuid, expected_version integer, operation text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare c public.clients;
begin
 select * into c from public.clients where id=member_id and restaurant_id=venue
   and session_version=expected_version for update;
 if not found or c.qr_code is null or c.qr_code like 'TAVOLO-%' or
    exists(select 1 from public.clients where restaurant_id=venue and qr_code=c.qr_code and id<>member_id)
 then return null; end if;
 if operation='export' then
   return jsonb_build_object(
    'exported_at',now(),'restaurant',venue,
    'profile',jsonb_build_object('name',c.full_name,'phone',c.phone,'birthday',c.birth_date,'preferences',c.segments,
      'points',c.points,'lunch_stamps',c.lunch_stamps,'last_draw',c.last_draw,'last_visit',c.last_visit,
      'created_at',c.created_at,'whatsapp',c.wa_consent,'personalization',c.wa_personalized),
    'consents',coalesce((select jsonb_agg(to_jsonb(a) order by decided_at) from
      (select decided_at,notice,language,promotions,personalized from theyep_privacy.choices
       where client_id=member_id and restaurant_id=venue) a),'[]'::jsonb),
    'orders_and_chat',coalesce((select jsonb_agg(to_jsonb(o) order by created_at) from
      (select created_at,status,item_title,price,table_number,fulfilment,delivery_address,delivery_postal,estimated_at,
       delivery_fee as delivery_fee_cents,contains_alcohol from public.orders where restaurant_id=venue and client_qr=c.qr_code) o),'[]'::jsonb),
    'messages',coalesce((select jsonb_agg(to_jsonb(m) order by created_at) from
      (select created_at,is_merchant,content from public.messages where restaurant_id=venue and client_qr=c.qr_code) m),'[]'::jsonb)
   );
 end if;
 if operation is distinct from 'erase' then return null; end if;
 if exists(select 1 from public.orders where restaurant_id=venue and client_qr=c.qr_code
   and coalesce(status,'') not in ('Archived','Completed','CHAT_CLIENT','CHAT_MERCHANT'))
 then return jsonb_build_object('blocked',true); end if;
 delete from public.messages where restaurant_id=venue and client_qr=c.qr_code;
 delete from public.orders where restaurant_id=venue and client_qr=c.qr_code and status in ('CHAT_CLIENT','CHAT_MERCHANT');
 -- Remove free text (including kitchen notes), retain closed sale totals and timestamps.
 update public.orders set status='Archived',client_qr='closed-'||gen_random_uuid()::text,
    client_name=null,item_title='—',table_number=null,delivery_address=null,delivery_postal=null,
    request_key=null,request_digest=null
    where restaurant_id=venue and client_qr=c.qr_code;
 delete from public.clients where restaurant_id=venue and id=member_id;
 if not found then raise exception 'account unavailable'; end if;
 return jsonb_build_object('deleted',true);
end $$;
revoke all on function public.vip_privacy(text,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.vip_privacy(text,uuid,integer,text) to service_role;

-- Serialize new VIP orders and chats with deletion. Guest table orders have no VIP account.
create function theyep_privacy.lock_vip() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.client_qr is not null and new.client_qr not like 'TAVOLO-%' then
   perform 1 from public.clients where restaurant_id=new.restaurant_id and qr_code=new.client_qr for key share;
   if not found then raise exception 'account unavailable'; end if;
 end if;
 return new;
end $$;
revoke all on function theyep_privacy.lock_vip() from public,anon,authenticated;
grant execute on function theyep_privacy.lock_vip() to service_role;
create trigger lock_order_vip before insert on public.orders for each row execute function theyep_privacy.lock_vip();
notify pgrst,'reload schema';

set local lock_timeout='2s';
create table public.merchant_email_resets(
 restaurant_id text primary key references public.restaurants(id) on delete cascade,
 challenge uuid not null, digest text not null check(length(digest)=43),
 version integer not null, attempts smallint not null default 0,
 expires_at timestamptz not null default now()+interval '15 minutes',
 unique(challenge,digest)
);
alter table public.merchant_email_resets enable row level security;
revoke all on public.merchant_email_resets from public,anon,authenticated;
grant select,insert,update,delete on public.merchant_email_resets to service_role;

create function public.request_merchant_reset(address text,target_id text,request_id uuid,digests text[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r record; result jsonb:='[]'; n int:=0;
begin
 delete from public.merchant_email_resets where expires_at<=now();
 for r in select id,session_version,trim(split_part(owner_contact,'|',2)) as recipient
   from public.restaurants where lower(trim(split_part(owner_contact,'|',2)))=address
   and (target_id='' or id=target_id) order by id limit 11 for update
 loop
   n:=n+1;
   if n>10 then raise exception 'use a venue-specific link'; end if;
   insert into public.merchant_email_resets(restaurant_id,challenge,digest,version)
     values(r.id,request_id,digests[n],r.session_version)
     on conflict(restaurant_id) do update set challenge=excluded.challenge,digest=excluded.digest,
       version=excluded.version,attempts=0,expires_at=excluded.expires_at;
   result:=result||jsonb_build_array(jsonb_build_object('id',r.id,'recipient',r.recipient));
 end loop;
 return result;
end $$;

create function public.finish_merchant_reset(request_id uuid,candidate text,new_hash text,address text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare hit text; v integer;
begin
 if new_hash is null or new_hash not like 'scrypt$%' then return false; end if;
 perform 1 from public.restaurants where id in
   (select restaurant_id from public.merchant_email_resets where challenge=request_id) order by id for update;
 update public.merchant_email_resets set attempts=attempts+1
 where challenge=request_id and attempts<5 and expires_at>clock_timestamp();
 if not found then return false; end if;
 select restaurant_id,version into hit,v from public.merchant_email_resets
 where challenge=request_id and digest=candidate and expires_at>clock_timestamp();
 if hit is null then return false; end if;
 update public.restaurants set staff_pin=new_hash, recovery_digest=null, session_version=session_version+1
 where id=hit and session_version=v and lower(trim(split_part(owner_contact,'|',2)))=address;
 if not found then return false; end if;
 delete from public.merchant_email_resets where challenge=request_id;
 return true;
end $$;
revoke execute on function public.request_merchant_reset(text,text,uuid,text[]),public.finish_merchant_reset(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.request_merchant_reset(text,text,uuid,text[]),public.finish_merchant_reset(uuid,text,text,text) to service_role;
notify pgrst,'reload schema';

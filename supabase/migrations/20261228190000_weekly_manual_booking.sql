begin;
-- Nullable weekly schedule preserves all existing weekly settings until edited.
alter table public.booking_settings add column weekly jsonb;
create function public.valid_booking_week(week jsonb) returns boolean language plpgsql immutable set search_path=pg_catalog as $$
declare d jsonb; n jsonb; previous int; v int; idx int;
begin
 if week is null then return true; end if;
 if jsonb_typeof(week)<>'array' or jsonb_array_length(week)<>7 then return false; end if;
 for d in select value from jsonb_array_elements(week) loop
  if d='null'::jsonb then continue; end if;
  if jsonb_typeof(d)<>'array' or jsonb_array_length(d)<>4 then return false; end if;
  previous:=0; idx:=0;
  for n in select value from jsonb_array_elements(d) loop
   if jsonb_typeof(n)<>'number' or n::text !~ '^[0-9]+$' then return false; end if;
   if length(n::text)>4 then return false; end if;
   v:=n::text::int;
   if v<previous or v>1440 or v%30<>0 or (idx=0 and v=1440) then return false; end if;
   previous:=v; idx:=idx+1;
  end loop;
 end loop;
 return true;
end $$;
revoke all on function public.valid_booking_week(jsonb) from public,anon,authenticated;
grant execute on function public.valid_booking_week(jsonb) to service_role;
alter table public.booking_settings add constraint valid_weekly_booking check(public.valid_booking_week(weekly));
alter table public.reservations alter column client_id drop not null;
alter table public.reservations add column guest_name text;
alter table public.reservations add constraint reservation_identity check((client_id is not null and guest_name is null) or (client_id is null and guest_name is not null and length(btrim(guest_name)) between 1 and 100));
create or replace function public.booking_slots(venue text, day date, party_size int) returns table(minute int)
language sql stable set search_path=pg_catalog,public as $$
 select m from public.booking_settings s
 cross join lateral (select case when s.weekly is null then
   case when extract(dow from day)::int=any(s.days) then jsonb_build_array(s.lunch_start,s.lunch_end,s.dinner_start,s.dinner_end) else 'null'::jsonb end
   else s.weekly->(extract(dow from day)::int) end as hours) h
 cross join lateral (select generate_series((h.hours->>0)::int,(h.hours->>1)::int-s.duration,30) m union select generate_series((h.hours->>2)::int,(h.hours->>3)::int-s.duration,30)) slots
 cross join lateral (select (day::timestamp+make_interval(mins=>m)) at time zone s.timezone as starts) slot
 where s.restaurant_id=venue and s.enabled and party_size between 1 and 20 and party_size<=s.capacity
 and day between (now() at time zone s.timezone)::date and (now() at time zone s.timezone)::date+60
 and slot.starts>now()
 and party_size+coalesce((select sum(r.party) from public.reservations r where r.restaurant_id=venue and r.status='confirmed'
 and r.start_at<slot.starts+make_interval(mins=>s.duration) and r.end_at>slot.starts),0)<=s.capacity
 order by m
$$;
create or replace function public.booking_save(venue text, settings jsonb) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 insert into public.booking_settings(restaurant_id,enabled,timezone,days,lunch_start,lunch_end,dinner_start,dinner_end,capacity,duration,weekly)
 select venue,x.enabled,x.timezone,x.days,x.lunch_start,x.lunch_end,x.dinner_start,x.dinner_end,x.capacity,x.duration,nullif(settings->'weekly','null'::jsonb)
 from jsonb_to_record(settings) x(enabled boolean,timezone text,days int[],lunch_start int,lunch_end int,dinner_start int,dinner_end int,capacity int,duration int)
 on conflict(restaurant_id) do update set enabled=excluded.enabled,timezone=excluded.timezone,days=excluded.days,lunch_start=excluded.lunch_start,lunch_end=excluded.lunch_end,dinner_start=excluded.dinner_start,dinner_end=excluded.dinner_end,capacity=excluded.capacity,duration=excluded.duration,weekly=case when settings ? 'weekly' then excluded.weekly else booking_settings.weekly end;
 return true;
end $$;
create or replace function public.booking_event() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
declare target text; event_kind text; member uuid;
begin
 if new.client_id is null then return new; end if;
 if TG_OP='INSERT' then target:='merchant'; event_kind:='reservation_request';
 elsif old.status=new.status then return new;
 else
   event_kind:='reservation_'||new.status;
   target:=case when new.status='cancelled' and new.cancelled_by='client' then 'merchant' else 'client' end;
 end if;
 member:=case when target='client' then new.client_id else null end;
 insert into public.app_notifications(restaurant_id,client_id,reservation_id,audience,kind) values(new.restaurant_id,member,new.id,target,event_kind);
 insert into public.push_outbox(subscription_id,restaurant_id,kind) select id,restaurant_id,event_kind from public.push_subscriptions where restaurant_id=new.restaurant_id and role=target and client_id is not distinct from member;
 return new;
end $$;
create function public.booking_manual(venue text, day date, party_size int, minute_index int, guest text, ids text[], label text) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
declare s public.booking_settings; starts timestamptz; ends timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 if coalesce(length(btrim(guest)),0) not between 1 and 100 or coalesce(cardinality(ids),0) not between 1 and 20 or coalesce(length(btrim(label)),0) not between 1 and 160 then return false; end if;
 if not exists(select 1 from public.booking_slots(venue,day,party_size) where minute=minute_index) then return false; end if;
 select * into s from public.booking_settings where restaurant_id=venue;
 starts:=(day::timestamp+make_interval(mins=>minute_index)) at time zone s.timezone;
 ends:=starts+make_interval(mins=>s.duration);
 if exists(select 1 from public.reservations where restaurant_id=venue and status='confirmed' and start_at<ends and end_at>starts and table_ids&&ids) then return false; end if;
 insert into public.reservations(restaurant_id,guest_name,service_date,service_minute,start_at,end_at,party,status,table_ids,table_label)
 values(venue,btrim(guest),day,minute_index,starts,ends,party_size,'confirmed',ids,label);
 return true;
end $$;
revoke all on function public.booking_manual(text,date,int,int,text,text[],text) from public,anon,authenticated;
grant execute on function public.booking_manual(text,date,int,int,text,text[],text) to service_role;
create function public.booking_table_in_use(venue text, ids text[]) returns boolean
language sql stable set search_path=pg_catalog,public as $$
 select exists(select 1 from public.reservations where restaurant_id=venue and status='confirmed'
    and end_at>now() and table_ids&&ids)
$$;
revoke all on function public.booking_table_in_use(text,text[]) from public,anon,authenticated;
grant execute on function public.booking_table_in_use(text,text[]) to service_role;
create or replace function theyep_privacy.maintain(apply_personal boolean default false)
returns void language plpgsql security invoker set search_path='' set timezone='UTC' as $$
declare
 cutoff_chat timestamptz:=now()-interval '90 days';
 cutoff_order timestamptz:=now()-interval '12 months';
 chats bigint; receipts bigint; removed bigint:=0; scrubbed bigint:=0;
 n bigint; expired bigint; counters bigint;
begin
 if not pg_try_advisory_xact_lock(37482951) then return; end if;
 select count(*) into chats from public.orders where status in ('CHAT_CLIENT','CHAT_MERCHANT') and created_at<cutoff_chat;
 select chats+count(*) into chats from public.messages where created_at<cutoff_chat;
 select count(*) into receipts from public.orders where status in ('Archived','Completed')
   and closed_at<cutoff_order and client_qr not like 'closed-%';
 if apply_personal then
   delete from public.orders where status in ('CHAT_CLIENT','CHAT_MERCHANT') and created_at<cutoff_chat;
   get diagnostics removed=row_count;
   delete from public.messages where created_at<cutoff_chat;
   get diagnostics n=row_count;
   removed:=removed+n;
   update public.orders set status='Archived',client_qr='closed-'||gen_random_uuid()::text,
     client_name=null,item_title='—',table_number=null,delivery_address=null,delivery_postal=null,
     request_key=null,request_digest=null
    where status in ('Archived','Completed') and closed_at<cutoff_order and client_qr not like 'closed-%';
   get diagnostics scrubbed=row_count;
   -- Manual reservations need only anonymous operational history after 90 days.
   update public.reservations set guest_name='—'
    where client_id is null and guest_name<>'—' and end_at<cutoff_chat;
 end if;
 delete from public.vip_email_resets where expires_at<=now();
 get diagnostics expired=row_count;
 delete from public.merchant_email_resets where expires_at<=now();
 get diagnostics n=row_count;
 expired:=expired+n;
 delete from public.request_windows where starts<now()-interval '1 day';
 get diagnostics counters=row_count;
 delete from theyep_privacy.retention_runs where run_day<current_date-89;
 insert into theyep_privacy.retention_runs as r values
   (current_date,now(),apply_personal,chats,receipts,removed,scrubbed,expired,counters)
 on conflict(run_day) do update set checked_at=excluded.checked_at, applied=r.applied or excluded.applied,
   chat_due=excluded.chat_due,orders_due=excluded.orders_due,
   chat_removed=r.chat_removed+excluded.chat_removed,orders_scrubbed=r.orders_scrubbed+excluded.orders_scrubbed,
   resets_expired=r.resets_expired+excluded.resets_expired,counters_expired=r.counters_expired+excluded.counters_expired;
end $$;
revoke all on function theyep_privacy.maintain(boolean) from public,anon,authenticated,service_role;

commit;

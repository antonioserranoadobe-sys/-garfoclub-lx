-- Historical closures have no timestamp. Start their retention clock at rollout.
alter table public.orders add column closed_at timestamptz;
update public.orders set closed_at=now() where status in ('Completed','Archived');
create function theyep_privacy.track_closure() returns trigger
 language plpgsql security invoker set search_path='' as $$
begin
 if new.status in ('Completed','Archived') then
   if tg_op='INSERT' then new.closed_at:=now();
   else new.closed_at:=coalesce(old.closed_at,now()); end if;
 else new.closed_at:=null;
 end if;
 return new;
end $$;
revoke all on function theyep_privacy.track_closure() from public,anon,authenticated;
grant execute on function theyep_privacy.track_closure() to service_role;
create trigger track_order_closure before insert or update of status on public.orders
 for each row execute function theyep_privacy.track_closure();

-- Private maintenance, deliberately unreachable via the public Data API.
create table theyep_privacy.retention_runs (
 run_day date primary key,
 checked_at timestamptz not null,
 applied boolean not null,
 chat_due bigint not null,
 orders_due bigint not null,
 chat_removed bigint not null,
 orders_scrubbed bigint not null,
 resets_expired bigint not null,
 counters_expired bigint not null
);
alter table theyep_privacy.retention_runs enable row level security;
revoke all on theyep_privacy.retention_runs from public,anon,authenticated,service_role;

create function theyep_privacy.maintain(apply_personal boolean default false)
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

-- Local embedded PostgreSQL has no background worker. Test the same function explicitly.
do $$
begin
 if exists(select from pg_available_extensions where name='pg_cron') then
   create extension if not exists pg_cron;
   perform cron.schedule('theyep-retention','17 3 * * *','select theyep_privacy.maintain(true)');
 end if;
end $$;

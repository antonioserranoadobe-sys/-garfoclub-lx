-- Isolated synthetic verification; no production tables are mutated.
begin;
set local lock_timeout='2s';
set local statement_timeout='15s';
create schema theyep_inbox_test_057;
revoke all on schema theyep_inbox_test_057 from public;
create table theyep_inbox_test_057.restaurants(id text primary key);
create table theyep_inbox_test_057.clients(id uuid primary key default gen_random_uuid(),restaurant_id text,qr_code text);
create table theyep_inbox_test_057.orders(id uuid primary key default gen_random_uuid(),restaurant_id text,client_qr text,status text,created_at timestamptz not null default now());
create table theyep_inbox_test_057.app_notifications (
 id uuid primary key default gen_random_uuid(),
 restaurant_id text not null references theyep_inbox_test_057.restaurants(id) on delete cascade,
 client_id uuid references theyep_inbox_test_057.clients(id) on delete cascade,
 order_id uuid not null references theyep_inbox_test_057.orders(id) on delete cascade,
 audience text not null check(audience in ('merchant','client')),
 kind text not null check(kind in ('order','message','completed')),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 check((audience='client')=(client_id is not null)),
 unique(order_id,kind)
);
create index app_notifications_inbox on theyep_inbox_test_057.app_notifications(restaurant_id,audience,client_id,read_at,created_at desc);
alter table theyep_inbox_test_057.app_notifications enable row level security;
revoke all on theyep_inbox_test_057.app_notifications from public,anon,authenticated;
grant select,insert,update on theyep_inbox_test_057.app_notifications to service_role;

-- Store one business event, regardless of subscribed devices or delivery attempts.
create function theyep_inbox_test_057.app_notification_order() returns trigger
language plpgsql set search_path=pg_catalog,theyep_inbox_test_057 as $$
declare target text; event_kind text; member uuid;
begin
 if TG_OP='INSERT' then
   if new.status='CHAT_MERCHANT' then target:='client'; event_kind:='message';
   elsif new.status='CHAT_CLIENT' then target:='merchant'; event_kind:='message';
   elsif new.status='Pending' then target:='merchant'; event_kind:='order';
   else return new; end if;
 elsif new.status='Completed' and old.status='Pending' then
   target:='client'; event_kind:='completed';
 else return new;
 end if;
 if not exists(select 1 from theyep_inbox_test_057.restaurants where id=new.restaurant_id) then return new; end if;
 if target='client' then
   select id into member from theyep_inbox_test_057.clients where restaurant_id=new.restaurant_id and qr_code=new.client_qr;
   if member is null then return new; end if;
 end if;
 insert into theyep_inbox_test_057.app_notifications(restaurant_id,client_id,order_id,audience,kind)
 values(new.restaurant_id,member,new.id,target,event_kind)
 on conflict(order_id,kind) do nothing;
 return new;
end $$;
revoke all on function theyep_inbox_test_057.app_notification_order() from public,anon,authenticated;
grant execute on function theyep_inbox_test_057.app_notification_order() to service_role;
create trigger app_notification_order after insert or update of status on theyep_inbox_test_057.orders
 for each row execute function theyep_inbox_test_057.app_notification_order();

-- Recover recent conversations and still-pending orders; do not resend push.
-- Completed orders lack a reliable original completion timestamp, so not backfilled.
insert into theyep_inbox_test_057.app_notifications(restaurant_id,client_id,order_id,audience,kind,created_at)
select o.restaurant_id,case when o.status='CHAT_MERCHANT' then c.id end,o.id,
 case when o.status='CHAT_MERCHANT' then 'client' else 'merchant' end,
 case when o.status='Pending' then 'order' else 'message' end,o.created_at
from theyep_inbox_test_057.orders o join theyep_inbox_test_057.restaurants r on r.id=o.restaurant_id
left join lateral (select id from theyep_inbox_test_057.clients where restaurant_id=o.restaurant_id and qr_code=o.client_qr limit 1) c on true
where o.created_at>=now()-interval '24 hours' and o.status in ('CHAT_MERCHANT','CHAT_CLIENT','Pending')
and (o.status<>'CHAT_MERCHANT' or c.id is not null)
on conflict(order_id,kind) do nothing;

do $$
declare a uuid; b uuid; oa uuid; ob uuid;
begin
 insert into theyep_inbox_test_057.restaurants(id) values('a'),('b');
 insert into theyep_inbox_test_057.clients(restaurant_id,qr_code) values('a','card-a') returning id into a;
 insert into theyep_inbox_test_057.clients(restaurant_id,qr_code) values('b','card-b') returning id into b;
 insert into theyep_inbox_test_057.orders(restaurant_id,client_qr,status) values('a','card-a','Pending') returning id into oa;
 insert into theyep_inbox_test_057.orders(restaurant_id,client_qr,status) values('a','card-a','CHAT_MERCHANT');
 insert into theyep_inbox_test_057.orders(restaurant_id,client_qr,status) values('a','card-a','CHAT_CLIENT');
 insert into theyep_inbox_test_057.orders(restaurant_id,client_qr,status) values('b','card-b','Pending') returning id into ob;
 insert into theyep_inbox_test_057.orders(restaurant_id,client_qr,status) values('a','card-b','CHAT_MERCHANT');
 update theyep_inbox_test_057.orders set status='Completed' where id=oa;
 update theyep_inbox_test_057.orders set status='Completed' where id=oa;
 if (select count(*) from theyep_inbox_test_057.app_notifications where restaurant_id='a')<>4
 or (select count(*) from theyep_inbox_test_057.app_notifications where restaurant_id='b')<>1
 or (select count(*) from theyep_inbox_test_057.app_notifications where client_id=a)<>2
 or exists(select 1 from theyep_inbox_test_057.app_notifications where client_id=b) then raise exception 'event isolation'; end if;
 if has_table_privilege('anon','theyep_inbox_test_057.app_notifications','select') or has_table_privilege('authenticated','theyep_inbox_test_057.app_notifications','update')
 or has_function_privilege('anon','theyep_inbox_test_057.app_notification_order()','execute') then raise exception 'private grants'; end if;
 update theyep_inbox_test_057.app_notifications set read_at=now() where restaurant_id='a' and audience='client' and client_id=a;
 if (select count(*) from theyep_inbox_test_057.app_notifications where read_at is not null)<>2 then raise exception 'read scope'; end if;
end $$;
select 'inbox migration and tenant isolation passed' as result;
rollback;

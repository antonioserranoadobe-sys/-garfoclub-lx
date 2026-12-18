begin;
create table public.app_notifications (
 id uuid primary key default gen_random_uuid(),
 restaurant_id text not null references public.restaurants(id) on delete cascade,
 client_id uuid references public.clients(id) on delete cascade,
 order_id uuid not null references public.orders(id) on delete cascade,
 audience text not null check(audience in ('merchant','client')),
 kind text not null check(kind in ('order','message','completed')),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 check((audience='client')=(client_id is not null)),
 unique(order_id,kind)
);
create index app_notifications_inbox on public.app_notifications(restaurant_id,audience,client_id,read_at,created_at desc);
alter table public.app_notifications enable row level security;
revoke all on public.app_notifications from public,anon,authenticated;
grant select,insert,update on public.app_notifications to service_role;

-- Store one business event, regardless of subscribed devices or delivery attempts.
create function public.app_notification_order() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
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
 if not exists(select 1 from public.restaurants where id=new.restaurant_id) then return new; end if;
 if target='client' then
   select id into member from public.clients where restaurant_id=new.restaurant_id and qr_code=new.client_qr;
   if member is null then return new; end if;
 end if;
 insert into public.app_notifications(restaurant_id,client_id,order_id,audience,kind)
 values(new.restaurant_id,member,new.id,target,event_kind)
 on conflict(order_id,kind) do nothing;
 return new;
end $$;
revoke all on function public.app_notification_order() from public,anon,authenticated;
grant execute on function public.app_notification_order() to service_role;
create trigger app_notification_order after insert or update of status on public.orders
 for each row execute function public.app_notification_order();

-- Recover recent conversations and still-pending orders; do not resend push.
-- Completed orders lack a reliable original completion timestamp, so not backfilled.
insert into public.app_notifications(restaurant_id,client_id,order_id,audience,kind,created_at)
select o.restaurant_id,case when o.status='CHAT_MERCHANT' then c.id end,o.id,
 case when o.status='CHAT_MERCHANT' then 'client' else 'merchant' end,
 case when o.status='Pending' then 'order' else 'message' end,o.created_at
from public.orders o join public.restaurants r on r.id=o.restaurant_id
left join lateral (select id from public.clients where restaurant_id=o.restaurant_id and qr_code=o.client_qr limit 1) c on true
where o.created_at>=now()-interval '24 hours' and o.status in ('CHAT_MERCHANT','CHAT_CLIENT','Pending')
and (o.status<>'CHAT_MERCHANT' or c.id is not null)
on conflict(order_id,kind) do nothing;
commit;

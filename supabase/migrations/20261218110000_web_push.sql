begin;
create table public.push_subscriptions (
 id uuid primary key default gen_random_uuid(),
 endpoint text not null unique check(length(endpoint)<=2048),
 p256dh text not null, auth text not null,
 restaurant_id text not null references public.restaurants(id) on delete cascade,
 client_id uuid references public.clients(id) on delete cascade,
 role text not null check(role in ('merchant','client')),
 session_version integer not null,
 lang text not null check(lang in ('pt','it','en','es','fr','de','pl')),
 consent_at timestamptz not null default now(),
 check((role='client')=(client_id is not null))
);
create index push_subscriptions_target on public.push_subscriptions(restaurant_id,role,client_id);
create table public.push_outbox (
 id uuid primary key default gen_random_uuid(),
 subscription_id uuid not null references public.push_subscriptions(id) on delete cascade,
 restaurant_id text not null,
 kind text not null check(kind in ('order','message','completed')),
 created_at timestamptz not null default now(),
 available_at timestamptz not null default now(),
 attempts integer not null default 0,
 lease uuid
);
create index push_outbox_due on public.push_outbox(available_at,restaurant_id);
alter table public.push_subscriptions enable row level security;
alter table public.push_outbox enable row level security;
revoke all on public.push_subscriptions,public.push_outbox from public,anon,authenticated;
grant select,insert,update,delete on public.push_subscriptions,public.push_outbox to service_role;

-- The authenticated server supplies the identity, never the browser.
create function public.push_register(ep text, pk text, secret text, venue text,
 member uuid, audience text, ver integer, language text) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
begin
 if audience='client' then
   if not exists(select 1 from public.clients where id=member and restaurant_id=venue and session_version=ver) then return false; end if;
 elsif audience='merchant' then
   if member is not null or not exists(select 1 from public.restaurants where id=venue and session_version=ver) then return false; end if;
 else return false;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(ep,0));
 -- Replacing consent also cancels old queued deliveries on this endpoint.
 delete from public.push_subscriptions where endpoint=ep;
 insert into public.push_subscriptions(endpoint,p256dh,auth,restaurant_id,client_id,role,session_version,lang)
 values(ep,pk,secret,venue,member,audience,ver,language);
 return true;
end $$;

create function public.push_queue_order() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
declare audience text; event_kind text; member uuid;
begin
 if TG_OP='INSERT' then
   if new.status='CHAT_MERCHANT' then audience:='client'; event_kind:='message';
   elsif new.status='CHAT_CLIENT' then audience:='merchant'; event_kind:='message';
   elsif new.status='Pending' then audience:='merchant'; event_kind:='order';
   else return new; end if;
 elsif new.status='Completed' and old.status='Pending' then
   audience:='client'; event_kind:='completed';
 else return new;
 end if;
 if audience='client' then
   select id into member from public.clients where restaurant_id=new.restaurant_id and qr_code=new.client_qr;
   if member is null then return new; end if;
 end if;
 insert into public.push_outbox(subscription_id,restaurant_id,kind)
 select s.id,s.restaurant_id,event_kind from public.push_subscriptions s
 where s.restaurant_id=new.restaurant_id and s.role=audience
 and s.client_id is not distinct from member;
 return new;
end $$;
create trigger push_order_event after insert or update of status on public.orders
 for each row execute function public.push_queue_order();

-- Claim only current consents; leased records can be retried if the worker dies.
create function public.push_claim(venue text default null)
returns table(job uuid,lease_id uuid,subscription uuid,endpoint text,p256dh text,auth text,
 kind text,lang text,attempts integer,restaurant_id text,role text)
language plpgsql set search_path=pg_catalog,public as $$
begin
 delete from public.push_outbox q where q.created_at<now()-interval '24 hours' or q.attempts>=6;
 delete from public.push_subscriptions s where
  (s.role='client' and not exists(select 1 from public.clients c where c.id=s.client_id and c.restaurant_id=s.restaurant_id and c.session_version=s.session_version))
  or (s.role='merchant' and not exists(select 1 from public.restaurants r where r.id=s.restaurant_id and r.session_version=s.session_version));
 return query with chosen as (
   select q.id from public.push_outbox q
   where q.available_at<=now() and (venue is null or q.restaurant_id=venue)
   order by q.available_at limit 15 for update skip locked
 ), claimed as (
   update public.push_outbox q set lease=gen_random_uuid(),available_at=now()+interval '2 minutes',
     attempts=q.attempts+1 from chosen c where q.id=c.id returning q.*
 )
 select q.id,q.lease,s.id,s.endpoint,s.p256dh,s.auth,q.kind,s.lang,q.attempts,s.restaurant_id,s.role
 from claimed q join public.push_subscriptions s on s.id=q.subscription_id and s.restaurant_id=q.restaurant_id;
end $$;
revoke all on function public.push_register(text,text,text,text,uuid,text,integer,text),
 public.push_queue_order(),public.push_claim(text) from public,anon,authenticated;
grant execute on function public.push_register(text,text,text,text,uuid,text,integer,text),
 public.push_queue_order(),public.push_claim(text) to service_role;
commit;

-- Apply first on an isolated copy. The Next.js server is the sole database client.
begin;
revoke all on public.restaurants,public.clients,public.items,public.orders,public.messages from public,anon,authenticated;
alter table public.restaurants add column plan text not null default 'pro' check (plan in ('pro','whitelabel')),
  add column paid_until timestamptz, add column logo text, add column color text;
update public.restaurants set plan='whitelabel' where id like 'wl-%';
alter table public.clients add column last_draw date;
alter table public.orders add column table_number text;

-- Keep pre-existing policies from becoming permissive if grants change later.
do $$
declare t text;
begin
  foreach t in array array['restaurants','clients','items','orders','messages'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy server_only on public.%I as restrictive for all to anon,authenticated using(false) with check(false)',t);
  end loop;
end $$;

create table public.request_windows (
  bucket text primary key, starts timestamptz not null, hits integer not null
);
alter table public.request_windows enable row level security;
revoke all on public.request_windows from public,anon,authenticated;
grant select,insert,update,delete on public.request_windows to service_role;
create function public.take_slot(k text, maximum integer) returns boolean language plpgsql
security invoker set search_path='' as $$
declare n integer;
begin
  delete from public.request_windows where starts < now()-interval '1 day';
  insert into public.request_windows as w values(k,now(),1)
  on conflict(bucket) do update set
    hits=case when w.starts<now()-interval '5 minutes' then 1 else w.hits+1 end,
    starts=case when w.starts<now()-interval '5 minutes' then now() else w.starts end
  returning hits into n;
  return n<=maximum;
end $$;

create function public.vip_action(rid text, cid uuid, operation text, item uuid, note text)
returns integer language plpgsql security invoker set search_path='' as $$
declare c public.clients; i public.items; prize integer;
begin
  select * into strict c from public.clients where restaurant_id=rid and id=cid for update;
  if operation='draw' then
    if c.last_draw >= current_date then raise exception 'Draw unavailable'; end if;
    prize:=5+floor(random()*15)::int;
    update public.clients set last_draw=current_date,points=coalesce(points,0)+prize where id=cid;
    return prize;
  end if;
  select * into strict i from public.items where restaurant_id=rid and id=item for share;
  if operation='bonus' and i.category='bonus' and i.points_required>0 and c.points>=i.points_required then
    update public.clients set points=points-i.points_required where id=cid;
    insert into public.orders(restaurant_id,client_qr,client_name,item_title,price,status)
      values(rid,c.qr_code,c.full_name,'BONUS: '||i.title,0,'Active at Cashier');
  elsif operation='lunch' and i.category='lunch_today' then
    if c.lunch_stamps>=5 then
      update public.clients set lunch_stamps=lunch_stamps-5 where id=cid;
      i.price:=0;
    end if;
    insert into public.orders(restaurant_id,client_qr,client_name,item_title,price,status)
      values(rid,c.qr_code,c.full_name,note,i.price,'Pending');
  else raise exception 'Unavailable'; end if;
  return 0;
end $$;
revoke execute on function public.take_slot(text,integer),public.vip_action(text,uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function public.take_slot(text,integer),public.vip_action(text,uuid,text,uuid,text) to service_role;
create function public.partner_candidates(contact text) returns table(id text,name text,staff_pin text)
language sql security invoker set search_path='' as $$
 select r.id,r.name,r.staff_pin from public.restaurants r
 where r.id=contact or lower(r.name)=lower(contact)
 or (position('@' in contact)>1 and lower(trim(split_part(r.owner_contact,'|',2)))=lower(contact))
 or (contact ~ '^\+?[0-9]{7,15}$' and regexp_replace(split_part(r.owner_contact,'|',1),'[^0-9]','','g')=trim(leading '+' from contact))
 order by (r.id=contact) desc limit 5
$$;
revoke execute on function public.partner_candidates(text) from public,anon,authenticated;
grant execute on function public.partner_candidates(text) to service_role;
-- Stop safely if existing data must be reconciled before rollout.
create unique index clients_restaurant_phone_uq on public.clients(restaurant_id,phone);
create unique index clients_restaurant_qr_uq on public.clients(restaurant_id,qr_code);
-- Trusted billing worker only. A replay must never extend the entitlement twice.
create table public.subscription_events(
 event_key text primary key, restaurant_id text not null references public.restaurants(id),
 plan text not null check(plan in ('pro','whitelabel')), valid_until timestamptz not null,
 received_at timestamptz not null default now()
);
alter table public.subscription_events enable row level security;
revoke all on public.subscription_events from public,anon,authenticated;
grant insert,select on public.subscription_events to service_role;
create function public.record_renewal(event_id text,rid text,new_plan text,expiry timestamptz)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  if expiry<=now() or trim(event_id)='' then raise exception 'Invalid renewal'; end if;
  insert into public.subscription_events(event_key,restaurant_id,plan,valid_until)
  values(event_id,rid,new_plan,expiry) on conflict do nothing;
  if not found then return false; end if;
  update public.restaurants set plan=new_plan,paid_until=expiry
    where id=rid and (paid_until is null or paid_until<expiry);
  return found;
end $$;
revoke execute on function public.record_renewal(text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.record_renewal(text,text,text,timestamptz) to service_role;
commit;

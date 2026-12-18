begin;
alter table public.restaurants add column business_profile jsonb check(jsonb_typeof(business_profile)='object');
alter table public.restaurants add column trial_lang text check(trial_lang in ('it','pt','en','es','fr','de','pl'));
create table public.trial_notices (
 restaurant_id text not null references public.restaurants(id) on delete cascade,
 stage int not null check(stage in (7,15,23,28,30)),
 lease uuid not null, lease_until timestamptz not null,
 sent_at timestamptz, primary key(restaurant_id,stage)
);
alter table public.trial_notices enable row level security;
revoke all on public.trial_notices from public,anon,authenticated;
grant select,insert,update on public.trial_notices to service_role;
create function public.pilot_change_plan(venue text,target text) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
begin
 if target not in ('pro','whitelabel') then return false; end if;
 update public.restaurants set plan=target where id=venue and paid_until is null and created_at+interval '720 hours'>now();
 return found;
end $$;
create function public.claim_trial_notices() returns table(venue text,stage int,lease uuid,lang text,restaurant_name text,recipient text,ends_at timestamptz)
language sql set search_path=pg_catalog,public as $$
 with eligible as (
  select r.id,r.trial_lang,r.name,trim(split_part(r.owner_contact,'|',2)) as recipient,
    r.created_at+interval '720 hours' as ends_at,
    case when r.created_at+interval '720 hours'<=now() then 30
         when r.created_at+interval '672 hours'<=now() then 28
         when r.created_at+interval '552 hours'<=now() then 23
         when r.created_at+interval '360 hours'<=now() then 15
         else 7 end as stage
  from public.restaurants r
  where r.trial_lang is not null and r.paid_until is null and r.created_at+interval '168 hours'<=now()
    and r.created_at+interval '768 hours'>now()
    and trim(split_part(r.owner_contact,'|',2)) ~ '^[^[:space:]@,;<>|]+@[^[:space:]@,;<>|]+[.][^[:space:]@,;<>|]+$'
 ), next as (
  select e.* from eligible e left join public.trial_notices n on n.restaurant_id=e.id and n.stage=e.stage
  where n.sent_at is null and (n.lease_until is null or n.lease_until<=now()) order by e.ends_at limit 5
 ), claimed as (
  insert into public.trial_notices as target(restaurant_id,stage,lease,lease_until)
  select id,stage,gen_random_uuid(),now()+interval '20 minutes' from next
  on conflict(restaurant_id,stage) do update set lease=excluded.lease,lease_until=excluded.lease_until
  where target.sent_at is null and target.lease_until<=now()
  returning restaurant_id,stage,lease
 )
 select c.restaurant_id,c.stage,c.lease,n.trial_lang,n.name,n.recipient,n.ends_at from claimed c join next n on n.id=c.restaurant_id
$$;
revoke all on function public.pilot_change_plan(text,text),public.claim_trial_notices() from public,anon,authenticated;
grant execute on function public.pilot_change_plan(text,text),public.claim_trial_notices() to service_role;
commit;

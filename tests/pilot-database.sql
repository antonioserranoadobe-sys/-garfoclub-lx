begin;
create schema theyep_pilot_test_061;
create table theyep_pilot_test_061.restaurants(id text primary key,name text,owner_contact text,plan text,created_at timestamptz,paid_until timestamptz);
alter table theyep_pilot_test_061.restaurants add column business_profile jsonb check(jsonb_typeof(business_profile)='object');
alter table theyep_pilot_test_061.restaurants add column trial_lang text check(trial_lang in ('it','pt','en','es','fr','de','pl'));
create table theyep_pilot_test_061.trial_notices (
 restaurant_id text not null references theyep_pilot_test_061.restaurants(id) on delete cascade,
 stage int not null check(stage in (7,15,23,28,30)),
 lease uuid not null, lease_until timestamptz not null,
 sent_at timestamptz, primary key(restaurant_id,stage)
);
alter table theyep_pilot_test_061.trial_notices enable row level security;
revoke all on theyep_pilot_test_061.trial_notices from public,anon,authenticated;
grant select,insert,update on theyep_pilot_test_061.trial_notices to service_role;
create function theyep_pilot_test_061.pilot_change_plan(venue text,target text) returns boolean
language plpgsql set search_path=pg_catalog,theyep_pilot_test_061 as $$
begin
 if target not in ('pro','whitelabel') then return false; end if;
 update theyep_pilot_test_061.restaurants set plan=target where id=venue and paid_until is null and created_at+interval '720 hours'>now();
 return found;
end $$;
create function theyep_pilot_test_061.claim_trial_notices() returns table(venue text,stage int,lease uuid,lang text,restaurant_name text,recipient text,ends_at timestamptz)
language sql set search_path=pg_catalog,theyep_pilot_test_061 as $$
 with eligible as (
  select r.id,r.trial_lang,r.name,trim(split_part(r.owner_contact,'|',2)) as recipient,
    r.created_at+interval '720 hours' as ends_at,
    case when r.created_at+interval '720 hours'<=now() then 30
         when r.created_at+interval '672 hours'<=now() then 28
         when r.created_at+interval '552 hours'<=now() then 23
         when r.created_at+interval '360 hours'<=now() then 15
         else 7 end as stage
  from theyep_pilot_test_061.restaurants r
  where r.trial_lang is not null and r.paid_until is null and r.created_at+interval '168 hours'<=now()
    and r.created_at+interval '768 hours'>now()
    and trim(split_part(r.owner_contact,'|',2)) ~ '^[^[:space:]@,;<>|]+@[^[:space:]@,;<>|]+[.][^[:space:]@,;<>|]+$'
 ), next as (
  select e.* from eligible e left join theyep_pilot_test_061.trial_notices n on n.restaurant_id=e.id and n.stage=e.stage
  where n.sent_at is null and (n.lease_until is null or n.lease_until<=now()) order by e.ends_at limit 5
 ), claimed as (
  insert into theyep_pilot_test_061.trial_notices as target(restaurant_id,stage,lease,lease_until)
  select id,stage,gen_random_uuid(),now()+interval '20 minutes' from next
  on conflict(restaurant_id,stage) do update set lease=excluded.lease,lease_until=excluded.lease_until
  where target.sent_at is null and target.lease_until<=now()
  returning restaurant_id,stage,lease
 )
 select c.restaurant_id,c.stage,c.lease,n.trial_lang,n.name,n.recipient,n.ends_at from claimed c join next n on n.id=c.restaurant_id
$$;
revoke all on function theyep_pilot_test_061.pilot_change_plan(text,text),theyep_pilot_test_061.claim_trial_notices() from public,anon,authenticated;
grant execute on function theyep_pilot_test_061.pilot_change_plan(text,text),theyep_pilot_test_061.claim_trial_notices() to service_role;

set local search_path=theyep_pilot_test_061,pg_catalog;
insert into restaurants(id,name,owner_contact,plan,created_at,trial_lang) values
 ('a','A','+351000000000 | a@example.invalid','pro',now()-interval '7 days','it'),
 ('b','B','+351000000000 | b@example.invalid','pro',now()-interval '31 days','pt'),
 ('c','C','+351000000000 | c@example.invalid','pro',now()-interval '8 days',null);
do $test$
begin
 if not pilot_change_plan('a','whitelabel') or pilot_change_plan('b','whitelabel') then raise exception 'plan change'; end if;
 if (select count(*) from claim_trial_notices())<>2 then raise exception 'claim'; end if;
 if (select count(*) from claim_trial_notices())<>0 then raise exception 'duplicate'; end if;
 if not exists(select from trial_notices where restaurant_id='b' and stage=30) then raise exception 'expiry'; end if;
 if has_function_privilege('anon','theyep_pilot_test_061.claim_trial_notices()','execute') then raise exception 'privilege'; end if;
end $test$;
select count(*) as verified_reminders from trial_notices;
rollback;

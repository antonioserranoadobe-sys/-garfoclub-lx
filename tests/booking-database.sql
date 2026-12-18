-- Isolated synthetic verification; no production tables are mutated.
begin;
set local lock_timeout='2s';
set local statement_timeout='15s';
create schema theyep_booking_test_060;
revoke all on schema theyep_booking_test_060 from public;
create table theyep_booking_test_060.restaurants(id text primary key);
create table theyep_booking_test_060.clients(id uuid primary key default gen_random_uuid(),restaurant_id text,qr_code text);
create table theyep_booking_test_060.orders(id uuid primary key default gen_random_uuid(),restaurant_id text,client_qr text,status text,created_at timestamptz not null default now());
create table theyep_booking_test_060.app_notifications (
 id uuid primary key default gen_random_uuid(),
 restaurant_id text not null references theyep_booking_test_060.restaurants(id) on delete cascade,
 client_id uuid references theyep_booking_test_060.clients(id) on delete cascade,
 order_id uuid not null references theyep_booking_test_060.orders(id) on delete cascade,
 audience text not null check(audience in ('merchant','client')),
 kind text not null check(kind in ('order','message','completed')),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 check((audience='client')=(client_id is not null)),
 unique(order_id,kind)
);
create index app_notifications_inbox on theyep_booking_test_060.app_notifications(restaurant_id,audience,client_id,read_at,created_at desc);
alter table theyep_booking_test_060.app_notifications enable row level security;
revoke all on theyep_booking_test_060.app_notifications from public,anon,authenticated;
grant select,insert,update on theyep_booking_test_060.app_notifications to service_role;


create table theyep_booking_test_060.push_subscriptions(id uuid primary key default gen_random_uuid(),restaurant_id text,role text,client_id uuid);
create table theyep_booking_test_060.push_outbox(id uuid primary key default gen_random_uuid(),subscription_id uuid,restaurant_id text,kind text check(kind in ('order','message','completed')));
grant usage on schema theyep_booking_test_060 to service_role;
grant select,insert,update on all tables in schema theyep_booking_test_060 to service_role;
create table theyep_booking_test_060.booking_settings (
 restaurant_id text primary key references theyep_booking_test_060.restaurants(id) on delete cascade,
 enabled boolean not null default false,
 timezone text not null default 'Europe/Lisbon' check(timezone in ('Europe/Lisbon','Europe/Rome','Europe/Madrid','Europe/Paris','Europe/Berlin','Europe/Warsaw','Europe/London')),
 days integer[] not null default '{0,1,2,3,4,5,6}' check(days <@ array[0,1,2,3,4,5,6]),
 lunch_start int not null default 720, lunch_end int not null default 900,
 dinner_start int not null default 1140, dinner_end int not null default 1320,
 capacity int not null default 30 check(capacity between 1 and 500),
 duration int not null default 90 check(duration in (30,60,90,120,150,180)),
 check(lunch_start between 0 and 1410 and lunch_end between lunch_start and 1440 and dinner_start between lunch_end and 1440 and dinner_end between dinner_start and 1440),
 check(lunch_start%30=0 and lunch_end%30=0 and dinner_start%30=0 and dinner_end%30=0)
);
create table theyep_booking_test_060.reservations (
 id uuid primary key default gen_random_uuid(),
 restaurant_id text not null references theyep_booking_test_060.restaurants(id) on delete cascade,
 client_id uuid not null references theyep_booking_test_060.clients(id) on delete cascade,
 service_date date not null, service_minute int not null,
 start_at timestamptz not null, end_at timestamptz not null check(end_at>start_at),
 party int not null check(party between 1 and 20),
 status text not null default 'pending' check(status in ('pending','confirmed','rejected','cancelled')),
 table_ids text[] not null default '{}', table_label text,
 cancelled_by text check(cancelled_by in ('client','merchant')),
 created_at timestamptz not null default now()
);
create index reservations_agenda on theyep_booking_test_060.reservations(restaurant_id,service_date,start_at);
create index reservations_client on theyep_booking_test_060.reservations(restaurant_id,client_id,service_date);
alter table theyep_booking_test_060.booking_settings enable row level security;
alter table theyep_booking_test_060.reservations enable row level security;
revoke all on theyep_booking_test_060.booking_settings,theyep_booking_test_060.reservations from public,anon,authenticated;
grant select,insert,update on theyep_booking_test_060.booking_settings,theyep_booking_test_060.reservations to service_role;
alter table theyep_booking_test_060.app_notifications alter column order_id drop not null;
alter table theyep_booking_test_060.app_notifications add column reservation_id uuid references theyep_booking_test_060.reservations(id) on delete cascade;
alter table theyep_booking_test_060.app_notifications add constraint notification_source check((order_id is null)<>(reservation_id is null));
alter table theyep_booking_test_060.app_notifications add unique(reservation_id,kind);
alter table theyep_booking_test_060.app_notifications drop constraint app_notifications_kind_check;
alter table theyep_booking_test_060.app_notifications add constraint app_notifications_kind_check check(kind in ('order','message','completed','reservation_request','reservation_confirmed','reservation_rejected','reservation_cancelled'));
alter table theyep_booking_test_060.push_outbox drop constraint push_outbox_kind_check;
alter table theyep_booking_test_060.push_outbox add constraint push_outbox_kind_check check(kind in ('order','message','completed','reservation_request','reservation_confirmed','reservation_rejected','reservation_cancelled'));

create function theyep_booking_test_060.booking_slots(venue text, day date, party_size int) returns table(minute int)
language sql stable set search_path=pg_catalog,theyep_booking_test_060 as $$
 select m from theyep_booking_test_060.booking_settings s
 cross join lateral (select generate_series(s.lunch_start,s.lunch_end-s.duration,30) m union select generate_series(s.dinner_start,s.dinner_end-s.duration,30)) slots
 cross join lateral (select (day::timestamp+make_interval(mins=>m)) at time zone s.timezone as starts) slot
 where s.restaurant_id=venue and s.enabled and party_size between 1 and 20 and party_size<=s.capacity
 and day between (now() at time zone s.timezone)::date and (now() at time zone s.timezone)::date+60
 and extract(dow from day)::int=any(s.days) and slot.starts>now()
 and party_size+coalesce((select sum(r.party) from theyep_booking_test_060.reservations r where r.restaurant_id=venue and r.status='confirmed'
 and r.start_at<slot.starts+make_interval(mins=>s.duration) and r.end_at>slot.starts),0)<=s.capacity
 order by m
$$;
create function theyep_booking_test_060.booking_save(venue text, settings jsonb) returns boolean
language plpgsql set search_path=pg_catalog,theyep_booking_test_060 as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 insert into theyep_booking_test_060.booking_settings(restaurant_id,enabled,timezone,days,lunch_start,lunch_end,dinner_start,dinner_end,capacity,duration)
 select venue,x.enabled,x.timezone,x.days,x.lunch_start,x.lunch_end,x.dinner_start,x.dinner_end,x.capacity,x.duration
 from jsonb_to_record(settings) x(enabled boolean,timezone text,days int[],lunch_start int,lunch_end int,dinner_start int,dinner_end int,capacity int,duration int)
 on conflict(restaurant_id) do update set enabled=excluded.enabled,timezone=excluded.timezone,days=excluded.days,lunch_start=excluded.lunch_start,lunch_end=excluded.lunch_end,dinner_start=excluded.dinner_start,dinner_end=excluded.dinner_end,capacity=excluded.capacity,duration=excluded.duration;
 return true;
end $$;
create function theyep_booking_test_060.booking_request(venue text, member uuid, day date, minute_index int, party_size int) returns boolean
language plpgsql set search_path=pg_catalog,theyep_booking_test_060 as $$
declare s theyep_booking_test_060.booking_settings; starts timestamptz; ends timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 if not exists(select 1 from theyep_booking_test_060.clients where id=member and restaurant_id=venue) or not exists(select 1 from theyep_booking_test_060.booking_slots(venue,day,party_size) where minute=minute_index) then return false; end if;
 select * into s from theyep_booking_test_060.booking_settings where restaurant_id=venue;
 starts:=(day::timestamp+make_interval(mins=>minute_index)) at time zone s.timezone;
 ends:=starts+make_interval(mins=>s.duration);
 if exists(select 1 from theyep_booking_test_060.reservations where restaurant_id=venue and client_id=member and status in ('pending','confirmed') and start_at<ends and end_at>starts) then return false; end if;
 insert into theyep_booking_test_060.reservations(restaurant_id,client_id,service_date,service_minute,start_at,end_at,party) values(venue,member,day,minute_index,starts,ends,party_size);
 return true;
end $$;
create function theyep_booking_test_060.booking_decide(venue text, member uuid, actor text, reservation uuid, decision text, ids text[], label text) returns boolean
language plpgsql set search_path=pg_catalog,theyep_booking_test_060 as $$
declare r theyep_booking_test_060.reservations; cap int;
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 select * into r from theyep_booking_test_060.reservations where id=reservation and restaurant_id=venue for update;
 if not found or r.start_at<=now() or actor not in ('merchant','client') or (actor='client' and (member is distinct from r.client_id or decision<>'cancelled')) then return false; end if;
 if decision='confirmed' and actor='merchant' and r.status='pending' then
   if coalesce(cardinality(ids),0) not between 1 and 20 or coalesce(length(label),0) not between 1 and 160 then return false; end if;
   select capacity into cap from theyep_booking_test_060.booking_settings where restaurant_id=venue;
   if cap is null or r.party+coalesce((select sum(party) from theyep_booking_test_060.reservations where restaurant_id=venue and status='confirmed' and start_at<r.end_at and end_at>r.start_at),0)>cap
   or exists(select 1 from theyep_booking_test_060.reservations where restaurant_id=venue and status='confirmed' and start_at<r.end_at and end_at>r.start_at and table_ids&&ids) then return false; end if;
   update theyep_booking_test_060.reservations set status=decision,table_ids=ids,table_label=label where id=r.id;
 elsif decision='rejected' and actor='merchant' and r.status='pending' then
   update theyep_booking_test_060.reservations set status=decision where id=r.id;
 elsif decision='cancelled' and r.status in ('pending','confirmed') then
   update theyep_booking_test_060.reservations set status=decision,cancelled_by=actor where id=r.id;
 else return false; end if;
 return true;
end $$;
create function theyep_booking_test_060.booking_event() returns trigger
language plpgsql set search_path=pg_catalog,theyep_booking_test_060 as $$
declare target text; event_kind text; member uuid;
begin
 if TG_OP='INSERT' then target:='merchant'; event_kind:='reservation_request';
 elsif old.status=new.status then return new;
 else
   event_kind:='reservation_'||new.status;
   target:=case when new.status='cancelled' and new.cancelled_by='client' then 'merchant' else 'client' end;
 end if;
 member:=case when target='client' then new.client_id else null end;
 insert into theyep_booking_test_060.app_notifications(restaurant_id,client_id,reservation_id,audience,kind) values(new.restaurant_id,member,new.id,target,event_kind);
 insert into theyep_booking_test_060.push_outbox(subscription_id,restaurant_id,kind) select id,restaurant_id,event_kind from theyep_booking_test_060.push_subscriptions where restaurant_id=new.restaurant_id and role=target and client_id is not distinct from member;
 return new;
end $$;
create trigger booking_event after insert or update of status on theyep_booking_test_060.reservations for each row execute function theyep_booking_test_060.booking_event();
revoke all on function theyep_booking_test_060.booking_slots(text,date,int),theyep_booking_test_060.booking_save(text,jsonb),theyep_booking_test_060.booking_request(text,uuid,date,int,int),theyep_booking_test_060.booking_decide(text,uuid,text,uuid,text,text[],text),theyep_booking_test_060.booking_event() from public,anon,authenticated;
grant execute on function theyep_booking_test_060.booking_slots(text,date,int),theyep_booking_test_060.booking_save(text,jsonb),theyep_booking_test_060.booking_request(text,uuid,date,int,int),theyep_booking_test_060.booking_decide(text,uuid,text,uuid,text,text[],text),theyep_booking_test_060.booking_event() to service_role;

set local search_path=theyep_booking_test_060,pg_catalog;
insert into restaurants values('a'),('b');
do $test$
declare a uuid; b uuid; c uuid; r uuid; r2 uuid; day date:=(now() at time zone 'Europe/Lisbon')::date+1;
begin
 insert into clients(restaurant_id,qr_code) values('a','one') returning id into a;
 insert into clients(restaurant_id,qr_code) values('a','two') returning id into b;
 insert into clients(restaurant_id,qr_code) values('b','three') returning id into c;
 insert into push_subscriptions(restaurant_id,role,client_id) values('a','merchant',null),('a','client',a),('a','client',b),('b','merchant',null);
 if booking_request('a',a,day,720,2) then raise exception 'disabled'; end if;
 perform booking_save('a','{"enabled":true,"timezone":"Europe/Lisbon","days":[0,1,2,3,4,5,6],"lunch_start":720,"lunch_end":900,"dinner_start":1140,"dinner_end":1320,"capacity":4,"duration":90}');
 if booking_request('a',c,day,720,2) or booking_request('a',a,day,700,2) then raise exception 'scope or slot'; end if;
 if not booking_request('a',a,day,720,2) then raise exception 'request'; end if;
 if booking_request('a',a,day,750,2) then raise exception 'duplicate'; end if;
 select id into r from reservations where client_id=a;
 if booking_decide('b',null,'merchant',r,'confirmed',array['1'],'1') then raise exception 'scope'; end if;
 if not booking_decide('a',null,'merchant',r,'confirmed',array['1'],'1') then raise exception 'confirm'; end if;
 if not booking_request('a',b,day,720,2) then raise exception 'request2'; end if;
 select id into r2 from reservations where client_id=b;
 if booking_decide('a',null,'merchant',r2,'confirmed',array['1'],'1') then raise exception 'overlap'; end if;
 if not booking_decide('a',null,'merchant',r2,'confirmed',array['2'],'2') then raise exception 'confirm2'; end if;
 if exists(select from booking_slots('a',day,1) where minute=720) then raise exception 'capacity'; end if;
 if booking_decide('a',b,'client',r,'cancelled',array[]::text[],'') then raise exception 'wrong client'; end if;
 if not booking_decide('a',a,'client',r,'cancelled',array[]::text[],'') then raise exception 'cancel'; end if;
 if not exists(select from booking_slots('a',day,2) where minute=720) then raise exception 'released'; end if;
 if (select count(*) from app_notifications)<>5 or (select count(*) from push_outbox)<>5 or exists(select from push_outbox where restaurant_id='b') then raise exception 'notifications'; end if;
 if has_table_privilege('anon','theyep_booking_test_060.reservations','select') or has_function_privilege('authenticated','theyep_booking_test_060.booking_slots(text,date,int)','execute') then raise exception 'permissions'; end if;
end $test$;
select count(*) as verified_notifications from app_notifications;
rollback;

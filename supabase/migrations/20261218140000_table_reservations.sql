begin;
create table public.booking_settings (
 restaurant_id text primary key references public.restaurants(id) on delete cascade,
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
create table public.reservations (
 id uuid primary key default gen_random_uuid(),
 restaurant_id text not null references public.restaurants(id) on delete cascade,
 client_id uuid not null references public.clients(id) on delete cascade,
 service_date date not null, service_minute int not null,
 start_at timestamptz not null, end_at timestamptz not null check(end_at>start_at),
 party int not null check(party between 1 and 20),
 status text not null default 'pending' check(status in ('pending','confirmed','rejected','cancelled')),
 table_ids text[] not null default '{}', table_label text,
 cancelled_by text check(cancelled_by in ('client','merchant')),
 created_at timestamptz not null default now()
);
create index reservations_agenda on public.reservations(restaurant_id,service_date,start_at);
create index reservations_client on public.reservations(restaurant_id,client_id,service_date);
alter table public.booking_settings enable row level security;
alter table public.reservations enable row level security;
revoke all on public.booking_settings,public.reservations from public,anon,authenticated;
grant select,insert,update on public.booking_settings,public.reservations to service_role;
alter table public.app_notifications alter column order_id drop not null;
alter table public.app_notifications add column reservation_id uuid references public.reservations(id) on delete cascade;
alter table public.app_notifications add constraint notification_source check((order_id is null)<>(reservation_id is null));
alter table public.app_notifications add unique(reservation_id,kind);
alter table public.app_notifications drop constraint app_notifications_kind_check;
alter table public.app_notifications add constraint app_notifications_kind_check check(kind in ('order','message','completed','reservation_request','reservation_confirmed','reservation_rejected','reservation_cancelled'));
alter table public.push_outbox drop constraint push_outbox_kind_check;
alter table public.push_outbox add constraint push_outbox_kind_check check(kind in ('order','message','completed','reservation_request','reservation_confirmed','reservation_rejected','reservation_cancelled'));

create function public.booking_slots(venue text, day date, party_size int) returns table(minute int)
language sql stable set search_path=pg_catalog,public as $$
 select m from public.booking_settings s
 cross join lateral (select generate_series(s.lunch_start,s.lunch_end-s.duration,30) m union select generate_series(s.dinner_start,s.dinner_end-s.duration,30)) slots
 cross join lateral (select (day::timestamp+make_interval(mins=>m)) at time zone s.timezone as starts) slot
 where s.restaurant_id=venue and s.enabled and party_size between 1 and 20 and party_size<=s.capacity
 and day between (now() at time zone s.timezone)::date and (now() at time zone s.timezone)::date+60
 and extract(dow from day)::int=any(s.days) and slot.starts>now()
 and party_size+coalesce((select sum(r.party) from public.reservations r where r.restaurant_id=venue and r.status='confirmed'
 and r.start_at<slot.starts+make_interval(mins=>s.duration) and r.end_at>slot.starts),0)<=s.capacity
 order by m
$$;
create function public.booking_save(venue text, settings jsonb) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 insert into public.booking_settings(restaurant_id,enabled,timezone,days,lunch_start,lunch_end,dinner_start,dinner_end,capacity,duration)
 select venue,x.enabled,x.timezone,x.days,x.lunch_start,x.lunch_end,x.dinner_start,x.dinner_end,x.capacity,x.duration
 from jsonb_to_record(settings) x(enabled boolean,timezone text,days int[],lunch_start int,lunch_end int,dinner_start int,dinner_end int,capacity int,duration int)
 on conflict(restaurant_id) do update set enabled=excluded.enabled,timezone=excluded.timezone,days=excluded.days,lunch_start=excluded.lunch_start,lunch_end=excluded.lunch_end,dinner_start=excluded.dinner_start,dinner_end=excluded.dinner_end,capacity=excluded.capacity,duration=excluded.duration;
 return true;
end $$;
create function public.booking_request(venue text, member uuid, day date, minute_index int, party_size int) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
declare s public.booking_settings; starts timestamptz; ends timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 if not exists(select 1 from public.clients where id=member and restaurant_id=venue) or not exists(select 1 from public.booking_slots(venue,day,party_size) where minute=minute_index) then return false; end if;
 select * into s from public.booking_settings where restaurant_id=venue;
 starts:=(day::timestamp+make_interval(mins=>minute_index)) at time zone s.timezone;
 ends:=starts+make_interval(mins=>s.duration);
 if exists(select 1 from public.reservations where restaurant_id=venue and client_id=member and status in ('pending','confirmed') and start_at<ends and end_at>starts) then return false; end if;
 insert into public.reservations(restaurant_id,client_id,service_date,service_minute,start_at,end_at,party) values(venue,member,day,minute_index,starts,ends,party_size);
 return true;
end $$;
create function public.booking_decide(venue text, member uuid, actor text, reservation uuid, decision text, ids text[], label text) returns boolean
language plpgsql set search_path=pg_catalog,public as $$
declare r public.reservations; cap int;
begin
 perform pg_advisory_xact_lock(hashtextextended('booking:'||venue,0));
 select * into r from public.reservations where id=reservation and restaurant_id=venue for update;
 if not found or r.start_at<=now() or actor not in ('merchant','client') or (actor='client' and (member is distinct from r.client_id or decision<>'cancelled')) then return false; end if;
 if decision='confirmed' and actor='merchant' and r.status='pending' then
   if coalesce(cardinality(ids),0) not between 1 and 20 or coalesce(length(label),0) not between 1 and 160 then return false; end if;
   select capacity into cap from public.booking_settings where restaurant_id=venue;
   if cap is null or r.party+coalesce((select sum(party) from public.reservations where restaurant_id=venue and status='confirmed' and start_at<r.end_at and end_at>r.start_at),0)>cap
   or exists(select 1 from public.reservations where restaurant_id=venue and status='confirmed' and start_at<r.end_at and end_at>r.start_at and table_ids&&ids) then return false; end if;
   update public.reservations set status=decision,table_ids=ids,table_label=label where id=r.id;
 elsif decision='rejected' and actor='merchant' and r.status='pending' then
   update public.reservations set status=decision where id=r.id;
 elsif decision='cancelled' and r.status in ('pending','confirmed') then
   update public.reservations set status=decision,cancelled_by=actor where id=r.id;
 else return false; end if;
 return true;
end $$;
create function public.booking_event() returns trigger
language plpgsql set search_path=pg_catalog,public as $$
declare target text; event_kind text; member uuid;
begin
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
create trigger booking_event after insert or update of status on public.reservations for each row execute function public.booking_event();
revoke all on function public.booking_slots(text,date,int),public.booking_save(text,jsonb),public.booking_request(text,uuid,date,int,int),public.booking_decide(text,uuid,text,uuid,text,text[],text),public.booking_event() from public,anon,authenticated;
grant execute on function public.booking_slots(text,date,int),public.booking_save(text,jsonb),public.booking_request(text,uuid,date,int,int),public.booking_decide(text,uuid,text,uuid,text,text[],text),public.booking_event() to service_role;
commit;

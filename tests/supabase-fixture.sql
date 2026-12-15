begin;
set local lock_timeout='1s';
set local statement_timeout='10s';
create schema theyep_test_008;
revoke all on schema theyep_test_008 from public;
grant usage on schema theyep_test_008 to service_role;
create table theyep_test_008.clients (like public.clients including defaults including indexes including constraints);
create table theyep_test_008.restaurants (like public.restaurants including defaults including indexes including constraints);
create table theyep_test_008.orders (like public.orders including defaults including indexes including constraints);
create table theyep_test_008.items (like public.items including defaults including indexes including constraints);
create table theyep_test_008.messages (like public.messages including defaults including indexes including constraints);
grant select,insert,update,delete on all tables in schema theyep_test_008 to service_role;
insert into theyep_test_008.restaurants(id,name,staff_pin) values ('wl-a','Alpha','fixture'),('b','Beta','fixture');
-- MIGRATION
set local role service_role;
set local search_path=theyep_test_008,pg_catalog;
do $test$
declare a uuid; b uuid; reward uuid; lunch uuid; prize integer;
begin
  if (select plan from restaurants where id='wl-a') is distinct from 'whitelabel' then raise exception 'plan'; end if;
  if (select count(*) from partner_candidates('Alpha'))<>1 then raise exception 'lookup'; end if;
  if has_table_privilege('anon','clients','select') or has_table_privilege('authenticated','orders','update') or has_function_privilege('anon','vip_action(text,uuid,text,uuid,text)','execute') then raise exception 'permissions'; end if;
  insert into clients(full_name,restaurant_id,phone,qr_code,points,lunch_stamps) values('A','wl-a','000000000','demo',30,5) returning id into a;
  insert into clients(full_name,restaurant_id,phone,qr_code,points,lunch_stamps) values('B','b','000000000','demo-b',70,1) returning id into b;
  insert into items(restaurant_id,title,category,points_required) values('wl-a','reward','bonus',20) returning id into reward;
  insert into items(restaurant_id,title,category,price) values('wl-a','lunch','lunch_today',15) returning id into lunch;
  begin
    perform vip_action('wl-a',b,'bonus',reward,null);
    raise exception 'foreign client accepted';
  exception when no_data_found then null; end;
  perform vip_action('wl-a',a,'bonus',reward,null);
  perform vip_action('wl-a',a,'lunch',lunch,'meal');
  perform vip_action('wl-a',a,'lunch',lunch,'meal');
  prize:=vip_action('wl-a',a,'draw',null,null);
  if prize not between 5 and 19 or (select points from clients where id=a)<>10+prize or (select points from clients where id=b)<>70 or (select sum(price) from orders)<>15 or exists(select from orders where restaurant_id='b') then raise exception 'balances'; end if;
  if not record_renewal('evt','wl-a','pro',now()+interval '30 days') then raise exception 'renewal'; end if;
  if record_renewal('evt','wl-a','pro',now()+interval '60 days') then raise exception 'duplicate'; end if;
  if not take_slot('fixture',1) then raise exception 'counter'; end if;
  if take_slot('fixture',1) then raise exception 'counter limit'; end if;
end $test$;
select count(*) as synthetic_orders,sum(price) as total from theyep_test_008.orders;
rollback;

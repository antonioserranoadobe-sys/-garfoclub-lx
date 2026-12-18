-- Run only against the isolated staging database AFTER the push migration.
-- Transaction always rolls back; no real endpoints or notifications are used.
begin;
do $$
declare a text:='push-test-'||gen_random_uuid(); b text:='push-test-'||gen_random_uuid();
 ca uuid; cb uuid; oa uuid;
begin
 insert into public.restaurants(id,name,staff_pin) values(a,'Push test A','fixture'),(b,'Push test B','fixture');
 insert into public.clients(restaurant_id,full_name,phone,qr_code) values(a,'A','000000000','push-a') returning id into ca;
 insert into public.clients(restaurant_id,full_name,phone,qr_code) values(b,'B','000000000','push-b') returning id into cb;
 if has_table_privilege('anon','public.push_subscriptions','select') or
    has_table_privilege('authenticated','public.push_outbox','select') or
    has_function_privilege('anon','public.push_claim(text)','execute') then raise exception 'push grants'; end if;
 if public.push_register('https://fcm.googleapis.com/fcm/send/cross','pk','auth',a,cb,'client',0,'it') then raise exception 'cross tenant consent'; end if;
 if not public.push_register('https://fcm.googleapis.com/fcm/send/'||a,'pk','auth',a,null,'merchant',0,'it')
 or not public.push_register('https://fcm.googleapis.com/fcm/send/'||b,'pk','auth',b,null,'merchant',0,'pt')
 or not public.push_register('https://fcm.googleapis.com/fcm/send/'||ca,'pk','auth',a,ca,'client',0,'it')
 or not public.push_register('https://fcm.googleapis.com/fcm/send/'||cb,'pk','auth',b,cb,'client',0,'pl') then raise exception 'consent'; end if;
 insert into public.orders(restaurant_id,client_qr,client_name,item_title,price,status)
 values(a,'push-a','A','Synthetic order',1,'Pending') returning id into oa;
 insert into public.orders(restaurant_id,client_qr,item_title,price,status)
 values(a,'push-a','Synthetic chat',0,'CHAT_MERCHANT');
 update public.orders set status='Completed' where id=oa;
 if (select count(*) from public.push_outbox where restaurant_id=a)<>3
 or exists(select 1 from public.push_outbox where restaurant_id=b) then raise exception 'tenant isolation'; end if;
 if (select count(*) from public.push_claim(a))<>3 then raise exception 'claim'; end if;
 if (select count(*) from public.push_claim(a))<>0 then raise exception 'duplicate claim'; end if;
 delete from public.push_subscriptions where restaurant_id=a and role='client';
 if (select count(*) from public.push_outbox where restaurant_id=a)<>1 then raise exception 'revocation'; end if;
end $$;
rollback;

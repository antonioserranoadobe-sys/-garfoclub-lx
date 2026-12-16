do $verify$
declare n integer;
begin
  if has_function_privilege('anon','recover_account(boolean,text,text)','execute') then raise exception 'grant'; end if;
  update clients set recovery_digest=repeat('a',43) where restaurant_id='wl-a';
  if recover_account(true,repeat('a',43),'scrypt$fixture') then raise exception 'role'; end if;
  if not recover_account(false,repeat('a',43),'scrypt$fixture') then raise exception 'client reset'; end if;
  if recover_account(false,repeat('a',43),'scrypt$fixture') then raise exception 'replay'; end if;
  if (select session_version from clients where restaurant_id='b')<>0 or (select session_version from clients where restaurant_id='wl-a')<>1 then raise exception 'isolation'; end if;
  update restaurants set recovery_digest=repeat('b',43) where id='b';
  if not recover_account(true,repeat('b',43),'scrypt$fixture') then raise exception 'merchant reset'; end if;
  if (select session_version from restaurants where id='b')<>1 then raise exception 'revocation'; end if;
  insert into orders(client_qr,client_name,restaurant_id,price,status,table_number,item_title,request_key,request_digest) values ('TAVOLO-5','Tavolo 5','b',10,'Pending','5','Test','one','same');
  begin
    insert into orders(client_qr,client_name,restaurant_id,price,status,table_number,item_title,request_key,request_digest) values ('TAVOLO-5','Tavolo 5','b',10,'Pending','5','Test','one','same');
    raise exception 'duplicate';
  exception when unique_violation then null; end;
  insert into billing_test_customers(restaurant_id,customer_id) values ('b','mock');
  perform note_billing_event('demo','mock','disputed',now());
  if (select count(*) from billing_test_history)<>1 then raise exception 'history'; end if;
end $verify$;

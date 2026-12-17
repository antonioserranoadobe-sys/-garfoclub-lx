import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {prepareDatabase} from './local-stack.mjs';

test('restore synthetic database, check access, preview and apply retention twice',async()=>{
 const source=new PGlite();
 let dump;
 try{
  await prepareDatabase(source);
  await source.exec(`
   insert into restaurants(id,name) values('alpha','Alpha'),('beta','Beta');
   insert into clients(restaurant_id,qr_code,full_name,points) values('alpha','first','Example',9),('beta','second','Other',2);
   update clients set wa_consent=true,wa_language='it' where qr_code='first';
   insert into orders(restaurant_id,client_qr,client_name,item_title,price,status,created_at) values
   ('alpha','first','Example','note',15,'Completed',now()-interval '13 months'),
   ('alpha','first','Example','hello',0,'CHAT_CLIENT',now()-interval '91 days'),
   ('alpha','first','Example','recent',0,'CHAT_MERCHANT',now()-interval '89 days'),
   ('beta','second','Other','open',7,'Pending',now()-interval '14 months'),
   ('beta','second','Other','recent',3,'Archived',now()-interval '11 months');
   update orders set closed_at=now()-interval '13 months' where price=15;
   update orders set status='Archived' where price=15;
   insert into orders(restaurant_id,client_qr,price,status,created_at)
     values('beta','second',0,'Pending',now()-interval '2 years');
   update orders set status='Completed' where price=0 and client_qr='second';
   insert into messages(created_at,content) values(now()-interval '100 days','old'),(now(),'new');
   insert into request_windows values ('old',now()-interval '2 days',1),('current',now(),1);
   insert into merchant_email_resets(restaurant_id,challenge,digest,version,expires_at)
     values ('alpha',gen_random_uuid(),repeat('x',43),0,now()-interval '1 hour'),
            ('beta',gen_random_uuid(),repeat('y',43),0,now()+interval '1 hour');
  `);
  dump=await source.dumpDataDir('gzip');
 }finally{await source.close()}
 const pg=new PGlite({loadDataDir:dump});
 const scalar=async sql=>Object.values((await pg.query(sql)).rows[0])[0];
 try{
  assert.equal(await scalar('select count(*)::int from clients'),2);
  assert.equal(await scalar('select count(*)::int from theyep_privacy.choices'),1);
  assert.equal(await scalar("select relrowsecurity from pg_class where oid='public.clients'::regclass"),true);
  for(const role of ['anon','authenticated','service_role']){
    assert.equal(await scalar("select has_function_privilege('"+role+"','theyep_privacy.maintain(boolean)','EXECUTE')"),false);
  }
  await pg.exec('select theyep_privacy.maintain(false)');
  assert.equal(await scalar('select chat_due::int from theyep_privacy.retention_runs'),2);
  assert.equal(await scalar('select orders_due::int from theyep_privacy.retention_runs'),1);
  assert.equal(await scalar("select count(*)::int from orders where client_qr='first'"),3);
  assert.equal(await scalar("select count(*)::int from messages"),2);
  assert.equal(await scalar('select restaurant_id from merchant_email_resets'),'beta');
  assert.equal(await scalar('select bucket from request_windows'),'current');
  await pg.exec('select theyep_privacy.maintain(true); select theyep_privacy.maintain(true)');
  assert.equal(await scalar('select orders_scrubbed::int from theyep_privacy.retention_runs'),1);
  assert.equal(await scalar('select chat_removed::int from theyep_privacy.retention_runs'),2);
  assert.equal(await scalar("select count(*)::int from orders where price=15 and status='Archived' and client_name is null and item_title='—' and client_qr like 'closed-%'"),1);
  assert.equal(await scalar("select count(*)::int from orders where client_qr='second'"),3);
  assert.equal(await scalar("select sum(price)::int from orders"),25);
  assert.equal(await scalar("select content from messages"),'new');
  assert.equal(await scalar("select points from clients where qr_code='first'"),9);
 }finally{await pg.close()}
});

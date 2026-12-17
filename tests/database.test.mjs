import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';

test('isolated PostgreSQL migration, privileges, rewards and counters',async()=>{
 const pg=new PGlite();
 try {
  await pg.exec(`
   create role anon; create role authenticated; create role service_role bypassrls;
   create table restaurants(id text primary key,name text,staff_pin text,owner_contact text);
   create table clients(id uuid primary key,restaurant_id text,points int,lunch_stamps int,qr_code text unique,full_name text,phone text);
   create table orders(restaurant_id text,client_qr text,client_name text,item_title text,price numeric,status text);
   create table items(id uuid primary key,restaurant_id text,category text,title text,points_required int,price numeric);
   create table messages(id uuid);
   grant all on all tables in schema public to anon,authenticated,service_role;
   insert into restaurants values('wl-a','Sample',null,null);
   insert into clients values('00000000-0000-0000-0000-000000000001','wl-a',30,5,'demo','Test','000000000');
   insert into items values('00000000-0000-0000-0000-000000000002','wl-a','bonus','test',20,0),
   ('00000000-0000-0000-0000-000000000003','wl-a','lunch_today','meal',0,15);
  `);
  await pg.exec(readFileSync('supabase/migrations/20261215193000_theyep.sql','utf8'));
  const scalar=async sql=>Object.values((await pg.query(sql)).rows[0])[0];
  for(const role of ['anon','authenticated']){
    await pg.exec('set role '+role);
    await assert.rejects(pg.query('select * from clients'));
    await assert.rejects(pg.query("select take_slot('a',1)"));
    await pg.exec('reset role');
  }
  await pg.exec('set role service_role');
  assert.equal(await scalar("select plan from restaurants"),'whitelabel');
  const renewal="select record_renewal('event1','wl-a','pro',now()+interval '30 days')";
  assert.equal(await scalar(renewal),true);
  assert.equal(await scalar(renewal),false);
  assert.equal(await scalar("select plan from restaurants"),'pro');
  assert.equal(await scalar("select id from partner_candidates('Sample')"),'wl-a');
  assert.equal(await scalar("select take_slot('a',1)"),true);
  assert.equal(await scalar("select take_slot('a',1)"),false);
  const vip=(op,item,rest='wl-a')=>scalar("select vip_action('"+rest+"','00000000-0000-0000-0000-000000000001','"+op+"','00000000-0000-0000-0000-00000000000"+item+"','meal')");
  // Same phone, separate cards and balances, matching the Supabase constraints.
  await pg.exec(`
    insert into restaurants(id,name) values('b','Second');
    insert into clients(id,restaurant_id,points,lunch_stamps,qr_code,full_name,phone)
      values('00000000-0000-0000-0000-000000000004','b',90,2,'demo-b','Second','000000000');
    insert into items values('00000000-0000-0000-0000-000000000005','b','bonus','second',10,0);
  `);
  await assert.rejects(pg.query("update clients set qr_code='demo' where restaurant_id='b'"),{code:'23505'});
  await assert.rejects(pg.query("update clients set restaurant_id='wl-a' where restaurant_id='b'"),{code:'23505'});
  await assert.rejects(vip('bonus',2,'b'));
  await assert.rejects(vip('bonus',5));
  await vip('bonus',2);
  await assert.rejects(vip('bonus',2));
  assert.equal(await scalar("select points from clients where restaurant_id='wl-a'"),10);
  await vip('lunch',3);
  assert.equal(await scalar("select lunch_stamps from clients where restaurant_id='wl-a'"),0);
  await vip('lunch',3);
  assert.equal(Number(await scalar('select sum(price) from orders')),15);
  assert.ok(await vip('draw',2)>=5);
  await assert.rejects(vip('draw',2));
  assert.equal(await scalar("select points from clients where restaurant_id='b'"),90);
  assert.equal(await scalar("select lunch_stamps from clients where restaurant_id='b'"),2);
  assert.equal(Number(await scalar("select count(*) from orders where restaurant_id='b'")),0);
 }finally{await pg.close()}
});

test('WhatsApp consent defaults, restricted audit trail and withdrawal',async()=>{
 const pg=new PGlite();
 try{
  await pg.exec(`
   create role anon; create role authenticated; create role service_role bypassrls;
   create table clients(id uuid primary key default gen_random_uuid(),restaurant_id text);
   insert into clients(restaurant_id) values ('sample');
   grant select,update on clients to service_role;
  `);
  await pg.exec(readFileSync('supabase/migrations/20261217085614_whatsapp_consent.sql','utf8'));
  const scalar=async sql=>Object.values((await pg.query(sql)).rows[0])[0];
  assert.equal(await scalar('select wa_consent or wa_personalized from clients'),false);
  for(const role of ['anon','authenticated','service_role']){
    assert.equal(await scalar("select has_table_privilege('"+role+"','theyep_privacy.choices','select,update,delete')"),false);
  }
  await pg.exec(`set role service_role;
    update clients set wa_consent=true,wa_language='it';
    update clients set wa_consent=true;
    update clients set wa_personalized=true;
    update clients set wa_consent=false,wa_personalized=false;
    reset role;`);
  assert.equal(await scalar("select count(*)::int from theyep_privacy.choices where notice='whatsapp-v1' and language='it'"),3);
  assert.equal(await scalar('select count(*)::int from theyep_privacy.choices where not promotions and not personalized'),1);
 }finally{await pg.close()}
});

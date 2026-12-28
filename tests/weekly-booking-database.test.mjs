import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {prepareDatabase} from './local-stack.mjs';
import {defaultBooking} from '../app/api/db/booking.mjs';

test('weekly schedules and manual reservations on migrated PostgreSQL',async()=>{
 const pg=new PGlite();
 try{
  await prepareDatabase(pg,async name=>{
   if(name.startsWith('20261228190000')){
    await pg.exec("insert into restaurants(id,name) values('a','A'),('b','B'); insert into booking_settings(restaurant_id,enabled) values('a',true),('b',true)");
   }
  });
  const scalar=async(sql,args=[])=>Object.values((await pg.query(sql,args)).rows[0])[0];
  const day=await scalar("select (current_date+7-extract(dow from current_date)::int+1)::text");
  const sunday=await scalar("select ($1::date-1)::text",[day]);
  const slots=async(venue,date,party=2)=>(await pg.query('select * from booking_slots($1,$2::date,$3)',[venue,date,party])).rows.map(r=>r.minute);
  assert.deepEqual(await slots('a',day),[720,750,780,810,1140,1170,1200,1230]);
  const weekly=[null,[720,840,1080,1200],[780,900,1140,1260],null,null,null,null];
  const settings={...defaultBooking,enabled:true,capacity:6,duration:60,weekly};
  assert.equal(await scalar('select booking_save($1,$2::jsonb)',['a',JSON.stringify(settings)]),true);
  assert.deepEqual(await slots('a',sunday),[]);
  assert.deepEqual(await slots('a',day),[720,750,780,1080,1110,1140]);
  const tuesday=await scalar('select ($1::date+1)::text',[day]);
  assert.deepEqual(await slots('a',tuesday),[780,810,840,1140,1170,1200]);
  assert.deepEqual(await slots('b',day),[720,750,780,810,1140,1170,1200,1230]);
  const manual=(venue,minute,party,ids,guest=' Guest ')=>
    scalar('select booking_manual($1,$2::date,$3,$4,$5,$6::text[],$7)',[venue,day,party,minute,guest,ids,'Table 1']);
  assert.equal(await manual('a',720,4,['1']),true);
  assert.equal(await manual('a',750,1,['1']),false);
  assert.equal(await manual('a',720,3,['2']),false);
  assert.equal(await manual('a',720,2,['2']),true);
  assert.equal(await manual('a',720,1,['3']),false);
  assert.equal(await manual('b',720,4,['1']),true);
  assert.equal(await scalar("select guest_name from reservations where restaurant_id='a' limit 1"),'Guest');
  assert.equal(Number(await scalar('select count(*) from app_notifications')),0);
  assert.equal(Number(await scalar('select count(*) from push_outbox')),0);
  assert.equal(await scalar("select booking_table_in_use('a',array['1'])"),true);
  assert.equal(await scalar("select booking_table_in_use('a',array['9'])"),false);
  assert.equal(await scalar("select booking_table_in_use('b',array['2'])"),false);
  await pg.exec("insert into reservations(restaurant_id,guest_name,service_date,service_minute,start_at,end_at,party,status) values('a','Old guest',current_date-100,720,now()-interval '100 days',now()-interval '100 days'+interval '1 hour',2,'confirmed')");
  await pg.exec("select theyep_privacy.maintain(false)");
  assert.equal(await scalar("select guest_name from reservations where service_date=current_date-100"),'Old guest');
  await pg.exec("select theyep_privacy.maintain(true)");
  assert.equal(await scalar("select guest_name from reservations where service_date=current_date-100"),'—');
  assert.equal(await scalar("select guest_name from reservations where service_date=$1 and restaurant_id='a' limit 1",[day]),'Guest');
  const vip=await scalar("insert into clients(restaurant_id,qr_code,full_name) values('a','test-a','VIP') returning id");
  assert.equal(await scalar('select booking_request($1,$2::uuid,$3::date,$4,$5)',['b',vip,day,1140,2]),false);
  assert.equal(await scalar('select booking_request($1,$2::uuid,$3::date,$4,$5)',['a',vip,day,1140,2]),true);
  assert.equal(Number(await scalar("select count(*) from app_notifications where kind='reservation_request' and restaurant_id='a'")),1);
  assert.equal(await scalar("select has_function_privilege('anon','public.booking_manual(text,date,int,int,text,text[],text)','EXECUTE')"),false);
  assert.equal(await scalar("select has_function_privilege('authenticated','public.booking_manual(text,date,int,int,text,text[],text)','EXECUTE')"),false);
  assert.equal(await scalar("select has_function_privilege('service_role','public.booking_manual(text,date,int,int,text,text[],text)','EXECUTE')"),true);
  assert.equal(await scalar("select relrowsecurity from pg_class where oid='public.reservations'::regclass"),true);
  assert.equal(await scalar("select has_table_privilege('anon','public.reservations','SELECT')"),false);
 }finally{await pg.close()}
});

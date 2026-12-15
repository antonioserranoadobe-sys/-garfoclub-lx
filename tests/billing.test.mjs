import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {testConfig,provider,paymentLink,applyInvoice} from '../app/api/billing/service.mjs';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';

const env={STRIPE_TEST_KEY:'sk_test_'+randomUUID(),STRIPE_TEST_WEBHOOK_SECRET:'whsec_'+randomUUID(),
 STRIPE_TEST_PRICE_PRO:'price_one',STRIPE_TEST_PRICE_WHITE:'price_two',
 APP_ORIGIN:'https://demo.example.test',SUPABASE_URL:'https://example.test'};
const config=testConfig(env);
test('payment integration is off without sandbox configuration and rejects live keys',()=>{
 assert.equal(testConfig({}),null);
 assert.equal(testConfig({...env,STRIPE_TEST_KEY:'sk_live_'+randomUUID()}),null);
 assert.equal(testConfig({...env,STRIPE_TEST_PRICE_PRO:'price_two'}),null);
});
test('SDK verifies signed test notifications and rejects a different body',()=>{
 const stripe=provider(config);
 const payload=JSON.stringify({type:'invoice.paid',livemode:false});
 const signature=stripe.webhooks.generateTestHeaderString({payload,secret:config.secret});
 assert.equal(stripe.webhooks.constructEvent(payload,signature,config.secret).type,'invoice.paid');
 assert.throws(()=>stripe.webhooks.constructEvent('{}',signature,config.secret));
});
test('checkout uses the stored plan, reuses sessions and routes subscribers to the portal',async()=>{
 const db=async table=>table==='restaurants'?[{plan:'pro',created_at:new Date().toISOString()}]:[{customer_id:'customer'}];
 const stripe={subscriptions:{list:async()=>({data:[]})},checkout:{sessions:{list:async()=>({data:[]}),create:async input=>{
   assert.equal(input.line_items[0].price,'price_one');
   assert.ok(input.subscription_data.trial_end>Date.now()/1000);
   assert.equal(input.subscription_data.metadata.theyep,'demo');
   return {url:'checkout'};
 }}},billingPortal:{sessions:{create:async()=>({url:'portal'})}}};
 assert.equal(await paymentLink(stripe,db,config,'demo','it'),'checkout');
 stripe.checkout.sessions.list=async()=>({data:[{client_reference_id:'demo',mode:'subscription',url:'open'}]});
 assert.equal(await paymentLink(stripe,db,config,'demo','it'),'open');
 stripe.subscriptions.list=async()=>({data:[{status:'active'}]});
 assert.equal(await paymentLink(stripe,db,config,'demo','it'),'portal');
});
test('paid invoices update only the mapped tenant, once, and never shorten coverage',async()=>{
 const pg=new PGlite();
 try{
 await pg.exec(`
 create role anon;create role authenticated;create role service_role bypassrls;
 create table restaurants(id text primary key,name text,staff_pin text,owner_contact text);
 create table clients(id uuid,phone text,restaurant_id text,qr_code text);
 create table orders(id uuid);create table items(id uuid);create table messages(id uuid);
 insert into restaurants(id) values ('a'),('b');
 grant select,update on restaurants to service_role;
 `);
 for(const file of ['20261215193000_theyep.sql','20261215220000_billing_test.sql'])await pg.exec(readFileSync('supabase/migrations/'+file,'utf8'));
 await pg.exec("set role anon");
 await assert.rejects(pg.query('select * from billing_test_customers'));
 await pg.exec("reset role;set role service_role;insert into billing_test_customers(restaurant_id,customer_id) values ('a','customer')");
 const db=async (path,method,q,data)=>{
  if(path==='billing_test_customers')return (await pg.query('select restaurant_id from billing_test_customers where customer_id=$1',[q.customer_id.slice(3)])).rows;
  assert.equal(path,'rpc/record_renewal');
  return (await pg.query('select record_renewal($1,$2,$3,$4) as ok',[data.event_id,data.rid,data.new_plan,data.expiry])).rows[0].ok;
 };
 const end=Math.floor(Date.now()/1000)+864000;
 const sub={customer:'customer',status:'active',livemode:false,metadata:{theyep:'a'},items:{data:[{price:{id:'price_two'},current_period_end:end}]}};
 const stripe={subscriptions:{retrieve:async()=>sub}};
 const line={parent:{subscription_item_details:{subscription:'sub',proration:false}},pricing:{price_details:{price:'price_two'}},amount:100,period:{end}};
 const invoice={id:'inv1',customer:'customer',status:'paid',amount_paid:100,parent:{subscription_details:{subscription:'sub'}},lines:{data:[line]}};
 const event={type:'invoice.paid',livemode:false,data:{object:invoice}};
 const apply=()=>applyInvoice(event,stripe,db,config);
 sub.metadata.theyep='b';assert.equal(await apply(),false);
 sub.metadata.theyep='a';invoice.amount_paid=0;assert.equal(await apply(),false);
 invoice.amount_paid=100;assert.equal(await apply(),true);assert.equal(await apply(),false);
 invoice.id='inv2';line.period.end=end-500;assert.equal(await apply(),false);
 const rows=(await pg.query('select id,plan,paid_until from restaurants order by id')).rows;
 assert.equal(rows[0].plan,'whitelabel');assert.equal(rows[0].paid_until.getTime(),end*1000);
 assert.equal(rows[1].paid_until,null);
 }finally{await pg.close()}
});

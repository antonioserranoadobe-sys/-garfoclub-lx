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
function fixture(){
 const restaurant={plan:'pro',created_at:new Date().toISOString()};
 const db=async table=>table==='restaurants'?[restaurant]:[{customer_id:'customer'}];
 const sub={status:'active',id:'sub',customer:'customer',livemode:false,metadata:{theyep:'demo'},
   items:{data:[{id:'si',price:{id:'price_one'},quantity:1}]}};
 const change={enabled:true,proration_behavior:'none',billing_cycle_anchor:'unchanged',trial_update_behavior:'continue_trial',
   default_allowed_updates:['price'],products:[{prices:['price_one','price_two']}]};
 const cancel={enabled:true,mode:'at_period_end',proration_behavior:'none'};
 const calls=[],subs=[],open=[];
 const create=async data=>{calls.push(data);return {url:'stripe'}};
 const stripe={subscriptions:{list:async()=>({data:subs})},checkout:{sessions:{list:async()=>({data:open}),create}},
  prices:{retrieve:async id=>({id,livemode:false,active:true,unit_amount:100,currency:'eur',billing_scheme:'per_unit',
    recurring:{interval:'month',interval_count:1,usage_type:'licensed'}})},
  billingPortal:{configurations:{retrieve:async()=>({livemode:false,active:true,features:{subscription_update:change,subscription_cancel:cancel}})},sessions:{create}}};
 return {sub,subs,open,calls,change,cancel,restaurant,stripe,go:target=>paymentLink(stripe,db,{...config,portal:'bpc_demo'},'demo','it',target)};
}
test('checkout uses trusted prices, keeps original trial and reuses only matching sessions',async()=>{
 const {restaurant,open,calls,go}=fixture();
 await go();
 assert.equal(calls[0].line_items[0].price,'price_one');
 assert.equal(calls[0].subscription_data.metadata.theyep,'demo');
 await go('whitelabel');
 assert.equal(calls[1].line_items[0].price,'price_two');
 assert.equal(calls[1].subscription_data.trial_end,Math.ceil(Date.parse(restaurant.created_at)/1000)+30*86400);
 open.push({customer:'customer',livemode:false,client_reference_id:'demo',mode:'subscription',line_items:{data:[{price:{id:'price_one'}}]},url:'open'});
 assert.equal(await go('pro'),'open');
 await assert.rejects(go('whitelabel'));
 await assert.rejects(go('price_forged'));
 await assert.rejects(go('cancel'));
 assert.equal(calls.length,2);
});
test('portal confirmation targets only the mapped subscription and item',async()=>{
 const {sub,subs,calls,go}=fixture();subs.push(sub);
 await go('whitelabel');
 assert.deepEqual(calls[0].flow_data.subscription_update_confirm,{subscription:'sub',items:[{id:'si',price:'price_two',quantity:1}]});
 await go('cancel');
 assert.equal(calls[1].flow_data.subscription_cancel.subscription,'sub');
 sub.cancel_at_period_end=true;
 await assert.rejects(go('pro'));
 await go('manage');
 assert.equal(calls[2].flow_data,undefined);
 sub.metadata.theyep='other';
 await assert.rejects(go('manage'));
 assert.equal(calls.length,3);
});
test('no immediate cancellation, prorations, ambiguous subscriptions or live checkout',async()=>{
 const {sub,subs,calls,go,cancel,change}=fixture();subs.push(sub);
 cancel.mode='immediately';await assert.rejects(go('cancel'));
 cancel.mode='at_period_end';change.proration_behavior='always_invoice';await assert.rejects(go('whitelabel'));
 change.proration_behavior='none';subs.push(sub);await assert.rejects(go('manage'));
 assert.equal(calls.length,0);
 assert.equal(testConfig({...env,VERCEL_ENV:'production'}),null);
});
test('expired trials are not restarted and overlapping paid access is blocked',async()=>{
 const {restaurant,calls,go,stripe}=fixture();
 restaurant.created_at=new Date(Date.now()-29*86400000).toISOString();
 await assert.rejects(go('pro'));
 restaurant.created_at='2020-01-01';
 await go('pro');
 assert.equal(calls[0].subscription_data.trial_end,undefined);
 restaurant.paid_until='2099-01-01';await assert.rejects(go('pro'));
 restaurant.paid_until=null;
 stripe.prices.retrieve=async id=>({id,livemode:true});await assert.rejects(go('whitelabel'));
 assert.equal(calls.length,1);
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
test('a checkout cannot start without a safe cancellation and plan-change option',async()=>{
 const {cancel,change,go,calls}=fixture();
 change.enabled=false;await assert.rejects(go('pro'));
 change.enabled=true;cancel.enabled=false;await assert.rejects(go('pro'));
 cancel.enabled=true;change.trial_update_behavior='end_trial';await assert.rejects(go('pro'));
 assert.equal(calls.length,0);
});
test('all supported languages have billing controls',async()=>{
 const {billingActions}=await import('../app/billingLabels.mjs');
 const langs=['pt','it','en','fr','de','es','pl'];
 for(const key of ['next','cancel','notice','wait','error']){
   const texts=langs.map(lang=>billingActions(lang)[key]);
   assert.ok(texts.every(Boolean));assert.equal(new Set(texts).size,langs.length);
 }
});

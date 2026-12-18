import {firstCharge,checkoutTerms} from '../app/checkoutTerms.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {testConfig,provider,paymentLink,applyInvoice,billingSummary,checkoutOptions} from '../app/api/billing/service.mjs';
import {membership,canCampaign} from '../app/plans.mjs';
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
 const mapping={customer_id:'customer',checkout_until:0};
 const db=async (table,method,q,data)=>{
   if(table==='restaurants')return [restaurant];
   assert.equal(table,'billing_test_customers');
   if(method==='PATCH'){
     if(q.checkout_until!=='eq.'+mapping.checkout_until)return [];
     Object.assign(mapping,data);
   }
   return [{...mapping}];
 };
 const sub={status:'active',id:'sub',customer:'customer',livemode:false,metadata:{theyep:'demo'},
   items:{data:[{id:'si',price:{id:'price_one'},quantity:1}]}};
 const change={enabled:true,proration_behavior:'none',billing_cycle_anchor:'unchanged',trial_update_behavior:'continue_trial',
   default_allowed_updates:['price'],products:[{prices:['price_one','price_two']}]};
 const cancel={enabled:true,mode:'at_period_end',proration_behavior:'none'};
 const calls=[],subs=[],open=[];
 const create=async data=>{calls.push(data);return {...data,status:'open',livemode:false,url:'stripe'}};
 const stripe={subscriptions:{list:async()=>({data:subs})},checkout:{sessions:{list:async()=>({data:open}),create}},
  prices:{retrieve:async id=>({id,livemode:false,active:true,unit_amount:100,currency:'eur',billing_scheme:'per_unit',
    recurring:{interval:'month',interval_count:1,usage_type:'licensed'}})},
  billingPortal:{configurations:{retrieve:async()=>({livemode:false,active:true,features:{subscription_update:change,subscription_cancel:cancel}})},sessions:{create}}};
 return {sub,subs,open,calls,change,cancel,restaurant,stripe,mapping,db,go:async target=>paymentLink(stripe,db,{...config,portal:'bpc_demo'},'demo','it',target,
   subs.length?null:{plan:target??restaurant.plan,amount:100,firstCharge:firstCharge(restaurant)})};
}
test('checkout uses trusted prices, keeps original trial and reuses only matching sessions',async()=>{
 const {restaurant,open,calls,go,mapping}=fixture();
 await go();
 assert.equal(calls[0].line_items[0].price,'price_one');
 assert.equal(calls[0].subscription_data.metadata.theyep,'demo');
 await assert.rejects(go('whitelabel'));
 mapping.checkout_until=1; // previous checkout expired
 await go('whitelabel');
 assert.equal(calls[1].line_items[0].price,'price_two');
 assert.equal(calls[1].subscription_data.trial_end,Math.ceil(Date.parse(restaurant.created_at)/1000)+30*86400);
 open.push({expires_at:mapping.checkout_until,payment_method_types:['card'],payment_method_collection:'always',status:'open',customer:'customer',livemode:false,client_reference_id:'demo',mode:'subscription',line_items:{data:[{quantity:1,price:{id:'price_one'}}]},url:'open'});
 await assert.rejects(go('pro'));
 open[0].line_items.data[0].price.id='price_two';
 assert.equal(await go('whitelabel'),'open');
 open[0].expires_at--;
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
 create table restaurants(id text primary key,name text,staff_pin text,owner_contact text,created_at timestamptz default now()-interval '31 days');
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
 const venue=async()=> (await pg.query("select * from restaurants where id='a'")).rows[0];
 await pg.query("update restaurants set plan='whitelabel' where id='a'");
 assert.equal(membership(await venue()).tier,'free');
 assert.equal(await applyInvoice({...event,type:'invoice.payment_failed'},stripe,db,config),false);
 assert.equal(membership(await venue()).tier,'free');
 sub.metadata.theyep='b';assert.equal(await apply(),false);
 sub.metadata.theyep='a';invoice.amount_paid=0;assert.equal(await apply(),false);
 assert.equal(membership(await venue()).tier,'free');
 invoice.amount_paid=100;assert.equal(await apply(),true);assert.equal(await apply(),false);
 assert.equal(membership(await venue()).tier,'whitelabel');
 assert.equal(membership(await venue()).paid,true);
 invoice.id='inv2';line.period.end=end-500;assert.equal(await apply(),false);
 const rows=(await pg.query('select id,plan,paid_until from restaurants order by id')).rows;
 assert.equal(rows[0].plan,'whitelabel');assert.equal(rows[0].paid_until.getTime(),end*1000);
 assert.equal(rows[1].paid_until,null);

 // Exercise both changes with the real renewal function and simulated Stripe statuses.
 const summary=()=>billingSummary({...stripe,subscriptions:{list:async()=>({data:[sub]})},invoices:{list:async()=>({data:[]})}},
   async path=>path==='billing_test_customers'?[{customer_id:'customer'}]:[],'a',config);
 sub.id='sub';
 const item=sub.items.data[0];
 item.price.id='price_one';
 assert.equal((await summary()).renewalPlan,'pro');
 assert.equal(membership(await venue()).tier,'whitelabel');
 sub.cancel_at_period_end=true;
 assert.equal((await summary()).state,'scheduled');
 sub.cancel_at_period_end=false;
 assert.equal((await summary()).state,'active');
 sub.status='past_due';
 assert.equal((await summary()).state,'failed');
 assert.equal(membership(await venue(),end*1000).tier,'free');
 for(const [key,plan,period] of [['price_one','pro',1],['price_two','whitelabel',2]]){
   invoice.id='renewal'+period;
   item.price.id=line.pricing.price_details.price=key;
   item.current_period_end=line.period.end=end+period*30*86400;
   if(period===1)assert.equal(await apply(),false);
   sub.status='active';
   assert.equal(await apply(),true);
   assert.equal(await apply(),false);
   assert.equal(membership(await venue()).tier,plan);
 }
 sub.status='canceled';
 assert.equal((await summary()).state,'cancelled');
 const until=line.period.end*1000;
 assert.equal(membership(await venue(),until-1).tier,'whitelabel');
 assert.equal(membership(await venue(),until).tier,'free');
 assert.equal(canCampaign(membership(await venue(),until).tier),false);
 assert.equal((await pg.query("select paid_until from restaurants where id='b'")).rows[0].paid_until,null);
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

test('two simultaneous choices for one venue produce one checkout',async()=>{
 const {go,calls}=fixture();
 const results=await Promise.allSettled([go('pro'),go('whitelabel')]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
 assert.equal(calls.length,1);
});
test('lost reply across an hour boundary retries the same Stripe operation',async t=>{
 const {stripe,go,mapping}=fixture();
 let now=Math.ceil(Date.now()/3600000)*3600000-1000;
 t.mock.method(Date,'now',()=>now);
 const attempts=[];
 stripe.checkout.sessions.create=async(data,opts)=>{
   attempts.push({data,opts});
   if(attempts.length===1)throw Error('Lost reply');
   return {...data,livemode:false,status:'open',url:'retry'};
 };
 await assert.rejects(go('pro'),/Lost reply/);
 now+=2000;
 assert.equal(await go('pro'),'retry');
 assert.deepEqual(attempts[1],attempts[0]);
 now=mapping.checkout_until*1000-1000;
 await assert.rejects(go('pro'));
 now+=2000;
 await go('whitelabel');
 assert.notEqual(attempts[2].opts.idempotencyKey,attempts[0].opts.idempotencyKey);
});
test('a checkout completed during validation blocks a second subscription',async()=>{
 const {stripe,sub,go,calls}=fixture();
 let checks=0;
 stripe.subscriptions.list=async()=>({data:++checks===1?[]:[sub]});
 await assert.rejects(go('pro'),/Refresh subscription/);
 assert.equal(calls.length,0);
});
test('database rejects stale claims, cross-venue changes and public writes',async()=>{
 const pg=new PGlite();
 try{
   await pg.exec("create role anon;create role authenticated;create role service_role bypassrls;create table restaurants(id text primary key);insert into restaurants values('a'),('b')");
   for(const name of ['20261215220000_billing_test','20261217153000_checkout_guard'])
     await pg.exec(readFileSync('supabase/migrations/'+name+'.sql','utf8'));
   for(const role of ['anon','authenticated']){
     await pg.exec('set role '+role);
     await assert.rejects(pg.query("update billing_test_customers set checkout_until=0"),{code:'42501'});
     await pg.exec('reset role');
   }
   await pg.exec("set role service_role;insert into billing_test_customers(restaurant_id,customer_id) values ('a','one'),('b','two')");
   const claim=async id=>(await pg.query("update billing_test_customers set checkout_until=100,checkout_fingerprint=repeat('a',64) where restaurant_id='a' and customer_id=$1 and checkout_until=0 returning checkout_until",[id])).rows.length;
   assert.equal(await claim('two'),0);
   assert.equal(await claim('one'),1);
   assert.equal(await claim('one'),0);
   await assert.rejects(pg.query("update billing_test_customers set customer_id='other'"),{code:'42501'});
   assert.equal(Number((await pg.query("select checkout_until from billing_test_customers where restaurant_id='b'")).rows[0].checkout_until),0);
 }finally{await pg.close()}
});

function wallets(){
 const f=fixture();
 const enabled={available:true,display_preference:{value:'on'}};
 const account={is_default:true,active:true,livemode:false,card:enabled,revolut_pay:enabled,paypal:enabled,klarna:enabled};
 f.stripe.paymentMethodConfigurations={list:async()=>({data:[account]})};
 const cfg=testConfig({...env,STRIPE_TEST_PORTAL_CONFIG:'bpc_demo',STRIPE_TEST_REVOLUT_PAY:'enabled',STRIPE_TEST_PAYPAL_RECURRING:'approved'});
 return {...f,account,cfg,checkout:()=>paymentLink(f.stripe,f.db,cfg,'demo','pt','pro',{plan:'pro',amount:100,firstCharge:firstCharge(f.restaurant)})};
}
test('restaurant trial collects a payment method through Checkout with business wallets only',async()=>{
 const {stripe,cfg,checkout,calls}=wallets();
 const options=await checkoutOptions(stripe,cfg);
 assert.deepEqual(options,{methods:['card','revolut_pay','paypal'],monthly:{pro:100,whitelabel:100}});
 await checkout();
 assert.deepEqual(calls[0].payment_method_types,options.methods);
 assert.equal(calls[0].payment_method_collection,'always');
 assert.ok(calls[0].subscription_data.trial_end>Date.now()/1000);
});
test('unapproved wallets, live configuration and wrong currencies cannot leak into test signup',async()=>{
 const {stripe,cfg,account}=wallets();
 assert.deepEqual((await checkoutOptions(stripe,config)).methods,['card']);
 account.revolut_pay={available:false,display_preference:{value:'on'}};
 assert.deepEqual((await checkoutOptions(stripe,{...cfg,paypal:false})).methods,['card']);
 account.livemode=true;
 await assert.rejects(checkoutOptions(stripe,cfg));
 account.livemode=false;
 const retrieve=stripe.prices.retrieve;
 stripe.prices.retrieve=async id=>({...await retrieve(id),currency:'usd'});
 await assert.rejects(checkoutOptions(stripe,cfg));
});
test('previous checkout cannot reintroduce Klarna or skip the payment method',async()=>{
 const {open,checkout,calls}=wallets();
 const pending={customer:'customer',livemode:false,client_reference_id:'demo',mode:'subscription',
  line_items:{data:[{price:{id:'price_one'},quantity:1}]},status:'open',url:'open',
  payment_method_collection:'always',payment_method_types:['card','klarna']};
 open.push(pending);
 await assert.rejects(checkout());
 pending.payment_method_types=['card'];pending.payment_method_collection='if_required';
 await assert.rejects(checkout());
 assert.equal(calls.length,0);
});

test('checkout rejects a stale trial, changed amount and missing web quote before payment',async()=>{
 const {restaurant,stripe,db,calls}=fixture();
 const run=q=>paymentLink(stripe,db,{...config,portal:'bpc_demo'},'demo','it','pro',q);
 const quote={plan:'pro',amount:100,firstCharge:Math.ceil(Date.parse(restaurant.created_at)/1000)+30*86400};
 await assert.rejects(run(null));
 await assert.rejects(run(undefined));
 await assert.rejects(run({...quote,amount:99}));
 restaurant.created_at=new Date(Date.now()-31*86400000).toISOString();
 await assert.rejects(run(quote));
 assert.equal(calls.length,0);
 await run({...quote,firstCharge:0});
 assert.equal(calls.length,1);
});
test('first charge follows each original plan and cannot restart expired coverage',()=>{
 const created_at='2026-12-01T10:00:00Z';
 const start=Date.parse(created_at);
 for(const [plan,days] of [['pro',30],['whitelabel',30]]){
   const row={created_at,plan};
   const end=start+days*86400000;
   assert.equal(firstCharge(row,start),end/1000);
   assert.equal(firstCharge(row,end),0);
   assert.equal(firstCharge({...row,paid_until:created_at},start+1),0);
   assert.throws(()=>firstCharge({...row,paid_until:'invalid'},start));
 }
 const translations=['it','pt','en','fr','es','de','pl'].map(checkoutTerms);
 for(let i=0;i<5;i++)assert.equal(new Set(translations.map(t=>t[i])).size,7);
});

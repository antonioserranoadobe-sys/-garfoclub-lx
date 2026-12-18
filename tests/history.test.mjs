import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {classify,receiveEvent,billingSummary} from '../app/api/billing/service.mjs';
import {billingLabels} from '../app/billingLabels.mjs';
const event=(type,props={},prev={})=>({id:'demo',type,created:1800000000,livemode:false,data:{object:{customer:'test',...props},previous_attributes:prev}});
test('refunds, failed collection and cancellation notices never grant access',async()=>{
 for(const [e,kind] of [
  [event('charge.refunded',{amount_refunded:1,refunded:false}),'partial'],
  [event('charge.refunded',{amount_refunded:10,refunded:true}),'refunded'],
  [event('invoice.payment_failed'),'failed'],
  [event('customer.subscription.deleted'),'cancelled'],
  [event('customer.subscription.updated',{cancel_at_period_end:true},{cancel_at_period_end:false}),'scheduled'],
  [event('customer.subscription.updated',{cancel_at_period_end:false},{cancel_at_period_end:true}),'resumed']
 ]){
  assert.equal(classify(e),kind);
  assert.equal(await receiveEvent(e,null,async(path,m,q,body)=>{
    assert.equal(path,'rpc/note_billing_event');return body.kind;
  }),kind);
  assert.equal(await receiveEvent({...e,livemode:true},null,null),false);
 }
});
test('reordered notices do not override the current subscription status',async()=>{
 const sub={metadata:{theyep:'a'},customer:'test',livemode:false,status:'active'};
 const stripe={subscriptions:{list:async()=>({data:[sub]})}};
 const db=async path=>path==='billing_test_customers'?[{customer_id:'test'}]:[{event_kind:'failed'}];
 const state=async()=> (await billingSummary(stripe,db,'a')).state;
 assert.equal(await state(),'active');
 sub.cancel_at_period_end=true;assert.equal(await state(),'scheduled');
 sub.status='canceled';assert.equal(await state(),'cancelled');
 sub.status='past_due';assert.equal(await state(),'failed');
 sub.metadata.theyep='b';assert.equal(await state(),'none');
});
test('test history blocks public reads, deduplicates notices and ignores unmapped customers',async()=>{
 const pg=new PGlite();
 try{
 await pg.exec("create role anon;create role authenticated;create role service_role bypassrls;create table restaurants(id text primary key);insert into restaurants values('a'),('b')");
 for(const name of ['20261215220000_billing_test','20261215223000_billing_history','20261215230000_disputes'])await pg.exec(readFileSync('supabase/migrations/'+name+'.sql','utf8'));
 for(const role of ['anon','authenticated']){
  await pg.exec('set role '+role);
  await assert.rejects(pg.query('select * from billing_test_history'),{code:'42501'});
  await assert.rejects(pg.query("select note_billing_event('x','test','failed',now())"),{code:'42501'});
  await pg.exec('reset role');
 }
 await pg.exec("set role service_role;insert into billing_test_customers(restaurant_id,customer_id) values('a','test')");
 const write=async(customer)=>(await pg.query("select note_billing_event('x',$1,'failed',now()) as ok",[customer])).rows[0].ok;
 assert.equal(await write('unmapped'),false);
 assert.equal(await write('test'),true);
 assert.equal(await write('test'),false);
 assert.deepEqual((await pg.query('select restaurant_id from billing_test_history')).rows,[{restaurant_id:'a'}]);
 }finally{await pg.close()}
});
test('seven billing translations',()=>{
 for(const lang of ['pt','it','en','fr','de','es','pl'])assert.ok(Object.values(billingLabels(lang)).every(Boolean));
});

test('disputes use the Stripe charge owner and never change paid coverage',async()=>{
 const stripe={charges:{retrieve:async id=>({id,livemode:false,customer:'owner'})}};
 for(const [type,status,expected] of [['created','needs_response','disputed'],['closed','won','won'],['closed','lost','lost'],['closed','warning_closed','closed']]){
   const e=event('charge.dispute.'+type,{charge:'charge',customer:'other',status});
   assert.equal(await receiveEvent(e,stripe,async(path,m,q,d)=>{
     assert.equal(path,'rpc/note_billing_event');assert.equal(d.customer,'owner');return d.kind;
   }),expected);
 }
});

test('manual recovery and a delayed webhook record a single renewal and one payment notice',async()=>{
 const end=Math.floor(Date.now()/1000)+86400;
 const sub={id:'sub',status:'active',customer:'test',metadata:{theyep:'a'},livemode:false,items:{data:[{price:{id:'price'},current_period_end:end}]}};
 const invoice={id:'invoice',livemode:false,customer:'test',status:'paid',amount_paid:10,status_transitions:{paid_at:end-86400},parent:{subscription_details:{subscription:'sub'}},lines:{data:[{amount:10,parent:{subscription_item_details:{subscription:'sub',proration:false}},pricing:{price_details:{price:'price'}},period:{end}}]}};
 const line=invoice.lines.data[0];
 const data=[
   {...invoice,customer:'other',id:'foreign'},
   {...invoice,id:'partial',lines:{has_more:true,data:[line]}},
   {...invoice,id:'addon',lines:{data:[{...line,pricing:{price_details:{price:'addon'}}}]}},
   {...invoice,id:'past',lines:{data:[{...line,period:{end:end-3600}}]}},
   invoice
 ];
 const stripe={subscriptions:{list:async()=>({data:[sub]}),retrieve:async()=>sub},invoices:{list:async()=>({data})}};
 const entries=new Set(),payments=new Set();
 const db=async(path,m,q,d)=>{
   if(path==='billing_test_customers')return [{restaurant_id:'a',customer_id:'test'}];
   if(path==='billing_test_history')return Array.from(entries);
   if(path==='subscription_events')return Array.from(payments);
   if(path==='rpc/record_renewal'){
     assert.equal(d.rid,'a');assert.equal(d.event_id,'stripe-test:invoice');
     if(payments.has(d.event_id))return false;
     payments.add(d.event_id);return true;
   }
   assert.equal(path,'rpc/note_billing_event');
   entries.add(d.eid);return true;
 };
 const config={prices:{pro:'price'}};
 await billingSummary(stripe,db,'a',config);
 await billingSummary(stripe,db,'a',config);
 await receiveEvent(event('invoice.paid',invoice),stripe,db,config);
 assert.deepEqual([...entries],['paid:invoice']);
 assert.equal(payments.size,1);
});

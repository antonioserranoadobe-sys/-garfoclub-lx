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
 for(const name of ['20261215220000_billing_test','20261215223000_billing_history'])await pg.exec(readFileSync('supabase/migrations/'+name+'.sql','utf8'));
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

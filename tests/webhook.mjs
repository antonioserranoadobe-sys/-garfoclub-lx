// Exercise Next's raw HTTP body and database path without any remote Stripe calls.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import Stripe from 'stripe';
import {localStack} from './local-stack.mjs';

const secret='whsec_'+randomUUID();
const stripe=new Stripe('sk_test_'+randomUUID());
await localStack(async(base,drop,pg)=>{
 await pg.exec("insert into restaurants(id,name) values ('a','Demo'),('b','Other');insert into billing_test_customers(restaurant_id,customer_id) values ('a','cus_demo')");
 const now=Math.floor(Date.now()/1000);
 const failure={type:'invoice.payment_failed',created:now,id:'evt_demo',livemode:false,data:{object:{customer:'cus_demo',livemode:false}}};
 const post=async(event,{timestamp=now,alter=false}={})=>{
   const payload=JSON.stringify(event);
   const signature=stripe.webhooks.generateTestHeaderString({payload,secret,timestamp});
   const res=await fetch(base+'/api/billing/webhook',{method:'POST',headers:{'content-type':'application/json','stripe-signature':signature},body:payload+(alter?' ':'')});
   return res.status;
 };
 const notices=async()=> (await pg.query('select restaurant_id,event_kind from billing_test_history')).rows;
 assert.equal(await post(failure,{alter:true}),400);
 assert.equal(await post(failure,{timestamp:now-600}),400);
 assert.equal(await post({...failure,livemode:true}),204);
 assert.deepEqual(await notices(),[]);
 assert.deepEqual(await Promise.all([post(failure),post(failure)]),[204,204]);
 assert.deepEqual(await notices(),[{restaurant_id:'a',event_kind:'failed'}]);
 assert.equal(await post({...failure,type:'invoice.paid',id:'evt_zero',data:{object:{id:'in_zero',customer:'cus_demo',status:'paid',amount_paid:0,livemode:false}}}),204);
 assert.equal((await notices()).length,1);
 assert.equal((await pg.query('select * from restaurants where paid_until is not null')).rows.length,0);
 console.log('OK HTTP webhook signatures, stale and altered bodies, live events, concurrent duplicates, tenant scope and zero payments');
},undefined,secret);

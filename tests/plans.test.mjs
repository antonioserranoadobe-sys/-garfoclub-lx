import test from 'node:test';
import assert from 'node:assert/strict';
import {membership,planLabels} from '../app/plans.mjs';
const created_at='2026-12-17T10:00:00Z';
for(const [plan,days] of [['pro',30],['whitelabel',30]]){
 test(plan+' switches to Free at expiry without changing paid coverage',()=>{
   const row={created_at,plan};
   const end=Date.parse(created_at)+days*86400000;
   assert.equal(membership(row,end-1).tier,plan);
   assert.equal(membership(row,end).tier,'free');
   assert.equal(membership(row,end+1).tier,'free');
   row.paid_until='2027-06-01T10:00:00.000Z';
   assert.deepEqual(membership(row,end),{tier:plan,paid:true,until:row.paid_until});
   assert.equal(membership(row,Date.parse(row.paid_until)).tier,'free');
 });
 test(plan+' merchant email in all seven languages',async t=>{
   const env={...process.env};
   t.after(()=>{process.env=env});
   Object.assign(process.env,{RESEND_API_KEY:'synthetic',EMAIL_FROM:'demo@example.test',APP_ORIGIN:'https://demo.example.test'});
   let mail;
   const {welcome}=await import('../app/api/db/welcome.mjs');
   t.mock.method(globalThis,'fetch',async(_,opts)=>{mail=JSON.parse(opts.body);return Response.json({ok:true})});
   for(const lang of ['it','en','fr','pt','de','es','pl']){
     assert.ok(await welcome({type:'welcome_merchant',plan,lang,restaurantName:'Demo',restaurantId:'demo',to:'demo@example.test',trialEndsAt:created_at}));
     assert.ok(mail.subject.includes(String(days)),mail.subject);
     assert.ok(mail.html.includes(planLabels(lang)[1]));
     assert.ok(!mail.html.includes('{days}'));
   }
 });
}

test('paid expiry never revives a trial after a plan change',()=>{
 const end=Date.parse(created_at)+15*86400000;
 const row={created_at,plan:'pro',paid_until:new Date(end).toISOString()};
 assert.equal(membership(row,end-1).paid,true);
 assert.deepEqual(membership(row,end),{tier:'free',paid:false,until:row.paid_until});
});

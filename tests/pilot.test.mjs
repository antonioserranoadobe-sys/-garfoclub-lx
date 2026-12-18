import test from 'node:test';
import assert from 'node:assert/strict';
import {businessProfile,premium,remainingDays,langs,pilotText} from '../app/pilot.mjs';
import {booking} from '../app/api/db/booking.mjs';
import {trialMessage} from '../app/api/trial/messages.mjs';
const date=Date.parse('2026-12-18T12:00:00Z'),row={created_at:new Date(date).toISOString(),plan:'pro',paid_until:null};
test('trial expires at exactly 30 days, paid coverage restores entitlement',()=>{
 assert.equal(premium(row,date+30*86400000-1),true);
 assert.equal(premium(row,date+30*86400000),false);
 assert.equal(premium({...row,plan:'whitelabel',paid_until:new Date(date+60*86400000).toISOString()},date+30*86400000),true);
 assert.equal(remainingDays(new Date(date+86400000).toISOString(),date),1);
});
test('business profile strips unknown fields including card details',()=>{
 assert.deepEqual(businessProfile({company:'Test',tax:'',address:'Address',country:'PT',card:'111'}),{company:'Test',tax:'',address:'Address',country:'PT'});
 assert.equal(businessProfile({company:'',tax:'',address:'Address',country:'PT'}),null);
});
test('expired booking cannot be created but previous booking list is available',async()=>{
 const user={role:'client',id:'11111111-1111-4111-8111-111111111111',rest:'a'};
 const read=async table=>table==='restaurants'?[{...row,created_at:'2000-01-01'}]:[];
 assert.equal((await booking({action:'booking_request',rest:'a'},user,read)).status,403);
 assert.equal((await booking({action:'booking_list',rest:'a'},user,read)).status,200);
});
test('all reminder stages and languages are populated',()=>{
 for(const lang of langs)for(const stage of [7,15,23,28,30]){
  assert.ok(pilotText(lang)[5]);
  const m=trialMessage({lang,stage,venue:'test',restaurant_name:'Test',ends_at:'2027-01-17T12:00:00Z'});
  assert.ok(m.subject&&m.text.includes('https://theyepapp.com/'));
 }
});

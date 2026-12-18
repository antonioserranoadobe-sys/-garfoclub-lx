import test from 'node:test';
import assert from 'node:assert/strict';
import {sessionChanged,accessText} from '../app/sessionGuard.mjs';

test('lock on revocation, changed role, venue, access or VIP card',()=>{
 const owner={role:'merchant',access:'owner',rest:'a'};
 const team={...owner,access:'team'};
 const vip={role:'client',rest:'a',qr:'one'};
 for(const expected of [owner,team,vip]){
   assert.equal(sessionChanged(expected,{data:{...expected}}),false);
   for(const data of [null,{...expected,rest:'b'},...[owner,team,vip].filter(x=>x!==expected)])
     assert.equal(sessionChanged(expected,{data}),true);
   for(const result of [null,{}, {data:null,error:{message:'offline'}}])
     assert.equal(sessionChanged(expected,result),false);
 }
 assert.equal(sessionChanged(vip,{data:{...vip,qr:'two'}}),true);
});
test('access messages available for seven languages',()=>{
 for(const status of [429,503,'ended']){
  const labels=['pt','it','en','es','de','fr','pl'].map(lang=>accessText(lang,status));
  assert.equal(new Set(labels).size,7);
  assert.ok(labels.every(Boolean));
 }
 assert.equal(accessText('it',401,'fallback'),'fallback');
});

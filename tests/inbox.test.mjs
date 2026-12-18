import test from 'node:test';
import assert from 'node:assert/strict';
import {inbox,inboxScope} from '../app/api/db/inbox.mjs';
const a={role:'client',id:'a-id',rest:'alpha',qr:'a-qr'};
const merchant={role:'merchant',access:'owner',rest:'alpha'};
const clientInput={role:'client',rest:'alpha',qr:'a-qr'};
test('inbox rejects anonymous, foreign venue, foreign client, wrong role and team',()=>{
 for(const [input,user] of [[clientInput,null],[{...clientInput,rest:'beta'},a],[{...clientInput,qr:'b-qr'},a],
  [{...clientInput,role:'merchant'},a],[{role:'merchant',rest:'alpha'},{...merchant,access:'team'}]])
  assert.equal(inboxScope(input,user),null);
 assert.deepEqual(inboxScope(clientInput,a),{restaurant_id:'eq.alpha',audience:'eq.client',client_id:'eq.a-id'});
 assert.deepEqual(inboxScope({role:'merchant',rest:'alpha'},merchant),{restaurant_id:'eq.alpha',audience:'eq.merchant',client_id:'is.null'});
});
test('inbox lists unread first, bounded, and never accepts browser supplied filters',async()=>{
 const calls=[];
 const read=async(table,method,q)=>{calls.push({table,method,q});return q.read_at==='is.null'?[{id:'one'}]:[{id:'two'}]};
 const r=await inbox({...clientInput,action:'inbox_list',client_id:'foreign'},a,read);
 assert.deepEqual(r.data,{unread:1,rows:[{id:'one'},{id:'two'}]});
 for(const c of calls){assert.equal(c.table,'app_notifications');assert.equal(c.q.client_id,'eq.a-id');assert.equal(c.q.restaurant_id,'eq.alpha');assert.ok(c.q.limit<=100);}
});
test('read operations scoped to verified recipient and reject invalid IDs',async()=>{
 const calls=[],read=async(...args)=>{calls.push(args);return []};
 assert.equal((await inbox({...clientInput,action:'inbox_read',id:'bad'},a,read)).status,400);
 await inbox({...clientInput,action:'inbox_read',id:'12345678-0000-0000-0000-000000000001'},a,read);
 await inbox({...clientInput,action:'inbox_read_all'},a,read);
 assert.equal(calls.length,2);
 for(const [,method,q,body] of calls){assert.equal(method,'PATCH');assert.equal(q.restaurant_id,'eq.alpha');assert.equal(q.client_id,'eq.a-id');assert.equal(q.read_at,'is.null');assert.ok(body.read_at);}
 assert.equal(calls[0][2].id,'eq.12345678-0000-0000-0000-000000000001');assert.equal(calls[1][2].id,undefined);
});

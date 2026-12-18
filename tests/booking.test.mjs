import test from 'node:test';
import assert from 'node:assert/strict';
import {booking,defaultBooking} from '../app/api/db/booking.mjs';
import {payload,languages} from '../app/api/push/messages.mjs';
const a='11111111-1111-4111-8111-111111111111';
const client={role:'client',id:a,rest:'a'},owner={role:'merchant',access:'owner',rest:'a'};
test('booking denies anonymous, team and foreign restaurant',async()=>{
 for(const user of [null,{...owner,access:'team'},{...owner,rest:'b'}])assert.equal((await booking({action:'booking_list',rest:'a',day:'2026-12-19'},user,()=>assert.fail())).status,403);
});
test('client cannot configure and cannot impersonate reservation owner',async()=>{
 assert.equal((await booking({action:'booking_save',rest:'a',settings:defaultBooking},client)).status,403);
 assert.equal((await booking({action:'booking_decide',rest:'a',id:a,decision:'confirmed'},client)).status,400);
 let call;
 await booking({action:'booking_request',rest:'a',day:'2026-12-19',minute:720,party:2,member:'other'},client,async(...args)=>{if(args[0]==='restaurants')return [{plan:'pro',created_at:new Date().toISOString(),paid_until:null}];call=args;return true});
 assert.equal(call[3].member,a);assert.equal(call[3].venue,'a');
});
test('client lists only own rows, owner lists scoped agenda',async()=>{
 let q;
 await booking({action:'booking_list',rest:'a'},client,async(t,m,query)=>{q=query;return []});
 assert.equal(q.client_id,'eq.'+a);assert.equal(q.restaurant_id,'eq.a');
 await booking({action:'booking_list',rest:'a',day:'2026-12-19'},owner,async(t,m,query)=>{q=query;return []});
 assert.equal(q.service_date,'eq.2026-12-19');assert.equal(q.restaurant_id,'eq.a');
});
test('reservation push templates exist in every language',()=>{
 for(const lang of languages)for(const kind of ['reservation_request','reservation_confirmed','reservation_rejected','reservation_cancelled'])assert.ok(payload(kind,lang,'client','a').body);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {scope,filters,hash,matches,sign,verify,publicRestaurant} from '../app/api/db/access.mjs';
import {registration,restaurantLinks,whatsapp,copy} from '../app/links.mjs';
process.env.SESSION_SECRET=randomBytes(32).toString('hex');

test('signed sessions expire and reject altered cookies',()=>{
  const token=sign({rest:'a'},60);
  assert.equal(verify(token).rest,'a');
  assert.equal(verify(token+'a'),null);
  assert.equal(verify(sign({},-1)),null);
});
test('salted credentials',async()=>{
  const secret=randomBytes(32).toString('hex');
  const digest=await hash(secret);
  assert.ok(await matches(secret,digest));
  assert.equal(await matches('other',digest),false);
  assert.notEqual(digest,await hash(secret));
});
test('merchant mutations require a target and are scoped by the signed identity',()=>{
  const m={role:'merchant',rest:'a'};
  assert.throws(()=>scope('items','PATCH',{},m));
  assert.throws(()=>scope('clients','GET',{restaurant_id:'eq.b'},m));
  assert.equal(scope('items','DELETE',filters('?id=eq.i'),m).restaurant_id,'eq.a');
  assert.throws(()=>filters('?select=*&select=*'));
});
test('guest and client data boundaries',()=>{
  const c={role:'client',rest:'a',qr:'q'};
  assert.throws(()=>scope('clients','GET',{},null));
  assert.throws(()=>scope('clients','PATCH',{id:'eq.c'},c));
  assert.throws(()=>scope('clients','GET',{qr_code:'eq.other'},c));
  assert.deepEqual(scope('orders','GET',{},c),{restaurant_id:'eq.a',client_qr:'eq.q'});
});
test('trial branding expires and paid access restores it',()=>{
  const row={plan:'whitelabel',created_at:new Date().toISOString(),color:'#123456',staff_pin:'hidden'};
  assert.equal(publicRestaurant(row).color,row.color);
  assert.equal(publicRestaurant(row).staff_pin,undefined);
  row.created_at='2001-01-01';
  assert.equal(publicRestaurant(row).white,false);
  row.paid_until='2099-01-01';
  assert.equal(publicRestaurant(row).white,true);
});
test('guest and staff QR destinations remain separate',()=>{
  for(const white of [false,true]) {
    const {tableUrl,staffUrl}=restaurantLinks('https://example.test','a','Sala & 5',white);
    const guest=new URL(tableUrl);
    assert.equal(guest.searchParams.get('tavolo'),'Sala & 5');
    assert.equal(guest.pathname,white?'/r/a':'/');
    assert.equal(guest.searchParams.has('staff'),false);
    assert.equal(new URL(staffUrl).searchParams.get('staff'),'1');
  }
});
test('WhatsApp handles international, local, invalid and Unicode values',()=>{
  assert.equal(whatsapp('00351 900 000 000','A & 🎂'),whatsapp('900000000','A & 🎂'));
  assert.equal(whatsapp('bad','A'),null);
  assert.equal(new URL(whatsapp('+351900000000','A & 🎂')).searchParams.get('text'),'A & 🎂');
});
test('all seven language packs include every new label',()=>{
  assert.equal(Object.keys(copy).length,7);
  for(const lang of Object.keys(copy)) assert.ok(Object.values(registration(lang)).every(Boolean));
  for(const labels of Object.values(copy)) assert.ok(labels.length===12 && labels.every(Boolean));
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {euro,orderTime} from '../app/format.mjs';
import {T} from '../app/lang.js';
test('prices, navigation and order times across all locales',()=>{
 for(const lang of ['it','pt','en','fr','de','es','pl']){
  assert.ok(T[lang].back && T[lang].myOrders);
  assert.match(euro('14.9',lang),lang==='en'?/14\.90/:/14,90/);
  assert.match(orderTime('2026-01-05T19:05:00',lang),/19:05/);
 }
 assert.equal(T.it.myOrders,'I miei ordini');
 assert.equal(orderTime(null,'it'),'');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {entry,entryLanguage} from '../app/entry.mjs';
import {filters,scope} from '../app/api/db/access.mjs';
const a={role:'client',rest:'alpha',qr:'card-a'};
const saved={rest:'alpha',table:'5',tableRest:'alpha'};
const open=(query,path='',session=a)=>entry(new URLSearchParams(query),path,saved,session);
test('a restaurant scan clears the previous table and foreign VIP card',()=>{
  assert.deepEqual(open('?r=beta'),{rest:'beta',explicit:'beta',table:'',qr:''});
  assert.equal(open('?r=alpha&tavolo=7','beta').qr,'');
  assert.equal(open('?r=alpha').table,'');
  assert.equal(open('').table,'');
  assert.equal(open('?tavolo=7').table,'');
  assert.equal(open('?r=alpha&tavolo=Sala+%26+5').table,'Sala & 5');
  for(const label of ['%20','%5B5%5D','5%0A6','5&t=8','5&tavolo=7','x'.repeat(49)])
    assert.equal(open('?r=alpha&tavolo='+label).table,'');
  for(const key of ['table','tavolo','t']) assert.equal(open('?'+key+'=6','beta').table,'6');
});
test('client identity comes from a signed session, never a URL or merchant session',()=>{
  assert.equal(open('?qr=other').qr,'card-a');
  assert.equal(open('?qr=card-a','',null).qr,'');
  assert.equal(open('?c=card-a','',{role:'merchant',rest:'alpha'}).qr,'');
});
test('merchant changes always include the current restaurant',()=>{
  const merchant={role:'merchant',rest:'alpha'};
  for(const table of ['clients','orders','items']){
    const q=scope(table,'PATCH',filters('?id=eq.record'),merchant);
    assert.equal(q.restaurant_id,'eq.alpha');
    assert.throws(()=>scope(table,'PATCH',filters('?id=eq.record&restaurant_id=eq.beta'),merchant));
    if(table!=='items') assert.throws(()=>scope(table,'GET',filters('?restaurant_id=eq.beta'),merchant));
  }
});

import {labelsFor,darkBrand} from '../app/labels.mjs';
test('dashboard translations and header contrast for light custom themes',()=>{
 const packs=['pt','it','en','es','de','fr','pl'].map(labelsFor);
 for(const pack of packs)assert.ok(Object.values(pack).every(Boolean));
 assert.equal(new Set(packs.map(p=>p.dashboard)).size,7);
 assert.equal(darkBrand('#234567'),'#234567');
 assert.equal(darkBrand('invalid'),'#355245');
 assert.notEqual(darkBrand('#ffffff'),'#ffffff');
});

test('VIP registration has localized confirmation and preferences in every language',async()=>{
 const {T}=await import('../app/lang.js');
 const languages=['pt','it','en','fr','de','es','pl'];
 for(const key of ['welcomeAt','haveVip','passwordConfirm','passwordMismatch','preferencePrompt','segLunch','segAperitivo','segDinner']){
   for(const lang of languages)assert.ok(T[lang][key]?.trim(),lang+' '+key);
 }
});

import {partnerPlan} from '../app/entry.mjs';
test('merchant QR selects only the requested signup plan',()=>{
  assert.equal(partnerPlan('?pro=1&plan=whitelabel'),'whitelabel');
  for(const query of ['?pro=1','?pro=1&plan=pro','?plan=whitelabel','?pro=1&plan=unknown','']){
    assert.equal(partnerPlan(query),'pro');
  }
});

import {destination} from '../app/entry.mjs';
test('old and new venue links override remembered merchant mode',()=>{
 const route=(query,path)=>destination(new URLSearchParams(query),path);
 assert.deepEqual(route('?r=a&name=Demo'),{screen:'guest',rest:'a'});
 assert.deepEqual(route('?rest=b&staff=1&name=Demo'),{screen:'staff',rest:'b'});
 assert.deepEqual(route('?pro=1&r=b&tavolo=5'),{screen:'guest',rest:'b'});
 assert.deepEqual(route('?r=b','wl-a'),{screen:'guest',rest:'wl-a'});
 assert.equal(route('?pro=1').screen,'signup');
 assert.equal(route('').screen,'resume');
});
test('link locale, saved preference, device languages and Portuguese fallback',()=>{
  const supported=Object.fromEntries(['pt','it','en','es','fr','de','pl'].map(k=>[k,true]));
  const choose=(tag,saved,languages)=>entryLanguage(new URLSearchParams({lang:tag}),saved,languages,supported);
  for (const code of Object.keys(supported)) assert.equal(choose(code,'pt',['en']),code);
  assert.equal(choose('it-IT','pt',['en']),'it');
  assert.equal(choose('__proto__','fr',['it-IT']),'fr');
  assert.equal(choose('xx',null,['xx','de-DE']),'de');
  assert.equal(choose('',null,undefined),'pt');
});

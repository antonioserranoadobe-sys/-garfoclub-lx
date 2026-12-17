import test from 'node:test';
import assert from 'node:assert/strict';
import {setupGuide} from '../app/setupGuide.mjs';

const venue={id:'a',access:'owner',white:true,until:'2027-01-01T00:00:00Z'};
const now=Date.parse('2026-12-17T00:00:00Z');
const dish={restaurant_id:'a',category:'primi'};
const ready=items=>setupGuide(venue,items,'it',now).steps[0].done;
test('guide is scoped to owner and active White Label',()=>{
 for(const access of ['team','client',undefined])assert.equal(setupGuide({...venue,access},[],'it',now),null);
 assert.equal(setupGuide(venue,[],'it',Date.parse(venue.until)).steps.length,3);
 assert.equal(setupGuide({...venue,white:false},[],'it',now).steps.length,3);
 const full={...venue,teamEnabled:true,logo:'demo',public_whatsapp:'demo'};
 assert.ok(setupGuide(full,[dish],'it',now).steps.every(s=>s.done));
});
test('menu readiness excludes foreign, paused, takeaway-only and incomplete executive items',()=>{
 assert.equal(ready([{...dish,restaurant_id:'b'},{...dish,catalogue:{paused:true,menus:['room']}},
  {...dish,category:'takeaway'},{...dish,category:'lunch_today',description:'Soup|Pasta'}]),false);
 assert.equal(ready([{...dish,category:'lunch_today',description:'Soup|Pasta|Water'}]),true);
 assert.equal(ready([dish]),true);
});
test('localized guide in seven languages',()=>{
 const titles=new Set();
 for(const lang of ['it','pt','en','fr','es','de','pl']){
   const guide=setupGuide(venue,[],lang,now);
   titles.add(guide.title);
   assert.ok(guide.qr && guide.preview && guide.steps.every(s=>s.title && s.status && !s.done));
 }
 assert.equal(titles.size,7);
});

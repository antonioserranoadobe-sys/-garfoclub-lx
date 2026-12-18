import test from 'node:test';
import assert from 'node:assert/strict';
import {installLanding} from '../app/installLanding.mjs';
const brand={id:'figo-457',name:'Figo',white:true,logo:'data:image/png;base64,abc'};
test('landing declares only scoped manifest and actual restaurant image',()=>{
 const html=installLanding(brand,'it');
 assert.match(html,/<link rel="manifest" href="\/api\/manifest\?r=figo-457&amp;v=v2-/);
 assert.doesNotMatch(html,/apple-touch-icon|rel="icon"/);
 assert.match(html,/\/api\/manifest\/icon\/figo-457\/v2-[a-z0-9]+\/512\.png/);
 assert.match(html,/location.replace\("\/r\/figo-457"\)/);
 assert.match(html,/Aggiungi a Home/);
});
test('standard logos and HTML escaping are preserved in all seven languages',()=>{
 for(const lang of ['it','pt','en','es','fr','de','pl']){
  const html=installLanding({...brand,white:false},lang);
  assert.match(html,/<title>TheYep<\/title>/);
  assert.match(html,/\/icons\/theyep-512\.png/);
  assert.match(html,new RegExp('<html lang="'+lang+'"'));
 }
 assert.doesNotMatch(installLanding({...brand,name:'<script>alert(1)</script>'}),/<title><script>/);
});

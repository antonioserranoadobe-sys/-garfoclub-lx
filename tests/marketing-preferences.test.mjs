import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../app/Marketing.js',import.meta.url),'utf8');

test('WhatsApp preferences are collapsed initially and accessible with an explicit toggle',()=>{
 assert.match(source,/\[open,setOpen\]=useState\(false\)/);
 assert.match(source,/aria-expanded=\{open\}/);
 assert.match(source,/\{open&&<>[\s\S]*wa_consent[\s\S]*wa_personalized/);
});
test('successful saved choice collapses; failures keep choices visible',()=>{
 assert.match(source,/if\(!data\)return setStatus\(4\);[\s\S]*setStatus\(3\);\s*setOpen\(false\)/);
 assert.match(source,/setTimeout\(\(\)=>setStatus\(null\),3000\)/);
 assert.match(source,/action\('wa_choice',\{rest:client.restaurant_id,id:client.id,key,value,lang\}\)/);
 assert.match(source,/checked=\{client\[key\]===true\}/);
 assert.match(source,/i===1&&!client.wa_consent/);
});
test('compact preferences label exists in all seven supported languages',()=>{
 const title=source.split('const preferenceTitle={')[1].split('};')[0];
 for(const lang of ['it','pt','en','es','fr','de','pl'])assert.match(title,new RegExp('\\b'+lang+':'));
});

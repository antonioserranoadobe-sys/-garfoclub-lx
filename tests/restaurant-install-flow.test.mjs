import test from 'node:test';
import assert from 'node:assert/strict';
import {restaurantLinks} from '../app/links.mjs';
import {readFileSync} from 'node:fs';
test('White Label general QR opens the working install page; table and staff QR stay direct',()=>{
 const origin='https://theyepapp.com';
 assert.equal(restaurantLinks(origin,'figo-457','',true).tableUrl,origin+'/r/figo-457/install');
 const table=restaurantLinks(origin,'figo-457','5',true);
 assert.equal(table.tableUrl,origin+'/r/figo-457?tavolo=5');
 assert.equal(table.staffUrl,origin+'/?r=figo-457&staff=1');
 assert.equal(restaurantLinks(origin,'figo-457','',false).tableUrl,origin+'/?r=figo-457');
});
test('existing QR menu offers installation, and initial client fetch avoids repeated reads',()=>{
 const page=readFileSync(new URL('../app/page.js',import.meta.url),'utf8');
 assert.match(page,/installHref=\{installId&&restaurant.white/);
 assert.match(page,/const loaded=await loadAll\(urlQr\|\|null,urlRest\)/);
 assert.match(page,/\[restResult,itemsResult\]=await Promise.all/);
 assert.doesNotMatch(page,/const \{ data: target, error \} = await supabase.from\('restaurants'\)/);
});

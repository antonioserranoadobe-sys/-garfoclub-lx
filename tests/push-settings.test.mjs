import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../app/PushSettings.js',import.meta.url),'utf8');

test('enabled notification settings are compact by default and expandable',()=>{
 assert.match(source,/\[expanded,setExpanded\]=useState\(false\)/);
 assert.match(source,/const compact=enabled && state==='ready'/);
 assert.match(source,/\(!compact\|\|expanded\)&&<>/);
 assert.match(source,/aria-expanded=\{expanded\}/);
 assert.match(source,/setEnabled\(true\);\s*setExpanded\(false\)/);
});
test('successful push test clears its message and closes controls automatically',()=>{
 assert.match(source,/if\(message!==9\)return/);
 assert.match(source,/setTimeout\(\(\)=>\{setMessage\(null\);setExpanded\(false\)\},12000\)/);
 assert.match(source,/clearTimeout\(timer\)/);
});
test('all seven languages explain where notifications appear and distinguish test acceptance',()=>{
 const guidance=source.split('const guidance={')[1].split('};')[0];
 for(const lang of ['it','pt','en','es','fr','de','pl'])assert.match(guidance,new RegExp('^ '+lang+':\\[','m'));
 assert.match(source,/message===9\?g\[3\]:t\[message\]/);
});

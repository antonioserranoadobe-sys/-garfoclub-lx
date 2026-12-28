import test from 'node:test';
import assert from 'node:assert/strict';
import {prefixForLanguage} from '../app/prefixes.js';
import {booking,validWeek,defaultBooking} from '../app/api/db/booking.mjs';
const owner={role:'merchant',access:'owner',rest:'a'};
const client={role:'client',id:'11111111-1111-4111-8111-111111111111',rest:'a'};
const week=Array.from({length:7},(_,i)=>i===0?null:[720,900,1140,1320]);
const read=(calls=[])=>async(...args)=>{calls.push(args);return args[0]==='restaurants'?[{plan:'pro',created_at:new Date().toISOString(),paid_until:null}]:true};
test('seven language prefix defaults',()=>assert.deepEqual(['it','pt','en','es','fr','de','pl'].map(prefixForLanguage),['39','351','44','34','33','49','48']));
test('weekly hours validate each weekday independently',()=>{
 assert.ok(validWeek(week));assert.ok(validWeek(null));
 assert.ok(!validWeek(week.slice(1)));assert.ok(!validWeek([null,[720,600,1140,1320],...week.slice(2)]));assert.ok(!validWeek([null,[721,900,1140,1320],...week.slice(2)]));
});
test('owner can save weekly opening settings',async()=>{
 const calls=[];assert.equal((await booking({action:'booking_save',rest:'a',settings:{...defaultBooking,weekly:week}},owner,read(calls))).status,200);
 assert.deepEqual(calls.at(-1)[3].settings.weekly,week);
});
test('owner manual reservation is scoped, client/team/foreign denied',async()=>{
 const req={action:'booking_manual',rest:'a',day:'2026-12-29',party:4,minute:720,guest:'Test',ids:['4'],label:'4'};
 for(const user of [client,null,{...owner,access:'team'},{...owner,rest:'b'}])assert.equal((await booking(req,user,()=>assert.fail())).status,403);
 const calls=[];assert.equal((await booking(req,owner,read(calls))).status,200);
 assert.equal(calls.at(-1)[0],'rpc/booking_manual');assert.equal(calls.at(-1)[3].venue,'a');
 assert.equal((await booking({...req,ids:[]},owner,read())).status,400);
});
test('owner can read available slots without impersonating a client',async()=>{
 const calls=[];assert.equal((await booking({action:'booking_slots',rest:'a',party:2,day:'2026-12-29'},owner,read(calls))).status,200);
 assert.equal(calls.at(-1)[3].venue,'a');
});
test('table deletion reservation check only allowed for scoped owner',async()=>{
 const req={action:'booking_table_in_use',rest:'a',ids:['4']};
 for(const user of [client,null,{...owner,access:'team'},{...owner,rest:'b'}])assert.equal((await booking(req,user,()=>assert.fail())).status,403);
 const calls=[];assert.equal((await booking(req,owner,read(calls))).status,200);
 assert.equal(calls.at(-1)[0],'rpc/booking_table_in_use');
 assert.equal((await booking({...req,ids:[]},owner,read())).status,400);
});
test('new restaurant operations UI includes all seven locales',async()=>{
 const {readFileSync}=await import('node:fs');
 for(const [file,dict] of [['TableOrder.js','labels'],['Reservations.js','agendaText'],['Catalogue.js','editorText']]){
   const src=readFileSync(new URL('../app/'+file,import.meta.url),'utf8');
   const block=src.split('const '+dict+'={')[1].split('};')[0];
   for(const lang of ['it','pt','en','es','fr','de','pl'])assert.match(block,new RegExp('^ '+lang+':\\[','m'),file+' '+lang);
 }
 const editor=readFileSync(new URL('../app/Catalogue.js',import.meta.url),'utf8');
 assert.match(editor,/aria-pressed=\{active\.includes\(k\)\}/);
 assert.match(editor,/display:active\.includes\('room'\)\?undefined:'none'/);
 assert.match(editor,/display:outside\?undefined:'none'/);
 assert.match(editor,/display:active\.includes\('executive'\)\?undefined:'none'/);
});

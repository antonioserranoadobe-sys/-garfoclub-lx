import test from 'node:test';
import assert from 'node:assert/strict';
import {destination,merchantLaunch} from '../app/entry.mjs';
const merchant={role:'merchant',rest:'figo',remember:true};
const saved={merchant:'1',deviceRole:'restaurant',rest:'figo'};
const open=(query='',path='',s={},session=null,standalone=false)=>{
 const params=new URLSearchParams(query);
 return merchantLaunch(destination(params,path),params,s,session,standalone);
};
test('resume restores verified merchant without local storage',()=>{
 assert.deepEqual(open('','',{},merchant),{screen:'merchant',rest:'figo'});
 assert.deepEqual(open('?business=1','',{},merchant),{screen:'merchant',rest:'figo'});
});
test('business mode requires login without merchant session',()=>{
 assert.deepEqual(open('?business=1','',{},null),{screen:'login',rest:''});
 assert.deepEqual(open('?business=1','',saved,{role:'client',rest:'figo'}),{screen:'login',rest:'figo'});
 assert.deepEqual(open('','',saved,null),{screen:'login',rest:'figo'});
});
test('legacy installed venue shortcut recovers same merchant',()=>{
 assert.deepEqual(open('','figo',saved,merchant,true),{screen:'merchant',rest:'figo'});
 assert.deepEqual(open('','figo',saved,null,true),{screen:'login',rest:'figo'});
 assert.equal(open('?r=figo','',{},merchant,true),null);
 assert.equal(open('','figo',saved,{role:'client',rest:'figo'},true),null);
 assert.equal(open('','other',saved,merchant,true),null);
 assert.equal(open('','figo',{},null,true),null);
});
test('deliberate public QR links and customer mode stay public',()=>{
 assert.equal(open('','figo',saved,merchant,false),null);
 for(const q of ['?table=5','?tavolo=2','?t=3','?vip=1','?qr=other','?c=other'])
  assert.equal(open(q,'figo',saved,merchant,true),null,q);
 assert.equal(open('','figo',{}, {role:'client',rest:'figo'},true),null);
});
test('staff pass only continues remembered, matching merchant session',()=>{
 assert.deepEqual(open('?r=figo&staff=1','',{},merchant),{screen:'merchant',rest:'figo'});
 assert.deepEqual(open('?r=figo&staff=1','',{}, {...merchant,remember:false}),{screen:'login',rest:'figo'});
 assert.deepEqual(open('?r=other&staff=1','',{},merchant),{screen:'login',rest:'other'});
 assert.equal(open('?pro=1','',saved,merchant,true),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {prepareDatabase} from './local-stack.mjs';
import {checkSchema} from '../scripts/release-schema.mjs';

test('preflight rejects unexpected rows and sanitizes errors',async()=>{
 for(const bad of [null,{},[{private:'example'}],Error('sensitive response')]){
  await assert.rejects(checkSchema(async()=>{
   if(bad instanceof Error)throw bad;
   return bad;
  }),{message:'Schema check failed: billing_test_customers'});
 }
});

test('upgrade existing venues and test billing links, retain previous login queries',async()=>{
 const pg=new PGlite();
 const rows=async sql=>(await pg.query(sql)).rows;
 const inspect=async(table,method,{select,limit})=>{
  assert.equal(method,'GET');
  assert.equal(limit,0);
  return rows('select '+select+' from public.'+table+' limit 0');
 };
 const login="select id,name,staff_pin,session_version from restaurants order by id";
 let before;
 try{
  await prepareDatabase(pg,async name=>{
   if(name.endsWith('_team_access.sql')){
    await pg.exec(`
      insert into restaurants(id,name) values ('a','Alpha'),('b','Beta');
      insert into billing_test_customers(restaurant_id,customer_id) values ('a','cus_fixture');
    `);
    before=await rows(login);
    await assert.rejects(rows('select team_version from restaurants limit 0'),{code:'42703'});
   }
   if(name.endsWith('_checkout_guard.sql')){
    assert.deepEqual(await rows(login),before);
    await assert.rejects(checkSchema(inspect),/billing_test_customers/);
   }
  });
  assert.equal(before.length,2);
  await pg.exec('set role service_role');
  await checkSchema(inspect);
  assert.deepEqual(await rows(login),before);
  assert.deepEqual(await rows('select restaurant_id,customer_id,checkout_until::int,checkout_fingerprint from billing_test_customers'),
   [{restaurant_id:'a',customer_id:'cus_fixture',checkout_until:0,checkout_fingerprint:null}]);
  await assert.rejects(pg.exec('update billing_test_customers set checkout_until=1'),{code:'23514'});
  await pg.exec(`
   update billing_test_customers set checkout_until=1,checkout_fingerprint=repeat('a',64);
   update restaurants set team_digest='fixture';
  `);
  const versions=()=>rows('select team_version,team_digest from restaurants order by id');
  const first=await versions();
  assert.notEqual(first[0].team_version,first[1].team_version);
  await pg.exec("update restaurants set session_version=session_version+1 where id='a'");
  const after=await versions();
  assert.equal(after[0].team_digest,null);
  assert.notEqual(after[0].team_version,first[0].team_version);
  assert.deepEqual(after[1],first[1]);
  await pg.exec('reset role');
  for(const role of ['anon','authenticated']){
   for(const table of ['restaurants','billing_test_customers']){
    const [access]=await rows(`select relrowsecurity as rls,
     has_any_column_privilege('${role}',oid,'SELECT,INSERT,UPDATE') as direct,
     has_table_privilege('${role}',oid,'DELETE,TRUNCATE') as destructive
     from pg_class where oid='public.${table}'::regclass`);
    assert.deepEqual(access,{rls:true,direct:false,destructive:false});
   }
  }
 }finally{await pg.close()}
});

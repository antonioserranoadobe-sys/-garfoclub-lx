import {test} from 'node:test';
import assert from 'node:assert/strict';
import {databaseConfig} from '../app/api/db/config.mjs';
import {testConfig} from '../app/api/billing/service.mjs';
const prod={SUPABASE_URL:'https://bberhpcwqmaurifebswe.supabase.co',
 SUPABASE_SECRET_KEY:'sb_secret_fixture',SESSION_SECRET:'x'.repeat(48),APP_ORIGIN:'https://example.test',
 VERCEL_ENV:'production',THEYEP_DB_RELEASE:'020',RESEND_API_KEY:'synthetic',EMAIL_FROM:'demo@example.test'};
test('production requires explicit activation, session, mail and matching project',()=>{
 assert.equal(databaseConfig(prod).url,prod.SUPABASE_URL);
 for(const field of Object.keys(prod))assert.throws(()=>databaseConfig({...prod,[field]:undefined}));
 for(const overrides of [{APP_ORIGIN:'http://example.test'},{SESSION_SECRET:'weak'},
   {VERCEL_ENV:'preview'},{SUPABASE_SECRET_KEY:'sb_publishable_demo'},
   {SUPABASE_URL:'https://aaaaaaaaaaaaaaaaaaaa.supabase.co'},{SUPABASE_URL:'http://127.0.0.1:8080'}])
   assert.throws(()=>databaseConfig({...prod,...overrides}));
 assert.equal(testConfig({...prod,STRIPE_TEST_KEY:'sk_test_example',STRIPE_TEST_WEBHOOK_SECRET:'whsec_demo',
    STRIPE_TEST_PRICE_PRO:'price_one',STRIPE_TEST_PRICE_WHITE:'price_two'}),null);
});
test('preview rejects project aliases and noncanonical URLs',()=>{
 for(const url of [prod.SUPABASE_URL+'/',prod.SUPABASE_URL+'.',prod.SUPABASE_URL+'/rest',prod.SUPABASE_URL+':443'])
  assert.throws(()=>databaseConfig({...prod,VERCEL_ENV:'preview',SUPABASE_URL:url}));
});
test('release preflight reads structure only and rejects missing columns',async t=>{
 const previous={...process.env};
 const status=process.exitCode;
 t.after(()=>{process.env=previous;process.exitCode=status});
 Object.assign(process.env,prod);
 let missing=false;
 const seen=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
   const target=new URL(url);
   assert.equal(target.searchParams.get('limit'),'0');
   assert.equal(options.method,'GET');
   assert.equal(options.redirect,'error');
   seen.push([target.pathname,target.searchParams.get('select')]);
   return Response.json([],{status:missing?400:200});
 });
 await import('../scripts/check-production.mjs?valid');
 assert.equal(seen.length,12);
 for(const [table,field] of [['restaurants','team_version'],['billing_test_customers','checkout_fingerprint'],['orders','closed_at'],['booking_settings','weekly'],['reservations','guest_name']]){
   assert.ok(seen.some(([path,columns])=>path==='/rest/v1/'+table && columns.split(',').includes(field)));
 }
 assert.equal(process.exitCode,status);
 missing=true;
 t.mock.method(console,'error',()=>{});
 await import('../scripts/check-production.mjs?missing');
 assert.equal(process.exitCode,1);
});

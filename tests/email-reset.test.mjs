import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {emailReset} from '../app/api/db/email-reset.mjs';
import {matches} from '../app/api/db/access.mjs';

test('merchant email recovery: delivery, venue isolation, expiry, retry limit and single use',async t=>{
 const env={...process.env};
 const pg=new PGlite();
 t.after(async()=>{process.env=env;await pg.close()});
 Object.assign(process.env,{SESSION_SECRET:'x'.repeat(48),EMAIL_FROM:'sender@example.test',RESEND_API_KEY:'synthetic'});
 await pg.exec(`
 create role service_role bypassrls; create role anon; create role authenticated;
 create table restaurants(id text primary key,owner_contact text,staff_pin text default 'before',session_version int default 0,recovery_digest text default 'backup');
 grant select,update on restaurants to service_role;
 insert into restaurants(id,owner_contact) values ('a','+351000000000 | demo@example.test'),('wl-b','+351000000000 | demo@example.test'),('c','+351000000000 | other@example.test');
 `);
 await pg.exec(readFileSync('supabase/migrations/20261216180000_merchant_email_resets.sql','utf8'));
 await pg.exec('set role service_role');
 const sent=[];
 t.mock.method(globalThis,'fetch',async(url,o)=>{
   assert.equal(url,'https://api.resend.com/emails');sent.push(JSON.parse(o.body));return Response.json({});
 });
 let allowed=true;
 const rpc=async(name,args)=>{
   if(name==='take_slot')return allowed;
   return (await pg.query('select '+name+'('+Object.keys(args).map((k,i)=>k+'=>$'+(i+1)).join(',')+') as result',Object.values(args))).rows[0].result;
 };
 const email='DEMO@example.test',password='synthetic-new-secret';
 async function start(target='',lang='it',address=email){
   let job;
   const reply=await emailReset({email:address,target,lang,action:'request_email_reset'},rpc,fn=>job=fn);
   assert.deepEqual(Object.keys(reply),['challenge']);
   if(job)await job();
   return reply.challenge;
 }
 const finish=(challenge,code,address=email)=>emailReset({action:'finish_email_reset',email:address,password,challenge,code},rpc);
 const code=()=>sent.at(-1).text.match(/a — (\d{6})/)[1];
 await start('c');await start('','it','missing@example.test');
 allowed=false;await start();allowed=true;
 assert.equal(sent.length,0);
 for(const lang of ['it','en','fr','pt','es','de','pl'])await start('a',lang);
 assert.equal(new Set(sent.map(m=>m.subject)).size,7);
 assert.deepEqual(sent[0].to,['demo@example.test']);
 const old=await start('a'),oldCode=code();
 const expired=await start('a');
 assert.equal(await finish(old,oldCode),false);
 await pg.exec("update merchant_email_resets set expires_at=now()-interval '1 minute'");
 assert.equal(await finish(expired,code()),false);
 const limited=await start('a');
 await pg.exec('update merchant_email_resets set attempts=4');
 assert.equal(await finish(limited,code()==='000000'?'000001':'000000'),false);
 assert.equal(await finish(limited,code()),false);
 const id=await start();
 assert.match(sent.at(-1).text,/wl-b — \d{6}/);
 assert.equal(await finish(id,code(),'other@example.test'),false);
 assert.equal(await finish(id,code()),true);
 assert.equal(await finish(id,code()),false);
 const rows=(await pg.query('select * from restaurants order by id')).rows;
 assert.ok(await matches(password,rows[0].staff_pin));
 assert.equal(rows[0].session_version,1);
 assert.equal(rows[0].recovery_digest,null);
 assert.ok(rows.slice(1).every(r=>r.staff_pin==='before'));
});

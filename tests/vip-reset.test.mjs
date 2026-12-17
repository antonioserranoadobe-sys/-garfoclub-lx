import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {emailReset,vipEmailKey} from '../app/api/db/email-reset.mjs';

test('VIP reset: contacts, venue, expiry, retry cap, replay and session revocation',async t=>{
 const env={...process.env},pg=new PGlite();
 t.after(async()=>{process.env=env;await pg.close()});
 Object.assign(process.env,{SESSION_SECRET:'x'.repeat(48),EMAIL_FROM:'sender@example.test',RESEND_API_KEY:'synthetic'});
 await pg.exec(`
 create role service_role bypassrls; create role anon; create role authenticated;
 create table clients(id uuid primary key default gen_random_uuid(),restaurant_id text,password text,session_version int default 0,recovery_digest text default 'backup');
 grant select,update on clients to service_role;`);
 await pg.exec(readFileSync('supabase/migrations/20261217023000_vip_email_reset.sql','utf8'));
 const email='demo@example.test',phone='+39900000001';
 await pg.query("insert into clients(restaurant_id,vip_email_key) values ('a',$1),('wl-b',$1),('legacy',null)",[vipEmailKey(email,phone)]);
 await pg.exec('set role service_role');
 const sent=[];
 t.mock.method(globalThis,'fetch',async(url,o)=>{sent.push(JSON.parse(o.body));return Response.json({})});
 const rpc=async(name,args)=>name==='take_slot'||(await pg.query('select '+name+'('+Object.keys(args).map((k,i)=>k+'=>$'+(i+1)).join(',')+') as result',Object.values(args))).rows[0].result;
 const input={role:'client',phone,email,target:'a',lang:'it'};
 async function start(extra={}){
   let job;
   const reply=await emailReset({...input,...extra,action:'request_email_reset'},rpc,fn=>job=fn);
   assert.deepEqual(Object.keys(reply),['challenge']);
   if(job)await job();
   return reply.challenge;
 }
 const finish=(challenge,code)=>emailReset({...input,action:'finish_email_reset',password:'synthetic-passphrase',challenge,code},rpc);
 const code=()=>sent.at(-1).text.match(/a — (\d{6})/)[1];
 await start({target:'legacy'});await start({email:'wrong@example.test'});await start({phone:'+39900000002'});
 assert.equal(sent.length,0);
 const old=await start();
 assert.ok(!sent.at(-1).text.includes('wl-b'));
 const first=code();
 await pg.exec("update vip_email_resets set expires_at=now()-interval '1 minute'");
 assert.equal(await finish(old,first),false);
 const limited=await start(),valid=code();
 for(let i=0;i<5;i++)assert.equal(await finish(limited,valid==='111111'?'222222':'111111'),false);
 assert.equal(await finish(limited,valid),false);
 const current=await start(),last=code();
 assert.equal(await finish(current,last),true);
 assert.equal(await finish(current,last),false);
 assert.deepEqual((await pg.query('select session_version from clients order by restaurant_id')).rows.map(r=>r.session_version),[1,0,0]);
});

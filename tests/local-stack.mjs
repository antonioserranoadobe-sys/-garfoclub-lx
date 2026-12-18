// Test fixture only. Models the subset of REST requests sent by app/api/db.
import {PGlite} from '@electric-sql/pglite';
import {readFileSync,readdirSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const random=()=>randomBytes(32).toString('hex');

export async function localStack(run,mailbox,webhookSecret){
 const pg=new PGlite();
 const key=random();
 let dropOrderReply=false;
 const server=createServer(async(req,res)=>{
  try{
   assert.equal(req.headers.apikey,key);
   const url=new URL(req.url,'http://localhost');
   const path=url.pathname.slice('/rest/v1/'.length);
   let raw='';
   for await(const part of req)raw+=part;
   const body=JSON.parse(raw||'{}');
   const args=[];
   function param(value){args.push(value);return '$'+args.length}
   function identifier(s){assert.match(s,/^[a-z_]+$/);return '"'+s+'"'}
   let sql;
   const rpc=path.startsWith('rpc/');
   if(rpc){
    const name=path.slice(4);
    assert.ok(['note_billing_event','vip_privacy','partner_candidates','request_vip_reset','finish_vip_reset','request_merchant_reset','finish_merchant_reset','recover_account','take_slot','vip_action'].includes(name));
    sql='select * from '+identifier(name)+'('+Object.keys(body).map(k=>identifier(k)+'=>'+param(body[k]))+')';
   }else{
    assert.ok(['restaurants','items','orders','clients','billing_test_customers','subscription_events'].includes(path));
    const q=url.searchParams;
    const cols=q.has('select')?q.get('select').split(',').map(identifier).join(','):'*';
    const where=[...q].filter(([k])=>!['select','order','limit'].includes(k)).map(([k,v])=>{
     assert.ok(v.startsWith('eq.'));
     return identifier(k)+'='+param(v.slice(3));
    }).join(' and ')||'true';
    if(req.method==='GET'){
     sql='select '+cols+' from '+path+' where '+where;
     if(q.has('order')){
      assert.match(q.get('order'),/^created_at\.(asc|desc)$/);
      sql+=' order by '+q.get('order').replace('.',' ');
     }
     if(q.has('limit'))sql+=' limit '+param(Number(q.get('limit')));
    }else if(req.method==='POST'){
     sql='insert into '+path+'('+Object.keys(body).map(identifier)+') values('+Object.values(body).map(param)+') returning '+cols;
    }else{
     assert.notEqual(where,'true');
     const mutation=req.method==='DELETE'?'delete from '+path:'update '+path+' set '+Object.keys(body).map(k=>identifier(k)+'='+param(body[k]));
     sql=mutation+' where '+where+' returning '+cols;
    }
   }
   const {rows}=await pg.query(sql,args);
   if(dropOrderReply && path==='orders' && req.method==='POST') {
     dropOrderReply=false;
     return res.destroy();
   }
   res.end(JSON.stringify(rpc && path!=='rpc/partner_candidates'?Object.values(rows[0])[0]:rows));
  }catch{res.writeHead(400);res.end('{}')}
 });
 let app;
 try{
  await prepareDatabase(pg);
  await pg.exec('set role service_role');
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const port=server.address().port;
  const env={PATH:process.env.PATH,NEXT_TELEMETRY_DISABLED:'1',SESSION_SECRET:random(),
   SUPABASE_URL:'http://127.0.0.1:'+port,SUPABASE_SECRET_KEY:key,RESEND_API_KEY:'',APP_ORIGIN:'http://127.0.0.1:32741'};
  if(webhookSecret)Object.assign(env,{APP_ORIGIN:'https://demo.example.test',STRIPE_TEST_KEY:'sk_test_'+random(),
   STRIPE_TEST_WEBHOOK_SECRET:webhookSecret,STRIPE_TEST_PRICE_PRO:'price_one',STRIPE_TEST_PRICE_WHITE:'price_two'});
  if(mailbox)Object.assign(env,{NODE_OPTIONS:'--import=./tests/mock-mail.mjs',TEST_MAILBOX:mailbox,RESEND_API_KEY:'synthetic',EMAIL_FROM:'sender@example.test'});
  app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','32741'],{env,stdio:['ignore','pipe','inherit']});
  let base;
  for await(const chunk of app.stdout){
    const match=String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/);
    if(match)base=match[0];
    if(String(chunk).includes('Ready in'))break;
  }
  assert.ok(base,'Next.js build required');
  await run(base,()=>{dropOrderReply=true},pg);
  assert.equal(dropOrderReply,false);
 }finally{
  app?.kill();
  server.close();
  await pg.close();
 }
}

export async function prepareDatabase(pg,beforeMigration){
  await pg.exec(`
   create role anon;create role authenticated;create role service_role bypassrls;
   create table restaurants(id text primary key,name text,owner_contact text,staff_pin text,created_at timestamptz default now());
   create table clients(id uuid primary key default gen_random_uuid(),restaurant_id text,points int,lunch_stamps int,qr_code text unique,full_name text,phone text,segments text[],birth_date date,password text,last_visit timestamptz,created_at timestamptz default now());
   create table items(id uuid primary key default gen_random_uuid(),restaurant_id text,category text,title text,description text,points_required int,price numeric,created_at timestamptz default now());
   create table orders(id uuid primary key default gen_random_uuid(),restaurant_id text,client_qr text,client_name text,item_title text,price numeric,status text,created_at timestamptz default now());
   create table messages(id uuid,restaurant_id text,client_qr text,created_at timestamptz,is_merchant boolean,content text);
   grant all on all tables in schema public to service_role;
  `);
  for(const name of readdirSync('supabase/migrations').filter(n=>n.endsWith('.sql')).sort()){
    if(beforeMigration)await beforeMigration(name);
    await pg.exec(readFileSync('supabase/migrations/'+name,'utf8'));
  }
}

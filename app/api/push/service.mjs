import {db} from '../db/store.mjs';
import {config,enabled,endpoint,subscription,send} from './transport.mjs';
import {createECDH,randomBytes} from 'node:crypto';
import {languages,payload} from './messages.mjs';
const eq=x=>'eq.'+x;
const limit=(user,ep)=>({endpoint:eq(ep),restaurant_id:eq(user.rest),role:eq(user.role),
 client_id:user.role==='client'?eq(user.id):'is.null',session_version:eq(user.version)});
// Production signing keys never leave Vault and the server runtime.
export async function serverConfig(env=process.env,read=db){
 if(!enabled(env))return null;
 if(env.VERCEL_ENV!=='production')return config(env);
 const key=createECDH('prime256v1');key.generateKeys();
 const privateKey=key.getPrivateKey();
 const candidate={publicKey:key.getPublicKey().toString('base64url'),
   privateKey:Buffer.concat([Buffer.alloc(32-privateKey.length),privateKey]).toString('base64url'),
   cronSecret:randomBytes(32).toString('base64url')};
 const saved=await read('rpc/push_vapid_config','POST',{}, {candidate});
 return config({...env,VAPID_PUBLIC_KEY:saved?.publicKey,VAPID_PRIVATE_KEY:saved?.privateKey,
   VAPID_SUBJECT:'mailto:noreply@theyepapp.com',THEYEP_PUSH_CRON_SECRET:saved?.cronSecret});
}
export async function revoke(user,ep,read=db){
 if(user && user.access!=='team' && ep)await read('push_subscriptions','DELETE',limit(user,endpoint(ep)));
}
export async function settings(input,user,{read=db,env=process.env,deliver=send}={}){
 if(!user || user.access==='team'||input.rest!==user.rest||input.role!==user.role||
 (user.role==='client'&&input.qr!==user.qr))return {status:403};
 let cfg;
 try{cfg=await serverConfig(env,read)}catch{return {status:200,data:{available:false}}}
 if(!cfg)return {status:200,data:{available:false}};
 if(input.action==='push_config')return {status:200,data:{available:true,key:cfg.publicKey}};
 const ep=endpoint(input.endpoint||input.subscription?.endpoint);
 const q=limit(user,ep);
 if(input.action==='push_subscribe'){
   if(!languages.includes(input.lang))throw new RangeError('Invalid language');
   const sub=subscription(input.subscription);
   const ok=await read('rpc/push_register','POST',{},{
     ep:sub.endpoint,pk:sub.p256dh,secret:sub.auth,venue:user.rest,
     member:user.role==='client'?user.id:null,audience:user.role,ver:user.version,language:input.lang});
   return ok?{status:200,data:{enabled:true}}:{status:403};
 }
 if(input.action==='push_disable'){
   await revoke(user,ep,read);return {status:200,data:{enabled:false}};
 }
 const [row]=await read('push_subscriptions','GET',{...q,select:'id,endpoint,p256dh,auth,lang'});
 if(input.action==='push_status'){
   if(row && languages.includes(input.lang)&&row.lang!==input.lang)
      await read('push_subscriptions','PATCH',{...q,id:eq(row.id)},{lang:input.lang});
   return {status:200,data:{enabled:Boolean(row)}};
 }
 if(input.action==='push_test'){
   if(!row)return {status:409};
   const status=await deliver(cfg,row,payload('test',row.lang,user.role,user.rest));
   if([404,410].includes(status))await read('push_subscriptions','DELETE',{...q,id:eq(row.id)});
   return status>=200&&status<300?{status:200,data:{accepted:true}}:{status:503};
 }
 return {status:400};
}

export async function dispatch(venue=null,{read=db,env=process.env,deliver=send}={}){
 const cfg=await serverConfig(env,read);
 if(!cfg)return {processed:0};
 const jobs=await read('rpc/push_claim','POST',{}, {venue});
 await Promise.all(jobs.map(async job=>{
   const q={id:eq(job.job),lease:eq(job.lease_id)};
   // A concurrent revoke may have removed the job since the claim.
   const active=await read('push_outbox','GET',{...q,select:'id'});
   if(!active.length)return;
   let status=0;
   try{status=await deliver(cfg,job,payload(job.kind,job.lang,job.role,job.restaurant_id))}catch{}
   if([404,410].includes(status)){
     await read('push_subscriptions','DELETE',{id:eq(job.subscription)});
   }else if(status>=200&&status<300){
     await read('push_outbox','DELETE',q);
   }else{
     await read('push_outbox','PATCH',q,{available_at:new Date(Date.now()+Math.min(3600,60*2**job.attempts)*1000).toISOString(),lease:null});
   }
 }));
 return {processed:jobs.length};
}

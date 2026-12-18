import {timingSafeEqual,createHash} from 'node:crypto';
import {serverConfig} from '../push/service.mjs';
import {db} from '../db/store.mjs';
import {trialMessage} from './messages.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(req){
 if(process.env.VERCEL_ENV!=='production')return new Response(null,{status:404});
 const auth=Buffer.from(req.headers.get('authorization')||'');
 if(!auth.toString().startsWith('Bearer '))return new Response(null,{status:401});
 try{
   const cfg=await serverConfig();
   const expected=Buffer.from('Bearer '+(cfg?.cronSecret||''));
   if(!cfg?.cronSecret||auth.length!==expected.length||!timingSafeEqual(auth,expected))return new Response(null,{status:401});
   const from=process.env.EMAIL_FROM||process.env.FROM_EMAIL,key=process.env.RESEND_API_KEY;
   if(!from||!key)return new Response(null,{status:503});
   const rows=await db('rpc/claim_trial_notices','POST',{},{});
   let sent=0;
   for(const row of rows){
     try{
       const hash=createHash('sha256').update(row.venue+':'+row.stage).digest('hex');
       const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
         headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'theyep-trial-'+hash},
         body:JSON.stringify({from,to:[row.recipient],...trialMessage(row)})});
       if(!response.ok)continue;
       await db('trial_notices','PATCH',{restaurant_id:'eq.'+row.venue,stage:'eq.'+row.stage,lease:'eq.'+row.lease},{sent_at:new Date().toISOString()});
       sent++;
     }catch{}
   }
   return Response.json({sent,claimed:rows.length},{headers:{'Cache-Control':'no-store'}});
 }catch{return new Response(null,{status:503})}
}

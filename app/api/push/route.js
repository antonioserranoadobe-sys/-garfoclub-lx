import {timingSafeEqual} from 'node:crypto';
import {dispatch} from './service.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=30;
// An external preview scheduler can call this endpoint. Never expose the secret.
export async function GET(req){
 const secret=process.env.THEYEP_PUSH_CRON_SECRET;
 const auth=Buffer.from(req.headers.get('authorization')||'');
 const expected=Buffer.from('Bearer '+(secret||''));
 if(!secret||secret.length<32||auth.length!==expected.length||!timingSafeEqual(auth,expected))
   return new Response(null,{status:401});
 try{return Response.json(await dispatch(),{headers:{'Cache-Control':'no-store'}})}
 catch{return new Response(null,{status:503})}
}

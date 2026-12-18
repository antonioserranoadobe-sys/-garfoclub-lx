import {timingSafeEqual} from 'node:crypto';
import {dispatch,serverConfig} from './service.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=30;
// An external preview scheduler can call this endpoint. Never expose the secret.
export async function GET(req){
 if(!req.headers.get('authorization')?.startsWith('Bearer '))return new Response(null,{status:401});
 let secret;
 try{secret=(await serverConfig())?.cronSecret}catch{return new Response(null,{status:503})}
 const auth=Buffer.from(req.headers.get('authorization')||'');
 const expected=Buffer.from('Bearer '+(secret||''));
 if(!secret||secret.length<32||auth.length!==expected.length||!timingSafeEqual(auth,expected))
   return new Response(null,{status:401});
 try{return Response.json(await dispatch(),{headers:{'Cache-Control':'no-store'}})}
 catch{return new Response(null,{status:503})}
}

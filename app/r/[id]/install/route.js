import {identity} from '../../../api/manifest/brand.mjs';
import {installLanding} from '../../../installLanding.mjs';

export const dynamic='force-dynamic';
export async function GET(req,{params}){
 const {id}=await params;
 if(!/^[a-zA-Z0-9_-]+$/.test(id))return new Response(null,{status:404});
 try{
  const brand=await identity(new URLSearchParams({r:id}));
  const lang=new URL(req.url).searchParams.get('lang')||req.headers.get('accept-language')?.slice(0,2)||'en';
  return new Response(installLanding(brand,lang),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}});
 }catch{return new Response(null,{status:404});}
}

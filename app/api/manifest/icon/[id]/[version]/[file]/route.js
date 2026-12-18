import {identity,renderLogo} from '../../../../brand.mjs';

export const dynamic='force-dynamic';
export async function GET(req,{params}){
  const {id,version,file}=await params;
  if(!/^[a-zA-Z0-9_-]+$/.test(id)||!/^v2-(?:[a-z0-9]+)$/.test(version)||! /^(180|192|512)\.png$/.test(file))
    return new Response(null,{status:404});
  try{
    const brand=await identity(new URLSearchParams({r:id}));
    // Do not leak a logo when the restaurant no longer has White Label.
    if(!brand.white||!brand.logo)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
    const png=await renderLogo(brand.logo,Number(file.slice(0,-4)));
    return new Response(png,{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff'}});
  }catch{return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});}
}

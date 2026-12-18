import {identity,renderLogo} from '../brand.mjs';
import {installIcon} from '../../../installIcons.mjs';

export async function GET(req){
  const params=new URL(req.url).searchParams;
  const size=Number(params.get('size'));
  if(![180,192,512].includes(size))return new Response(null,{status:400});
  const fallback=()=>Response.redirect(new URL(installIcon(size),req.url),307);
  if(!params.has('r'))return fallback();
  try {
    const {logo,white}=await identity(params);
    if(!white || !logo)return fallback();
    const png=await renderLogo(logo,size);
    return new Response(png,{headers:{'Content-Type':'image/png','Cache-Control':'private, max-age=300'}});
  }catch{return fallback()}
}

import {identity,renderLogo} from '../brand.mjs';
export async function GET(req){
  try {
    const params=new URL(req.url).searchParams;
    const size=Number(params.get('size'));
    if(![180,192,512].includes(size))return new Response(null,{status:400});
    const {logo}=await identity(params);
    const png=await renderLogo(logo,size).catch(()=>renderLogo(null,size));
    return new Response(png,{headers:{'Content-Type':'image/png','Cache-Control':'private, max-age=300'}});
  }catch{return new Response(null,{status:404})}
}

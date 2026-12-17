import {identity} from './brand.mjs';
export async function GET(req) {
  try {
    const brand=await identity(new URL(req.url).searchParams);
    const query=brand.logo?'&r='+encodeURIComponent(brand.id):'';
    return Response.json({
      id:brand.path,start_url:brand.path,scope:brand.id?'/r/':'/',name:brand.name,
      short_name:brand.white?Array.from(brand.name).slice(0,20).join(''):brand.name,
      display:'standalone',theme_color:brand.color||'#355245',background_color:'#f6f7f4',
      icons:[192,512].map(size=>({src:'/api/manifest/icon?size='+size+query,type:'image/png',sizes:size+'x'+size}))
    },{headers:{'Content-Type':'application/manifest+json','Cache-Control':'private, no-store'}});
  } catch {return new Response(null,{status:404})}
}

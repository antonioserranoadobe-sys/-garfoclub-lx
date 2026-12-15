import {db} from '../db/store.mjs';
import {publicRestaurant,field} from '../db/access.mjs';
export async function GET(req) {
  try {
    const id=field(new URL(req.url).searchParams.get('r'));
    const [row]=await db('restaurants','GET',{id:'eq.'+id,select:'id,name,color,logo,plan,created_at,paid_until'});
    const brand=publicRestaurant(row);
    if(!brand.white) return new Response(null,{status:404});
    const path='/r/'+encodeURIComponent(id);
    return Response.json({
      id:path,start_url:path,scope:'/',name:brand.name,short_name:brand.name.slice(0,20),
      display:'standalone',theme_color:brand.color||'#355245',background_color:'#f6f7f4',
      icons:brand.logo?[{src:brand.logo,type:brand.logo.split(';')[0].slice(5),sizes:'any'}]:[]
    },{headers:{'Content-Type':'application/manifest+json','Cache-Control':'private, no-store'}});
  } catch {return new Response(null,{status:404})}
}

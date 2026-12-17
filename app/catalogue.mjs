export const channels=['room','takeaway','delivery','executive','offer','bonus'];
export function menus(i){
 return i.catalogue?.menus??(i.category==='takeaway'?['takeaway','delivery']:['offer','bonus'].includes(i.category)?[i.category]:i.category==='lunch_today'?[]:['room']);
}
export const published=(i,m)=>!i.catalogue?.paused && menus(i).includes(m);
export const priceFor=(i,m)=>i.catalogue?.prices?.[m]??Number(i.price);
export const visibleOrder=(o,now=Date.now())=>o.status!=='Archived' && Date.parse(o.created_at)>now-86400000;
export function executive(items){
 const lunch=items.find(i=>i.category==='lunch_today');
 if(!lunch)return null;
 const choices=[0,1,2,3].map((n)=>{
  const manual=(lunch.description||'').split('|')[n]?.split(',').map(x=>x.trim()).filter(Boolean)||[];
  const linked=items.filter(i=>published(i,'executive') && i.catalogue.course===n);
  return [...new Set([...manual,...linked.map(i=>i.title)])];
 });
 return choices.slice(0,3).every(c=>c.length)?{...lunch,choices}:null;
}
export function normalize(c){
 if(!c||!Array.isArray(c.menus)||!c.menus.length||c.menus.some(m=>!channels.includes(m)))throw new RangeError();
 const prices={};
 for(const k of ['takeaway','delivery','offer']){
  const v=c.prices?.[k];
  if(v!=null){
   if(!Number.isFinite(v)||v<0||v>99999||Number(v.toFixed(2))!==v)throw new RangeError();
   prices[k]=v;
  }
 }
 if(![0,1,2,3].includes(c.course)||typeof c.allergens!=='string'||c.allergens.length>500||
    typeof c.photo!=='string'||c.photo.length>80000||c.photo&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(c.photo))throw new RangeError();
 return {menus:[...new Set(c.menus)],prices,paused:c.paused===true,course:c.course,allergens:c.allergens,photo:c.photo};
}

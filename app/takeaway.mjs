export const groups=['other','soft','beer','wine','spirits','pizza','fried','burgers','dessert'];
export const alcoholic=group=>['beer','wine','spirits'].includes(group);
export function validGroup(group){
 return groups.includes(group) || (typeof group==='string' && group.startsWith('custom:') && group.length<=67 &&
   group.slice(7).trim()!=='' && group.slice(7).trim()===group.slice(7) && !/[\x00-\x1f]/.test(group));
}
export const validClock=value=>typeof value==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export function validZone(zone){
 return zone==='UTC'||Intl.supportedValuesOf('timeZone').includes(zone);
}
export function alcoholAllowed(s,now=Date.now()){
 if(!s?.alcohol_start||!s.alcohol_end||!s.alcohol_zone)return false;
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:s.alcohol_zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
 const start=s.alcohol_start,end=s.alcohol_end;
 const clock=fmt.format(now),arrival=fmt.format(now+s.delivery_minutes*60000);
 const within=time=>start<end?time>=start&&time<end:time>=start||time<end;
 if(!within(clock)||!within(arrival))return false;
 // Prevent a long trip crossing the entire closed interval.
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:s.alcohol_zone,year:'numeric',month:'2-digit',day:'2-digit'});
 const day=t=>Date.parse(date.format(t))-(start>end&&fmt.format(t)<end?86400000:0);
 return day(now)===day(now+s.delivery_minutes*60000);
}

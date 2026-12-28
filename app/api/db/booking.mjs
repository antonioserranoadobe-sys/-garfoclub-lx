import {premium} from '../../pilot.mjs';
import {db} from './store.mjs';
export const bookingActions=['booking_config','booking_save','booking_slots','booking_list','booking_request','booking_decide','booking_manual','booking_table_in_use'];
export const defaultBooking={enabled:false,timezone:'Europe/Lisbon',days:[0,1,2,3,4,5,6],lunch_start:720,lunch_end:900,dinner_start:1140,dinner_end:1320,capacity:30,duration:90};
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const uuid=s=>typeof s==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(s);
export const validWeek=week=>week==null||(Array.isArray(week)&&week.length===7&&week.every(v=>v===null||(Array.isArray(v)&&v.length===4&&v.every((n,i)=>int(n,0,1440)&&n%30===0&&(!i||n>=v[i-1]))&&v[0]<1440)));
export async function booking(input,user,read=db) {
 const owner=user?.role==='merchant'&&user.access==='owner',client=user?.role==='client'&&uuid(user.id);
 if((!owner&&!client)||input.rest!==user.rest)return {status:403};
 const venue=user.rest, action=input.action, success=data=>({status:200,data}), bad={status:400};
 const rpc=(name,args)=>read('rpc/'+name,'POST',{}, {venue,...args});
 const scope={restaurant_id:'eq.'+venue};
 if(action==='booking_table_in_use'){
   if(!owner)return {status:403};
   const ids=input.ids;
   if(!Array.isArray(ids)||ids.length<1||ids.length>20||!ids.every(x=>typeof x==='string'&&x.length>0&&x.length<=80))return bad;
   return success(await rpc(action,{ids}));
 }
 if(action==='booking_save'&&!owner)return {status:403};
 if(action==='booking_request'&&!client || action==='booking_manual'&&!owner)return {status:403};
 if(['booking_config','booking_save','booking_slots','booking_request','booking_manual'].includes(action)){
   const [row]=await read('restaurants','GET',{id:'eq.'+venue,select:'plan,created_at,paid_until'});
   if(!premium(row)){
     if(action==='booking_config'){const [s]=await read('booking_settings','GET',scope);return success({...s||defaultBooking,enabled:false,locked:true});}
     if(action==='booking_slots')return success([]);
     return {status:403};
   }
 }
 if(action==='booking_config'){
   const [s]=await read('booking_settings','GET',scope);
   return success(s||defaultBooking);
 }
 if(action==='booking_save'){
   if(!owner)return {status:403};
   const s=input.settings;
   if(!s||!validWeek(s.weekly)||typeof s.enabled!=='boolean'||!['Europe/Lisbon','Europe/Rome','Europe/Madrid','Europe/Paris','Europe/Berlin','Europe/Warsaw','Europe/London'].includes(s.timezone)||!Array.isArray(s.days)||s.days.length>7||!s.days.every(n=>int(n,0,6))||!int(s.capacity,1,500)||![30,60,90,120,150,180].includes(s.duration))return bad;
   const times=[s.lunch_start,s.lunch_end,s.dinner_start,s.dinner_end];
   if(!times.every((n,i)=>int(n,0,1440)&&n%30===0&&(!i||n>=times[i-1]))||times[0]===1440)return bad;
   return success(await rpc(action,{settings:s}));
 }
 if(action==='booking_list'){
   if(owner&&!date(input.day))return bad;
   return success(await read('reservations','GET',{...scope,...(owner?{...(input.pending===true?{or:'(service_date.eq.'+input.day+',and(status.eq.pending,start_at.gt.'+new Date().toISOString()+'))'}:{service_date:'eq.'+input.day})}:{client_id:'eq.'+user.id}),select:owner?'*,clients(full_name)':'id,service_date,service_minute,start_at,end_at,party,status',order:owner?'service_date.asc,service_minute.asc':'service_date.desc,service_minute.desc',limit:owner?500:100}));
 }
 if(action==='booking_slots'||action==='booking_request'){
   if(action==='booking_request'&&!client)return {status:403};
   if(!date(input.day)||!int(input.party,1,20))return bad;
   const args={day:input.day,party_size:input.party};
   if(action==='booking_slots')return success(await rpc(action,args));
   if(!int(input.minute,0,1410)||input.minute%30)return bad;
   return await rpc(action,{...args,member:user.id,minute_index:input.minute})?success(true):{status:409};
 }
 if(action==='booking_manual'){
   const {day,party,minute,guest,ids,label}=input;
   if(!date(day)||!int(party,1,20)||!int(minute,0,1410)||minute%30||typeof guest!=='string'||!guest.trim()||guest.length>100||!Array.isArray(ids)||ids.length<1||ids.length>20||!ids.every(x=>typeof x==='string'&&x.length>0&&x.length<=80)||typeof label!=='string'||!label.trim()||label.length>160)return bad;
   return await rpc('booking_manual',{day,party_size:party,minute_index:minute,guest:guest.trim(),ids,label})?success(true):{status:409};
 }
 if(action==='booking_decide'){
   if(!uuid(input.id)||!['confirmed','rejected','cancelled'].includes(input.decision)||(!owner&&input.decision!=='cancelled'))return bad;
   const ids=input.ids||[],label=input.label||'';
   if(!Array.isArray(ids)||ids.length>20||!ids.every(x=>typeof x==='string'&&x.length>0&&x.length<=80)||typeof label!=='string'||label.length>160)return bad;
   return await rpc(action,{member:client?user.id:null,actor:user.role,reservation:input.id,decision:input.decision,ids,label})?success(true):{status:409};
 }
 return bad;
}


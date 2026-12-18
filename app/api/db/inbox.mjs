import {db} from './store.mjs';

export function inboxScope(input,user){
 if(!user || !['merchant','client'].includes(user.role) || user.access==='team' ||
    input.role!==user.role || input.rest!==user.rest ||
    (user.role==='client' && (!user.id || input.qr!==user.qr)))return null;
 return {restaurant_id:'eq.'+user.rest,audience:'eq.'+user.role,
   client_id:user.role==='client'?'eq.'+user.id:'is.null'};
}
export async function inbox(input,user,read=db){
 const scope=inboxScope(input,user);
 if(!scope)return {status:403};
 if(input.action==='inbox_list'){
   const base={...scope,select:'id,kind,created_at,read_at',order:'created_at.desc,id.desc',limit:100};
   const [unread,seen]=await Promise.all([
     read('app_notifications','GET',{...base,read_at:'is.null'}),
     read('app_notifications','GET',{...base,read_at:'not.is.null',limit:50})
   ]);
   return {status:200,data:{unread:unread.length,rows:[...unread,...seen].slice(0,100)}};
 }
 if(input.action==='inbox_read'){
   if(typeof input.id!=='string'||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.id))return {status:400};
   await read('app_notifications','PATCH',{...scope,id:'eq.'+input.id,read_at:'is.null',select:'id'},{read_at:new Date().toISOString()});
 } else if(input.action==='inbox_read_all'){
   await read('app_notifications','PATCH',{...scope,read_at:'is.null',select:'id'},{read_at:new Date().toISOString()});
 } else return {status:400};
 return {status:200,data:{ok:true}};
}

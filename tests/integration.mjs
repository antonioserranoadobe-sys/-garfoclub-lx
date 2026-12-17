import {spawn} from 'node:child_process';
import {once} from 'node:events';
import sharp from 'sharp';
import {localStack} from './local-stack.mjs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
await localStack(async (base,dropNextOrderReply)=>{
 let cookie='';
 async function api(input,expected=200){
  const res=await fetch(base+'/api/db',{method:'POST',headers:{'Content-Type':'application/json',origin:base,cookie},body:JSON.stringify(input)});
  if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
  const json=await res.json();
  assert.equal(res.status,expected,input.action||input.table);
  return json.data;
 }
 const insert=(table,row)=>api({table,method:'POST',body:[row]});
 const pin=randomUUID(),id='wl-demo';
 const [merchant]=await insert('restaurants',{id,plan:'whitelabel',name:'Demo',owner_email:'sample@example.test',owner_contact:'+351900000000',staff_pin:pin});
 assert.equal(merchant.id,id);
 await api({action:'logout'});
 const login=await api({action:'partner_login',contact:id,target:id,pin});
 assert.equal(login.staff_pin,undefined);
 const [item]=await insert('items',{restaurant_id:id,title:'Pasta',price:12.50,category:'primi',points_required:0});
 await api({action:'branding',logo:null,color:'#234567'});
 const contact={action:'public_whatsapp',rest:id,number:'+351 900000001'};
 await api({...contact,rest:'other'},400);
 await api({...contact,number:'invalid'},400);
 assert.equal((await api(contact)).number,'351900000001');
 assert.equal((await api({...contact,number:''})).number,null);
 const manifest=await (await fetch(base+'/api/manifest?r='+id)).json();
 assert.equal(manifest.theme_color,'#234567');
 assert.equal(manifest.start_url,'/r/wl-demo');
 assert.equal(manifest.name,'Demo');
 const root=await fetch(base+'/');
 assert.equal(root.headers.get('x-frame-options'),'DENY');
 assert.equal(root.headers.get('referrer-policy'),'no-referrer');
 assert.equal(root.headers.get('x-powered-by'),null);
 const generic=await (await fetch(base+'/api/manifest')).json();
 assert.equal(generic.start_url,'/');
 assert.equal(generic.name,'TheYep');
 assert.deepEqual(manifest.icons,generic.icons);
 assert.equal((await fetch(base+'/api/manifest?r=missing')).status,404);
 assert.equal((await fetch(base+'/api/manifest/icon?size=999')).status,400);
 async function checkIcons(icons){
   assert.deepEqual(icons.map(i=>i.sizes),['192x192','512x512']);
   for(const icon of icons){
     const result=await fetch(base+icon.src);
     assert.equal(result.headers.get('content-type'),'image/png');
     const meta=await sharp(Buffer.from(await result.arrayBuffer())).metadata();
     assert.equal(meta.width+'x'+meta.height,icon.sizes);
   }
 }
 await checkIcons(manifest.icons);
 await api({action:'branding',logo:'data:image/png;base64,ZmFrZQ==',color:'#234567'},400);
 const logo=await sharp({create:{width:52,height:34,channels:3,background:'#345678'}}).png().toBuffer();
 await api({action:'branding',logo:'data:image/png;base64,'+logo.toString('base64'),color:'#234567'});
 const branded=await (await fetch(base+'/api/manifest?r='+id)).json();
 assert.ok(branded.icons.every(i=>i.src.endsWith('&r='+id)));
 await checkIcons(branded.icons);
 await api({action:'logout'});
 const cart={restaurant_id:id,table_number:'5',lines:[{id:item.id,qty:2}],notes:'Demo',request_id:randomUUID()};
 const [receipt,retry]=await Promise.all([insert('orders',cart),insert('orders',cart)]);
 assert.equal(Number(receipt.price),25);
 assert.equal(receipt.id,retry.id);
 assert.ok(receipt.id && !('request_key' in receipt) && !('request_digest' in receipt));
 for(const changes of [{notes:'Changed'},{table_number:'6'},{request_id:'invalid'},{lines:[{id:item.id,qty:3}]}]){
   await api({table:'orders',method:'POST',body:[{...cart,...changes}]},400);
 }
 const list={table:'orders',method:'GET',query:'?restaurant_id=eq.'+id};
 await api(list,400);
 await api({action:'partner_login',contact:id,target:id,pin});
 const rows=await api(list);
 assert.equal(rows.length,1);
 assert.equal(rows[0].status,'Pending');
 assert.equal(rows[0].table_number,'5');
 assert.equal(rows[0].request_key,undefined);
 const change={table:'orders',method:'PATCH',query:'?id=eq.'+receipt.id,body:{status:'Completed'}};
 await api({...change,query:change.query+'&restaurant_id=eq.other'},400);
 for(const status of ['Completed','Archived']){
   assert.equal((await api({...change,body:{status}}))[0].status,status);
   assert.equal((await api(list))[0].status,status);
 }
 await api({table:'items',method:'PATCH',query:'?id=eq.'+item.id,body:{title:'Pasta',price:15,category:'primi',points_required:0}});
 const [take]=await insert('items',{restaurant_id:id,title:'Box',price:8,category:'takeaway',points_required:0});
 await api({action:'logout'});
 const replay=await insert('orders',cart);
 assert.equal(replay.id,receipt.id);
 assert.equal(replay.status,'Archived');
 assert.equal(Number(replay.price),25);
 const next=await insert('orders',{...cart,request_id:randomUUID()});
 assert.notEqual(next.id,receipt.id);
 assert.equal(Number(next.price),30);
 const pickup={restaurant_id:id,service:'takeaway',lines:[{id:take.id,qty:1}],request_id:randomUUID()};
 await api({table:'orders',method:'POST',body:[pickup]},400);
 const password=randomUUID(), phone='+351900000001';
 const client=await insert('clients',{restaurant_id:id,full_name:'Demo',phone,password,segments:[],email:'visitor@example.test'});
 assert.ok(client.qr_code && !client.password);
 await api({action:'logout'});
 await api({action:'client_login',rest:id,phone,password});
 await api(contact,400);
 assert.equal((await api({action:'session'})).qr,client.qr_code);
 await api({table:'orders',method:'POST',body:[cart]},400);
 const single={restaurant_id:id,lines:[{id:item.id,qty:1}],request_id:randomUUID()};
 dropNextOrderReply();
 const placed=await insert('orders',single);
 assert.equal((await insert('orders',single)).id,placed.id);
 assert.equal((await api(list)).length,1);
 await api(change,400);
 for(const invalid of [{...pickup,table_number:'3'},{...pickup,service:'standard'},{...pickup,lines:[...pickup.lines,...single.lines]}])
   await api({table:'orders',method:'POST',body:[invalid]},400);
 const collected=await insert('orders',pickup);
 assert.equal(collected.table_number,null);
 assert.equal(Number(collected.price),8);
 assert.equal((await insert('orders',pickup)).id,collected.id);
 await api({table:'orders',method:'POST',body:[{...pickup,service:'standard'}]},400);
 assert.ok(await api({action:'vip',operation:'draw'})>=5);
 const message=await insert('orders',{restaurant_id:id,status:'CHAT_CLIENT',item_title:'demo'});
 assert.equal(message.status,'CHAT_CLIENT');
 async function testReset(role,oldPassword,login){
   const oldCookie=cookie;
   const {code}=await api({action:'issue_code',role,password:oldPassword});
   assert.match(code,/^[a-f0-9-]{47}$/);
   const fresh=randomUUID();
   const request={action:'recover',role,code,password:fresh};
   await api({action:'logout'});
   await api({...request,role:role==='client'?'merchant':'client'},401);
   await api(request);
   cookie=oldCookie;
   assert.equal(await api({action:'session'}),null);
   await api(request,401);
   await api(login(oldPassword),401);
   await api(login(fresh));
   assert.equal((await api({action:'session'})).role,role);
   await api({action:'logout'});
 }
 await testReset('client',password,p=>({action:'client_login',rest:id,phone,password:p}));
 await api({action:'partner_login',contact:id,target:id,pin});
 await testReset('merchant',pin,p=>({action:'partner_login',contact:id,target:id,pin:p}));
 await insert('restaurants',{id:'demo-pro',plan:'pro',name:'Bistro',owner_email:'pro@example.test',owner_contact:'+351900000002',staff_pin:randomUUID()});
 const pro=await (await fetch(base+'/api/manifest?r=demo-pro')).json();
 assert.equal(pro.name,'TheYep · Bistro');
 assert.equal(pro.start_url,'/r/demo-pro');
 assert.deepEqual(pro.icons,generic.icons);
 await api({action:'branding',logo:null,color:'#234567'},400);
 assert.deepEqual(await api({table:'orders',method:'GET',query:'?select=*'}),[]);
 assert.deepEqual(await api(change),[]);
 if(process.env.TEST_MOBILE==='1'){
   const child=spawn('python3',['tests/mobile.py',base],{stdio:'inherit'});
   assert.equal((await once(child,'exit'))[0],0);
 }
 console.log('OK: account recovery, replay rejection, session revocation, icons, Pro, White Label, tenant isolation, merchant, menu, branding, concurrent retries, merchant completion, archive, price change, lost database reply, client order, session, draw, chat');
});

import {localStack} from './local-stack.mjs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
await localStack(async base=>{
 let cookie='';
 async function api(input){
  const res=await fetch(base+'/api/db',{method:'POST',headers:{'Content-Type':'application/json',origin:base,cookie},body:JSON.stringify(input)});
  if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
  const json=await res.json();
  assert.equal(res.status,200,input.action||input.table);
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
 const manifest=await (await fetch(base+'/api/manifest?r='+id)).json();
 assert.equal(manifest.theme_color,'#234567');
 await api({action:'logout'});
 const receipt=await insert('orders',{restaurant_id:id,table_number:'5',lines:[{id:item.id,qty:2}]});
 assert.equal(Number(receipt.price),25);
 const password=randomUUID(), phone='+351900000001';
 const client=await insert('clients',{restaurant_id:id,full_name:'Demo',phone,password,segments:[],email:'visitor@example.test'});
 assert.ok(client.qr_code && !client.password);
 await api({action:'logout'});
 await api({action:'client_login',rest:id,phone,password});
 assert.equal((await api({action:'session'})).qr,client.qr_code);
 assert.ok(await api({action:'vip',operation:'draw'})>=5);
 const message=await insert('orders',{restaurant_id:id,status:'CHAT_CLIENT',item_title:'demo'});
 assert.equal(message.status,'CHAT_CLIENT');
 console.log('OK: merchant, menu, branding, guest order, client, session, draw, chat');
});

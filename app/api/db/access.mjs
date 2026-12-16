import {createHmac, randomBytes, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';

export function check(value) {
  if (!value) throw new RangeError('Request rejected');
}
export function field(value, max=128) {
  check(typeof value === 'string' && value.trim() && value.length <= max && !value.includes('\0'));
  return value.trim();
}
const derive = promisify(scrypt);
export async function hash(value, salt=randomBytes(16).toString('hex')) {
  const key = await derive(value,salt,64,{N:32768,r:8,p:3,maxmem:67108864});
  return 'scrypt$'+salt+'$'+key.toString('hex');
}
function equal(a,b) {
  const x=Buffer.from(a), y=Buffer.from(b);
  return x.length===y.length && timingSafeEqual(x,y);
}
export async function matches(value, stored) {
  if (!stored || !value.trim()) return false;
  return stored.startsWith('scrypt$')
    ? equal(await hash(value,stored.split('$')[1]),stored)
    : equal(value, stored);
}
export function mac(data) {
  const key=process.env.SESSION_SECRET;
  check(key?.length>=32);
  return createHmac('sha256',key).update(data).digest('base64url');
}
export function sign(identity,ttl) {
  const payload=Buffer.from(JSON.stringify({...identity,exp:Date.now()+ttl*1000})).toString('base64url');
  return payload+'.'+mac(payload);
}
export function verify(token='') {
  const [data,sig,...extra]=token.split('.');
  if (!data || !sig || extra.length || !equal(mac(data),sig)) return null;
  const session=JSON.parse(Buffer.from(data,'base64url'));
  return session.exp>Date.now()?session:null;
}
export function filters(query='') {
  const out=Object.create(null);
  for (const [k,v] of new URLSearchParams(query)) {
    check(!(k in out));
    if(k==='select') check(v==='*');
    else if(k==='order') check(/^created_at\.(asc|desc)$/.test(v));
    else {
      check(['id','restaurant_id','category','qr_code','client_qr'].includes(k) && v.startsWith('eq.'));
      field(v.slice(3));
    }
    out[k]=v;
  }
  delete out.select;
  return out;
}
export function scope(table,method,q,user) {
  check(['GET','PATCH','DELETE'].includes(method));
  if(method==='GET' && table==='restaurants') {
    check(q.id);
    return {id:q.id};
  }
  if(method==='GET' && table==='items') {
    check(q.restaurant_id);
    return q;
  }
  check(user && ['orders','clients','items'].includes(table));
  check(!q.restaurant_id || q.restaurant_id==='eq.'+user.rest);
  q.restaurant_id='eq.'+user.rest;
  if(user.role==='client') {
    check(method==='GET' && table!=='items');
    const column=table==='clients'?'qr_code':'client_qr';
    check(!q[column] || q[column]==='eq.'+user.qr);
    q[column]='eq.'+user.qr;
  } else {
    check(user.role==='merchant');
    if(method==='DELETE') check(table==='items' && (q.id || q.category==='eq.lunch_today'));
    if(method==='PATCH') check(q.id);
  }
  return q;
}
export function publicRestaurant(row) {
  const paid=Date.parse(row.paid_until)>Date.now();
  const trial=Date.parse(row.created_at)+14*86400000;
  const active=paid || trial>Date.now();
  const white=active && row.plan==='whitelabel';
  return {id:row.id,name:row.name,white,
    ...(row.public_whatsapp?{public_whatsapp:row.public_whatsapp}:{}),
    logo:white && /^data:image\/(png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(row.logo)?row.logo:null,
    color:white && /^#[0-9a-f]{6}$/i.test(row.color)?row.color:null};
}

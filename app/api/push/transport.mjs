import {createECDH,createPrivateKey,createCipheriv,hkdfSync,randomBytes,sign,timingSafeEqual} from 'node:crypto';
const b64=b=>Buffer.from(b).toString('base64url');
function bytes(value,size){
 if(typeof value!=='string'||!/^[A-Za-z0-9_-]+$/.test(value))throw new RangeError('Invalid key');
 const b=Buffer.from(value,'base64url');
 if(b.length!==size||b64(b)!==value)throw new RangeError('Invalid key');
 return b;
}
export function endpoint(value){
 if(typeof value!=='string'||value.length>2048)throw new RangeError('Invalid endpoint');
 const u=new URL(value);
 const host=u.hostname;
 if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||
   !(host==='fcm.googleapis.com'||host==='updates.push.services.mozilla.com'||
     host==='web.push.apple.com'||host.endsWith('.push.apple.com')||
     host==='notify.windows.com'||host.endsWith('.notify.windows.com')))
   throw new RangeError('Invalid endpoint');
 return u.href;
}
export function subscription(value){
 const ep=endpoint(value?.endpoint);
 const p=bytes(value?.keys?.p256dh,65), a=bytes(value?.keys?.auth,16);
 const ec=createECDH('prime256v1');ec.generateKeys();
 try{ec.computeSecret(p)}catch{throw new RangeError('Invalid key')}
 return {endpoint:ep,p256dh:b64(p),auth:b64(a)};
}
export function enabled(env=process.env){return env.THEYEP_WEB_PUSH==='1' && (env.VERCEL_ENV!=='production'||env.THEYEP_PUSH_RELEASE==='053')}
export function config(env=process.env){
 if(!enabled(env))return null;
 try{
   const pub=bytes(env.VAPID_PUBLIC_KEY,65),priv=bytes(env.VAPID_PRIVATE_KEY,32);
   const ec=createECDH('prime256v1');ec.setPrivateKey(priv);
   if(!timingSafeEqual(pub,ec.getPublicKey()))return null;
   const subject=env.VAPID_SUBJECT;
   if(!/^mailto:[^\s@]+@[^\s@]+$/.test(subject||''))return null;
   const key=createPrivateKey({format:'jwk',key:{kty:'EC',crv:'P-256',x:b64(pub.subarray(1,33)),y:b64(pub.subarray(33)),d:b64(priv)}});
   return {publicKey:b64(pub),key,subject,cronSecret:env.THEYEP_PUSH_CRON_SECRET};
 }catch{return null}
}
const hk=(ikm,salt,info,n)=>Buffer.from(hkdfSync('sha256',ikm,salt,info,n));
export function encrypt(sub,payload){
 const peer=bytes(sub.p256dh,65),auth=bytes(sub.auth,16);
 const ec=createECDH('prime256v1');const pub=ec.generateKeys(),salt=randomBytes(16);
 const shared=ec.computeSecret(peer);
 const ikm=hk(shared,auth,Buffer.concat([Buffer.from('WebPush: info\0'),peer,pub]),32);
 const key=hk(ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16);
 const nonce=hk(ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12);
 const plain=Buffer.concat([Buffer.from(JSON.stringify(payload)),Buffer.from([2])]);
 if(plain.length>3993)throw new RangeError('Payload too large');
 const cipher=createCipheriv('aes-128-gcm',key,nonce);
 const rs=Buffer.alloc(4);rs.writeUInt32BE(4096);
 return Buffer.concat([salt,rs,Buffer.from([pub.length]),pub,cipher.update(plain),cipher.final(),cipher.getAuthTag()]);
}
export function authorization(cfg,ep,now=Date.now()){
 const aud=new URL(endpoint(ep)).origin;
 const jwt=b64(JSON.stringify({typ:'JWT',alg:'ES256'}))+'.'+b64(JSON.stringify({aud,exp:Math.floor(now/1000)+3600,sub:cfg.subject}));
 return 'vapid t='+jwt+'.'+b64(sign('sha256',Buffer.from(jwt),{key:cfg.key,dsaEncoding:'ieee-p1363'}))+', k='+cfg.publicKey;
}
export async function send(cfg,sub,payload,request=fetch){
 const ep=endpoint(sub.endpoint);
 const response=await request(ep,{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
 headers:{Authorization:authorization(cfg,ep),'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'3600',Urgency:'normal'},
 body:encrypt(sub,payload)});
 return response.status;
}

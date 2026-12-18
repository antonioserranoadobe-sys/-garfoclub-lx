import test from 'node:test';
import assert from 'node:assert/strict';
import {createECDH,createDecipheriv,hkdfSync,randomBytes,createPublicKey,verify} from 'node:crypto';
import {config,endpoint,subscription,encrypt,authorization,send} from '../app/api/push/transport.mjs';
import {payload,languages} from '../app/api/push/messages.mjs';
import {settings,dispatch} from '../app/api/push/service.mjs';
const ec=createECDH('prime256v1');ec.generateKeys();
const b64=b=>Buffer.from(b).toString('base64url');
const env={THEYEP_WEB_PUSH:'1',VAPID_PRIVATE_KEY:b64(ec.getPrivateKey()),VAPID_PUBLIC_KEY:b64(ec.getPublicKey()),VAPID_SUBJECT:'mailto:ops@example.org'};
const browser=createECDH('prime256v1');browser.generateKeys();
const auth=randomBytes(16),ep='https://fcm.googleapis.com/fcm/send/synthetic';
const raw={endpoint:ep,keys:{p256dh:b64(browser.getPublicKey()),auth:b64(auth)}};
const sub=subscription(raw);
const cfg=config(env);
test('preview configuration fail closed',()=>{
 assert.ok(cfg);
 assert.equal(config({...env,VERCEL_ENV:'production'}),null);
 assert.equal(config({...env,VAPID_PUBLIC_KEY:b64(browser.getPublicKey())}),null);
 assert.equal(config({}),null);
});
test('endpoint allowlist and cryptographic subscription validation',()=>{
 for(const bad of ['http://fcm.googleapis.com','https://fcm.googleapis.com.evil.test','https://localhost','https://127.0.0.1','https://web.push.apple.com@evil.test','https://fcm.googleapis.com:444/','https://evilpush.apple.com/'])assert.throws(()=>endpoint(bad));
 assert.equal(endpoint('https://web.push.apple.com/example'),'https://web.push.apple.com/example');
 assert.throws(()=>subscription({...raw,keys:{...raw.keys,auth:'bad'}}));
});
test('RFC8291 ciphertext independently decrypts using client key',()=>{
 const data={title:'TheYep',body:'Prova'};
 const msg=encrypt(sub,data),salt=msg.subarray(0,16),len=msg[20],pub=msg.subarray(21,21+len),cipher=msg.subarray(21+len);
 const derive=(v,s,i,n)=>Buffer.from(hkdfSync('sha256',v,s,i,n));
 const ikm=derive(browser.computeSecret(pub),auth,Buffer.concat([Buffer.from('WebPush: info\0'),browser.getPublicKey(),pub]),32);
 const key=derive(ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16);
 const nonce=derive(ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12);
 const d=createDecipheriv('aes-128-gcm',key,nonce);d.setAuthTag(cipher.subarray(-16));
 const plain=Buffer.concat([d.update(cipher.subarray(0,-16)),d.final()]);
 assert.equal(plain.at(-1),2);assert.deepEqual(JSON.parse(plain.subarray(0,-1)),data);
});
test('VAPID signs target origin, expiry and subject',()=>{
 const token=authorization(cfg,ep,0).split('t=')[1].split(',')[0];
 const [h,p,s]=token.split('.');
 assert.deepEqual(JSON.parse(Buffer.from(p,'base64url')),{aud:'https://fcm.googleapis.com',exp:3600,sub:env.VAPID_SUBJECT});
 assert.ok(verify('sha256',Buffer.from(h+'.'+p),{key:createPublicKey(cfg.key),dsaEncoding:'ieee-p1363'},Buffer.from(s,'base64url')));
});
test('transport never follows redirects and sends encrypted bytes',async()=>{
 const status=await send(cfg,sub,payload('message','it'),async(url,options)=>{
   assert.equal(url,ep);assert.equal(options.redirect,'error');assert.equal(options.headers['Content-Encoding'],'aes128gcm');
   assert.ok(Buffer.isBuffer(options.body));return {status:201}
 });assert.equal(status,201)
});
test('all seven languages, no private text and safe route',()=>{
 assert.equal(languages.length,7);
 for(const l of languages)for(const kind of ['message','order','completed','test']){
   const p=payload(kind,l,'client','a/b');assert.equal(p.title,'TheYep');assert.equal(p.path,'/r/a%2Fb');assert.ok(p.body);
 }
});
const user={role:'client',id:'001',rest:'alpha',qr:'qr',version:2};
const input={action:'push_subscribe',role:'client',rest:'alpha',qr:'qr',lang:'it',subscription:raw};
test('reject cross-tenant, cross-account and anonymous subscription',async()=>{
 const read=()=>{throw Error('must not access DB')};
 for(const patch of [{rest:'beta'},{qr:'someone'},{role:'merchant'}])assert.equal((await settings({...input,...patch},user,{env,read})).status,403);
 assert.equal((await settings(input,null,{env,read})).status,403);
});
test('server binds subscription to authenticated identity',async()=>{
 const res=await settings({...input,client_id:'other',version:99},user,{env,read:async(path,method,q,body)=>{
   assert.equal(path,'rpc/push_register');assert.equal(body.venue,'alpha');assert.equal(body.member,'001');assert.equal(body.ver,2);return true
 }});
 assert.equal(res.data.enabled,true);
});
test('revoke is restricted to current user and endpoint',async()=>{
 const res=await settings({...input,action:'push_disable',endpoint:ep},user,{env,read:async(path,method,q)=>{
   assert.equal(path,'push_subscriptions');assert.equal(method,'DELETE');assert.equal(q.restaurant_id,'eq.alpha');assert.equal(q.client_id,'eq.001');return []
 }});
 assert.equal(res.data.enabled,false);
});
test('dispatch deletes successful/expired deliveries and reschedules transient failure',async()=>{
 const jobs=[201,410,503].map((status,i)=>({...sub,job:String(i),lease_id:'lease',subscription:'sub'+i,kind:'message',lang:'it',attempts:1,status}));
 const writes=[];
 await dispatch('alpha',{env,read:async(p,m,q,b)=>{
   if(p==='rpc/push_claim'){assert.equal(b.venue,'alpha');return jobs}
   if(m==='GET')return [{id:q.id}];
   writes.push([p,m,q,b]);return []
 },deliver:async(c,j)=>j.status});
 assert.ok(writes.some(([p,m,q])=>p==='push_outbox'&&m==='DELETE'&&q.id==='eq.0'));
 assert.ok(writes.some(([p,m,q])=>p==='push_subscriptions'&&m==='DELETE'&&q.id==='eq.sub1'));
 assert.ok(writes.some(([p,m,q])=>p==='push_outbox'&&m==='PATCH'&&q.id==='eq.2'));
});
test('revocation after claim cancels sending',async()=>{
 await dispatch('alpha',{env,read:async(p)=>p==='rpc/push_claim'?[{...sub,job:'1',lease_id:'2'}]:[],
 deliver:()=>{throw Error('unexpected delivery')}});
});
test('production requires explicit release flag and server stores candidate in Vault',async()=>{
 const {serverConfig}=await import('../app/api/push/service.mjs');
 const prod={THEYEP_WEB_PUSH:'1',VERCEL_ENV:'production',THEYEP_PUSH_RELEASE:'053'};
 let calls=0;
 const read=async(path,method,q,body)=>{
  calls++; assert.equal(path,'rpc/push_vapid_config');assert.equal(method,'POST');
  assert.match(body.candidate.privateKey,/^[A-Za-z0-9_-]{43}$/);
  assert.match(body.candidate.cronSecret,/^[A-Za-z0-9_-]{43}$/);
  return {publicKey:env.VAPID_PUBLIC_KEY,privateKey:env.VAPID_PRIVATE_KEY,cronSecret:b64(randomBytes(32))};
 };
 assert.equal(await serverConfig({...prod,THEYEP_PUSH_RELEASE:'wrong'},read),null);
 assert.equal(calls,0);
 const result=await serverConfig(prod,read);
 assert.equal(result.publicKey,env.VAPID_PUBLIC_KEY);
 assert.equal(calls,1);
});

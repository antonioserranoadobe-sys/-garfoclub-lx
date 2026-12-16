import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {localStack} from './local-stack.mjs';
import {mkdtempSync,rmSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
const dir=mkdtempSync(tmpdir()+'/theyep-mail-');
try{
 await localStack(async base=>{
  if(process.env.TEST_MOBILE!=='1'){
   async function api(input,status=200){
    const res=await fetch(base+'/api/db',{method:'POST',headers:{'Content-Type':'application/json',origin:base},body:JSON.stringify(input)});
    assert.equal(res.status,status,input.action);
    return (await res.json()).data;
   }
   const email='test@example.test',target='demo-mail',password=randomUUID();
   await api({table:'restaurants',method:'POST',body:[{id:target,name:'Demo',owner_email:email,owner_contact:'+351900000004',staff_pin:randomUUID()}]});
   const {challenge}=await api({action:'request_email_reset',email,target,lang:'it'});
   for(let i=0;i<50&&!existsSync(dir+'/code');i++)await delay(100);
   const code=readFileSync(dir+'/code','utf8');
   const reset={action:'finish_email_reset',email,challenge,code,password};
   await api(reset);
   await api(reset,401);
   assert.equal((await api({action:'partner_login',contact:target,target,pin:password})).id,target);
   console.log('OK HTTP email recovery, replay rejection and login');
   return;
  }
  const child=spawn('python3',['tests/email-mobile.py',base,dir+'/code'],{stdio:'inherit'});
  assert.equal((await once(child,'exit'))[0],0);
 },dir+'/code');
}finally{rmSync(dir,{recursive:true,force:true})}

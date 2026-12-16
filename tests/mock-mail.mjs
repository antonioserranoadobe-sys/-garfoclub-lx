import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
assert.equal(process.env.RESEND_API_KEY,'synthetic');
assert.equal(new URL(process.env.SUPABASE_URL).hostname,'127.0.0.1');
const original=globalThis.fetch;
globalThis.fetch=async (url,options)=>{
 if(String(url)!=='https://api.resend.com/emails')return original(url,options);
 const mail=JSON.parse(options.body);
 if(mail.text?.includes('demo-mail — ')){
   assert.equal(mail.to[0],'test@example.test');
   writeFileSync(process.env.TEST_MAILBOX,mail.text.match(/demo-mail — ([0-9]{6})/)[1],{mode:0o600});
 }
 return Response.json({id:'synthetic'});
};

import test from 'node:test';
import assert from 'node:assert/strict';
import {legalLinks} from '../app/legal.mjs';
test('registration links are localized and HTTPS only',()=>{
  const texts=new Set();
  for(const lang of ['pt','it','en','fr','de','es','pl']){
    const links=legalLinks(lang,'https://example.test/privacy','https://example.test/terms');
    assert.equal(links.length,2);
    texts.add(links[0].label);
  }
  assert.equal(texts.size,7);
  assert.deepEqual(legalLinks('it','javascript:void(0)','http://example.test'),[]);
  assert.deepEqual(legalLinks('en',undefined,'https://user@example.test'),[]);
});
test('transactional emails open the correct venue without exposing VIP codes',async t=>{
  const backup={...process.env};
  t.after(()=>{process.env=backup});
  Object.assign(process.env,{RESEND_API_KEY:'synthetic',EMAIL_FROM:'demo@example.test',APP_ORIGIN:'https://demo.example.test'});
  let message;
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    message=JSON.parse(options.body);
    return Response.json({ok:true});
  });
  const {welcome}=await import('../app/api/db/welcome.mjs');
  const fields={lang:'it',to:'visitor@example.test',restaurantId:'wl-test',restaurantName:'<Demo>',plan:'whitelabel'};
  assert.ok(await welcome({...fields,type:'welcome_client',qr_code:'private-marker'}));
  assert.ok(message.html.includes('https://demo.example.test/r/wl-test'));
  assert.ok(!message.html.includes('private-marker') && !message.html.includes('<Demo>'));
  assert.ok(await welcome({...fields,type:'welcome_merchant',trialEndsAt:new Date().toISOString()}));
  assert.match(message.subject,/White Label/);
  assert.match(message.html,/staff=1&r=wl-test/);
});

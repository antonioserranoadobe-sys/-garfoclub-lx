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
  for(const lang of ['it','pt','en','fr','de','es','pl']){
    assert.ok(await welcome({...fields,lang,type:'welcome_client',name:'<Test>'}));
    assert.ok(message.html.includes('/r/wl-test?vip=1&amp;lang='+lang));
    assert.ok(message.html.includes('&lt;Test&gt;') && !message.html.includes('undefined'));
  }
  assert.ok(await welcome({...fields,type:'welcome_merchant',trialEndsAt:new Date().toISOString()}));
  assert.match(message.subject,/White Label/);
  assert.match(message.html,/staff=1&r=wl-test/);
});

test('production uses the brand domain, retains QR paths and leaves previews independent',async t=>{
  const backup={...process.env};
  t.after(()=>{process.env=backup});
  process.env.VERCEL_ENV='production';
  const {default:config}=await import('../next.config.mjs?prod');
  const redirects=await config.redirects();
  assert.equal(redirects.length,2);
  for(const [i,host] of ['garfoclub-lx-njt1.vercel.app','www.theyepapp.com'].entries()){
    const rule=redirects[i];
    const matcher=new RegExp('^'+rule.has[0].value+'$');
    assert.ok(matcher.test(host));
    assert.ok(!matcher.test('theyepapp.com'));
    assert.equal(rule.destination,'https://theyepapp.com/:path*');
  }
  Object.assign(process.env,config.env,{APP_ORIGIN:'https://old.example.test',RESEND_API_KEY:'synthetic',EMAIL_FROM:'demo@example.test'});
  let html;
  t.mock.method(globalThis,'fetch',async (_,options)=>{
    html=JSON.parse(options.body).html;
    return Response.json({ok:true});
  });
  const {welcome}=await import('../app/api/db/welcome.mjs?prod');
  for(const type of ['welcome_client','welcome_merchant']){
    assert.ok(await welcome({type,lang:'it',to:'visitor@example.test',restaurantId:'demo',restaurantName:'Demo',trialEndsAt:new Date().toISOString()}));
    assert.ok(html.includes('https://theyepapp.com/') && !html.includes('old.example.test'));
  }
  process.env.VERCEL_ENV='preview';
  assert.deepEqual(await (await import('../next.config.mjs?preview')).default.redirects(),[]);
});

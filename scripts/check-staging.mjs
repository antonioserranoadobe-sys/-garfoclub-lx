// Read-only preflight. Never print provider responses, credentials or tenant data.
import {provider,testConfig,checkPortal,checkoutOptions} from '../app/api/billing/service.mjs';
import {legalLinks} from '../app/legal.mjs';
const env=process.env;
async function check(label,task){
  let ok=false;
  try {ok=Boolean(await task())} catch {}
  console.log(ok?'OK':'BLOCKED',label);
  if(!ok)process.exitCode=1;
}
await check('HTTPS application origin',()=>env.APP_ORIGIN?.startsWith('https://') && new URL(env.APP_ORIGIN).origin===env.APP_ORIGIN);
await check('Session key configured',()=>env.SESSION_SECRET?.length>=32);
await check('Transactional email configuration',()=>env.RESEND_API_KEY && (env.EMAIL_FROM||env.FROM_EMAIL));
await check('Privacy and terms URLs',()=>new Set(legalLinks('it',env.NEXT_PUBLIC_PRIVACY_URL,env.NEXT_PUBLIC_TERMS_URL).map(l=>l.url)).size===2);
const staging=/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(env.SUPABASE_URL||'') &&
 env.SUPABASE_URL!=='https://bberhpcwqmaurifebswe.supabase.co';
await check('Separate Supabase staging schema',async()=>{
  const key=env.SUPABASE_SECRET_KEY||env.SUPABASE_SERVICE_ROLE_KEY;
  if(!staging || !key)return false;
  const headers={apikey:key};
  if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key;
  for(const [table,cols] of Object.entries({
    restaurants:'id,team_digest,team_version,plan,paid_until,color,logo',orders:'id,table_number,request_key,request_digest',
    clients:'id,last_draw',items:'id,price',billing_test_customers:'customer_id,checkout_until,checkout_fingerprint',
    billing_test_history:'event_kind',subscription_events:'event_key'
  })){
    const result=await fetch(env.SUPABASE_URL+'/rest/v1/'+table+'?select='+cols+'&limit=0',{
      headers,redirect:'error',signal:AbortSignal.timeout(6000)
    });
    if(!result.ok || (await result.json()).length!==0)return false;
  }
  return true;
});
await check('Stripe sandbox recurring prices and webhook',async()=>{
  const config=staging && testConfig();
  if(!config)return false;
  const stripe=provider(config);
  if(!await checkPortal(stripe,config))return false;
  const events=['invoice.paid','invoice.payment_failed','customer.subscription.updated','customer.subscription.deleted',
    'charge.refunded','charge.dispute.created','charge.dispute.closed'];
  for await(const hook of stripe.webhookEndpoints.list({limit:100})){
    if(hook.livemode===false && hook.status==='enabled' && hook.url===config.origin+'/api/billing/webhook' &&
      (hook.enabled_events.includes('*') || events.every(e=>hook.enabled_events.includes(e))))return true;
  }
  return false;
});

await check('Stripe test card, Revolut Pay and approved PayPal recurring configuration',async()=>{
  const config=staging && testConfig();
  if(!config?.portal)return false;
  const {methods}=await checkoutOptions(provider(config),config);
  return ['card','revolut_pay','paypal'].every(method=>methods.includes(method));
});

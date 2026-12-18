import {firstCharge} from '../../checkoutTerms.mjs';
import Stripe from 'stripe';
import {createHash} from 'node:crypto';

export function testConfig(env=process.env){
 const {STRIPE_TEST_KEY:key,STRIPE_TEST_WEBHOOK_SECRET:secret,APP_ORIGIN:origin,
 STRIPE_TEST_PRICE_PRO:pro,STRIPE_TEST_PRICE_WHITE:whitelabel}=env;
 if(env.VERCEL_ENV==='production' || !key?.startsWith('sk_test_') || !secret?.startsWith('whsec_') ||
 ![pro,whitelabel].every(x=>/^price_[a-zA-Z0-9]+$/.test(x)) || pro===whitelabel ||
 !origin?.startsWith('https://') || new URL(origin).origin!==origin ||
 !env.SUPABASE_URL || new URL(env.SUPABASE_URL).hostname==='bberhpcwqmaurifebswe.supabase.co') return null;
 return {key,secret,origin,
   revolut:env.STRIPE_TEST_REVOLUT_PAY==='enabled',
   paypal:env.STRIPE_TEST_PAYPAL_RECURRING==='approved',
   portal:env.STRIPE_TEST_PORTAL_CONFIG,prices:{pro,whitelabel}};
}
export const provider=config=>new Stripe(config.key,{timeout:8000,maxNetworkRetries:1});
const token=value=>createHash('sha256').update(value).digest('hex');

const ongoing=s=>!['canceled','incomplete_expired'].includes(s.status);
const owns=(s,customer,rest)=>s.livemode===false && s.customer===customer && s.metadata?.theyep===rest;
const planFor=(config,price)=>Object.keys(config.prices).find(key=>config.prices[key]===price);
const endOf=s=>s.cancel_at || s.items?.data?.[0]?.current_period_end;
const returnUrl=(config,rest)=>config.origin+'/?staff=1&r='+encodeURIComponent(rest);

async function checkedPrices(stripe,config){
 const prices=await Promise.all(Object.values(config.prices).map(id=>stripe.prices.retrieve(id)));
 if(prices.some((p,i)=>p.id!==Object.values(config.prices)[i] || p.livemode!==false || !p.active ||
   p.recurring?.interval!=='month' || p.recurring.interval_count!==1 || p.recurring.usage_type!=='licensed' ||
   p.billing_scheme!=='per_unit' || !(p.unit_amount>0) || p.currency!=='eur' ||
   p.transform_quantity || p.custom_unit_amount))throw Error('Invalid monthly prices');
 return prices;
}

// Only approved business subscription methods. Never accept a browser-supplied list.
export async function checkoutMethods(stripe,config){
 const methods=['card'];
 if(!config.revolut && !config.paypal)return methods;
 const list=await stripe.paymentMethodConfigurations.list({limit:100});
 const defaults=list.data.filter(c=>c.is_default && c.active && c.livemode===false);
 if(defaults.length!==1 || !defaults[0].card?.available)throw Error('Check test payment configuration');
 const account=defaults[0];
 for(const [name,enabled] of [['revolut_pay',config.revolut],['paypal',config.paypal]]){
   if(enabled && account[name]?.available===true && account[name].display_preference?.value==='on')methods.push(name);
 }
 return methods;
}

export async function checkoutOptions(stripe,config){
 const [methods,prices]=await Promise.all([checkoutMethods(stripe,config),checkedPrices(stripe,config)]);
 if(prices.some(p=>p.currency!=='eur'))throw Error('Expected EUR plans');
 return {methods,monthly:Object.fromEntries(prices.map(p=>[planFor(config,p.id),p.unit_amount]))};
}

export async function checkPortal(stripe,config){
 if(!config.portal)throw Error('Missing test portal');
 const portal=await stripe.billingPortal.configurations.retrieve(config.portal);
 const change=portal.features.subscription_update;
 const cancel=portal.features.subscription_cancel;
 if(portal.livemode!==false || !portal.active || !cancel.enabled || cancel.mode!=='at_period_end' ||
    cancel.proration_behavior!=='none' || portal.features.subscription_pause?.enabled)throw Error('Unsafe portal');
 if(change.enabled){
   const prices=await checkedPrices(stripe,config);
   const allowed=change.products?.flatMap(p=>p.prices)||[];
   if(change.proration_behavior!=='none' || change.billing_cycle_anchor!=='unchanged' ||
      change.trial_update_behavior!=='continue_trial' || change.schedule_at_period_end?.conditions?.length ||
      change.default_allowed_updates.join(',')!=='price' || allowed.length!==2 ||
      prices.some(p=>!allowed.includes(p.id)))throw Error('Unsafe plan change');
 }
 return change.enabled;
}

async function portalLink(stripe,config,sub,rest,locale,target){
 const enabled=await checkPortal(stripe,config);
 const params={configuration:config.portal,customer:sub.customer,return_url:returnUrl(config,rest),locale};
 const item=sub.items?.data?.[0];
 if(!item?.id || sub.items.has_more || sub.items.data.length!==1 || item.quantity!==1 ||
    !planFor(config,item.price.id))throw Error('Unexpected subscription');
 if(target){
   if(!['active','trialing'].includes(sub.status)||sub.cancel_at_period_end||sub.cancel_at||sub.schedule)
     throw Error('Review current subscription');
   if(target==='cancel'){
     params.flow_data={type:'subscription_cancel',subscription_cancel:{subscription:sub.id}};
   }else if(config.prices[target]!==item.price.id){
     if(!enabled)throw Error('Plan changes disabled');
     params.flow_data={type:'subscription_update_confirm',subscription_update_confirm:{
       subscription:sub.id,items:[{id:item.id,price:config.prices[target],quantity:1}]
     }};
   }
 }
 return (await stripe.billingPortal.sessions.create(params)).url;
}

export async function paymentLink(stripe,db,config,rest,lang,target,quote){
 if(target!==undefined && !['pro','whitelabel','cancel','manage'].includes(target))throw Error('Unknown plan');
 const [restaurant]=await db('restaurants','GET',{id:'eq.'+rest,select:'id,plan,paid_until,created_at'});
 if(!restaurant || !Object.hasOwn(config.prices,restaurant.plan))throw Error('Unknown plan');
 const [mapping]=await db('billing_test_customers','GET',{restaurant_id:'eq.'+rest,select:'customer_id,checkout_until,checkout_fingerprint'});
 let customer=mapping?.customer_id;
 const locale=['it','pt','en','fr','de','es','pl'].includes(lang)?lang:'auto';
 if(customer){
   const list=await stripe.subscriptions.list({customer,status:'all',limit:100});
   const current=list.data.filter(ongoing);
   if(list.has_more || current.length>1 || list.data.some(s=>!owns(s,customer,rest)))throw Error('Check mapping');
   if(current.length && quote)throw Error("Refresh subscription");
   if(current.length)return portalLink(stripe,config,current[0],rest,locale,target==='manage'?undefined:target);
 }
 if(target==='cancel'||target==='manage')throw Error('No subscription');
 const plan=target??restaurant.plan;
 const trialSeconds=firstCharge(restaurant);
 if(!quote || quote.firstCharge!==trialSeconds || quote.plan!==plan)throw new RangeError('Refresh checkout');
 const prices=await checkedPrices(stripe,config);
 if(prices.find(p=>p.id===config.prices[plan])?.unit_amount!==quote.amount)throw new RangeError('Refresh price');
 const subscription_data={metadata:{theyep:rest}};
 if(trialSeconds>0){
   if(trialSeconds<=Date.now()/1000+49*3600)throw Error('Trial still running');
   subscription_data.trial_end=trialSeconds;
 }
 if(!await checkPortal(stripe,config))throw Error('Missing plan configuration');
 const methods=await checkoutMethods(stripe,config);
 if(!customer){
   const created=await stripe.customers.create({metadata:{theyep:rest}},{idempotencyKey:token('customer:'+rest)});
   if(created.livemode!==false)throw Error('Invalid mode');
   customer=created.id;
   await db('billing_test_customers','POST',{}, {restaurant_id:rest,customer_id:customer});
 }
 const open=await stripe.checkout.sessions.list({customer,status:'open',limit:10,expand:['data.line_items']});
 const pending=open.data.filter(s=>s.mode==='subscription');
 if(open.has_more || pending.length>1)throw Error('Review open sessions');
 const url=returnUrl(config,rest);
 const params={
   customer,locale,mode:'subscription',client_reference_id:rest,
   payment_method_collection:'always',payment_method_types:methods,
   line_items:[{price:config.prices[plan],quantity:1}],
   subscription_data,success_url:url,cancel_url:url
 };
 // One absolute deadline per venue. A stale writer cannot replace a newer attempt.
 const now=Math.floor(Date.now()/1000);
 const last=mapping?mapping.checkout_until:0;
 if(!Number.isSafeInteger(last)||last<0)throw Error('Missing checkout guard');
 const fingerprint=token(JSON.stringify(params));
 const existing=pending[0];
 if(existing){
   if(existing.expires_at!==last || last<=now || mapping.checkout_fingerprint!==fingerprint ||
      existing.customer!==customer || existing.livemode!==false || existing.client_reference_id!==rest ||
      existing.line_items?.data?.length!==1 || existing.line_items.has_more ||
      existing.payment_method_collection!=='always' || !existing.payment_method_types?.includes('card') ||
      existing.payment_method_types.some(m=>!methods.includes(m)) ||
      existing.status!=='open' || !existing.url || existing.line_items.data[0].quantity!==1 ||
      existing.line_items.data[0].price.id!==config.prices[plan])throw Error('Different checkout pending');
   return existing.url;
 }
 let expires=last;
 if(last<=now){
   expires=now+3600;
   const claimed=await db('billing_test_customers','PATCH',{
     restaurant_id:'eq.'+rest,customer_id:'eq.'+customer,checkout_until:'eq.'+last,select:'checkout_until'
   },{checkout_until:expires,checkout_fingerprint:fingerprint});
   if(claimed.length!==1 || claimed[0].checkout_until!==expires)throw Error('Checkout in progress');
 }else if(mapping.checkout_fingerprint!==fingerprint || expires-now<=1800){
   throw Error('Review pending checkout');
 }
 // A previously open session may have completed during the checks above.
 const latest=await stripe.subscriptions.list({customer,status:'all',limit:100});
 if(latest.has_more || latest.data.some(s=>!owns(s,customer,rest)||ongoing(s)))throw Error('Refresh subscription');
 const session=await stripe.checkout.sessions.create({...params,expires_at:expires},{
   idempotencyKey:token(JSON.stringify(['checkout-v2',rest,customer,expires]))
 });
 if(session.livemode!==false || session.customer!==customer || session.status!=='open' ||
    session.client_reference_id!==rest || session.expires_at!==expires || !session.url)throw Error('Unexpected checkout');
 return session.url;
}
// Use identical eligibility rules for webhooks and missed-payment reconciliation.
function paidPeriod(invoice,config){
 const subscription=invoice?.parent?.subscription_details?.subscription;
 if(!subscription || !invoice.customer || !invoice.id || invoice.livemode===true ||
    invoice.status!=='paid' || !(invoice.amount_paid>0) || invoice.lines?.has_more ||
    !Array.isArray(invoice.lines?.data))return null;
 const lines=invoice.lines.data.filter(line=>line?.parent?.subscription_item_details?.subscription===subscription &&
   !line.parent.subscription_item_details.proration && line.amount>0);
 if(lines.length!==1)return null;
 const [line]=lines;
 const price=line.pricing?.price_details?.price;
 const plan=planFor(config,price);
 if(!plan || !Number.isSafeInteger(line.period?.end) || line.period.end*1000<=Date.now())return null;
 return {subscription,line,price,plan};
}

// Only paid invoice lines for the exact customer and subscription can extend access.
export async function applyInvoice(event,stripe,db,config){
 if(event.livemode!==false || event.type!=='invoice.paid')return false;
 const invoice=event.data.object;
 const candidate=paidPeriod(invoice,config);
 if(!candidate)return false;
 const {subscription,line,price,plan}=candidate;
 const [owner]=await db('billing_test_customers','GET',{customer_id:'eq.'+invoice.customer,select:'restaurant_id'});
 if(!owner)return false;
 const sub=await stripe.subscriptions.retrieve(subscription);
 if(sub.livemode!==false || sub.customer!==invoice.customer || sub.metadata?.theyep!==owner.restaurant_id ||
 !['active','trialing'].includes(sub.status) ||
 !sub.items.data.some(i=>i.price.id===price && i.current_period_end>=line.period.end))return false;
 return db('rpc/record_renewal','POST',{},{
   event_id:'stripe-test:'+invoice.id,rid:owner.restaurant_id,new_plan:plan,
   expiry:new Date(line.period.end*1000).toISOString()
 });
}

// A notification records a fact. Only a verified invoice can change coverage.
export function classify(event){
 const obj=event.data?.object;
 if(event.livemode!==false || !obj || obj.livemode===true)return null;
 switch(event.type){
  case 'invoice.payment_failed':return 'failed';
  case 'customer.subscription.deleted':return 'cancelled';
  case 'customer.subscription.updated':{
   const prev=event.data.previous_attributes;
   if(!prev || !Object.hasOwn(prev,'cancel_at_period_end') || prev.cancel_at_period_end===obj.cancel_at_period_end)return null;
   return obj.cancel_at_period_end?'scheduled':'resumed';
  }
  case 'charge.refunded':
   if(!(obj.amount_refunded>0))return null;
   return obj.refunded?'refunded':'partial';
  default:return null;
 }
}

export async function receiveEvent(event,stripe,db,config){
 if(event.livemode!==false)return false;
 const obj=event.data?.object;
 if(!obj || obj.livemode===true || !event.id || !Number.isSafeInteger(event.created))return false;
 if(['charge.dispute.created','charge.dispute.closed'].includes(event.type)){
   const id=typeof obj.charge==='string'?obj.charge:obj.charge?.id;
   if(!id)return false;
   const charge=await stripe.charges.retrieve(id);
   if(charge.livemode!==false || charge.id!==id || typeof charge.customer!=='string')return false;
   const kind=event.type==='charge.dispute.created'?'disputed':
     ['won','lost'].includes(obj.status)?obj.status:'closed';
   return db('rpc/note_billing_event','POST',{},{
     eid:event.id,customer:charge.customer,kind,stamp:new Date(event.created*1000).toISOString()
   });
 }
 if(typeof obj.customer!=='string')return false;
 let kind=classify(event);
 if(event.type==='invoice.paid'){
   const applied=await applyInvoice(event,stripe,db,config);
   if(!applied){
     // A previous delivery may have committed the renewal before history was written.
     if(typeof obj.id!=='string')return false;
     const [mapping]=await db('billing_test_customers','GET',{customer_id:'eq.'+obj.customer,select:'restaurant_id'});
     if(!mapping)return false;
     const [saved]=await db('subscription_events','GET',{restaurant_id:'eq.'+mapping.restaurant_id,event_key:'eq.stripe-test:'+obj.id,select:'event_key'});
     if(!saved)return false;
   }
   kind='paid';
 }
 if(!kind)return false;
 return db('rpc/note_billing_event','POST',{},{
   eid:kind==='paid'?'paid:'+obj.id:event.id,customer:obj.customer,kind,stamp:new Date(event.created*1000).toISOString()
 });
}

export async function billingSummary(stripe,db,rest,config){
 const [mapping]=await db('billing_test_customers','GET',{restaurant_id:'eq.'+rest,select:'customer_id'});
 if(!mapping)return {state:'none',history:[]};
 const list=await stripe.subscriptions.list({customer:mapping.customer_id,status:'all',limit:100});
 const own=list.data.filter(s=>owns(s,mapping.customer_id,rest));
 const current=own.filter(s=>!['canceled','incomplete_expired'].includes(s.status));
 let state='none';
 if(current.length>1 || list.has_more)state='review';
 else if(current.length===0 && own.length)state='cancelled';
 else if(current.length){
   const sub=current[0];
   if(['unpaid','past_due','incomplete'].includes(sub.status))state='failed';
   else if(sub.cancel_at_period_end||sub.cancel_at)state='scheduled';
   else if(sub.status==='trialing')state='trial';
   else state=sub.status==='active'?'active':'review';
 }
 // Recover a missed paid invoice on explicit refresh. Never take the invoice ID from the browser.
 if(config && current.length===1 && !list.has_more && current[0].status==='active'){
   const sub=current[0];
   const invoices=await stripe.invoices.list({customer:mapping.customer_id,subscription:sub.id,status:'paid',limit:10});
   const candidates=invoices.data.flatMap(inv=>{
     const period=paidPeriod(inv,config);
     return period && inv.livemode===false && inv.customer===mapping.customer_id &&
       period.subscription===sub.id && Number.isSafeInteger(inv.status_transitions?.paid_at) &&
       sub.items.data.some(item=>item.price.id===period.price && item.current_period_end>=period.line.period.end) ? [{inv,end:period.line.period.end}] : [];
   });
   candidates.sort((a,b)=>b.end-a.end);
   for(const {inv} of candidates){
     const [record]=await db('billing_test_history','GET',{restaurant_id:'eq.'+rest,event_id:'eq.paid:'+inv.id,select:'event_id'});
     if(record || await receiveEvent({id:'recovery:'+inv.id,livemode:false,type:'invoice.paid',
       created:inv.status_transitions.paid_at,data:{object:inv}},stripe,db,config))break;
   }
 }
 const history=await db('billing_test_history','GET',{restaurant_id:'eq.'+rest,select:'event_kind,occurred_at',order:'occurred_at.desc',limit:6});
 const sub=current.length===1 && !list.has_more?current[0]:null;
 const end=sub && endOf(sub);
 return {state,history,renewalPlan:sub && config?planFor(config,sub.items?.data?.[0]?.price?.id):null,
   periodEnd:Number.isSafeInteger(end)?new Date(end*1000).toISOString():null};
}

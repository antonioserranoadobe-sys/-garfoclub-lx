import {trialEnd} from '../../plans.mjs';
import Stripe from 'stripe';
import {createHash} from 'node:crypto';

export function testConfig(env=process.env){
 const {STRIPE_TEST_KEY:key,STRIPE_TEST_WEBHOOK_SECRET:secret,APP_ORIGIN:origin,
 STRIPE_TEST_PRICE_PRO:pro,STRIPE_TEST_PRICE_WHITE:whitelabel}=env;
 if(!key?.startsWith('sk_test_') || !secret?.startsWith('whsec_') ||
 ![pro,whitelabel].every(x=>/^price_[a-zA-Z0-9]+$/.test(x)) || pro===whitelabel ||
 !origin?.startsWith('https://') || new URL(origin).origin!==origin ||
 !env.SUPABASE_URL || new URL(env.SUPABASE_URL).hostname==='bberhpcwqmaurifebswe.supabase.co') return null;
 return {key,secret,origin,prices:{pro,whitelabel}};
}
export const provider=config=>new Stripe(config.key,{timeout:8000,maxNetworkRetries:1});
const token=value=>createHash('sha256').update(value).digest('hex');

export async function paymentLink(stripe,db,config,rest,lang){
 const [restaurant]=await db('restaurants','GET',{id:'eq.'+rest,select:'id,plan,paid_until,created_at'});
 if(!restaurant || !Object.hasOwn(config.prices,restaurant.plan)) throw Error('Unknown plan');
 const [mapping]=await db('billing_test_customers','GET',{restaurant_id:'eq.'+rest,select:'customer_id'});
 let customer=mapping?.customer_id;
 if(!customer){
   const created=await stripe.customers.create({metadata:{theyep:rest}},{idempotencyKey:token('customer:'+rest)});
   if(created.livemode!==false) throw Error('Invalid mode');
   customer=created.id;
   await db('billing_test_customers','POST',{}, {restaurant_id:rest,customer_id:customer});
 }
 const locale=['it','pt','en','fr','de','es','pl'].includes(lang)?lang:'auto';
 const subscriptions=await stripe.subscriptions.list({customer,status:'all',limit:100});
 if(subscriptions.has_more || subscriptions.data.some(s=>!['canceled','incomplete_expired'].includes(s.status))){
   const portal=await stripe.billingPortal.sessions.create({customer,return_url:config.origin+'/',locale});
   return portal.url;
 }
 const open=await stripe.checkout.sessions.list({customer,status:'open',limit:10});
 const existing=open.data.find(s=>s.mode==='subscription' && s.client_reference_id===rest);
 if(existing)return existing.url;
 const trialSeconds=Math.floor(trialEnd(restaurant)/1000);
 const subscription_data={metadata:{theyep:rest}};
 if(trialSeconds>Date.now()/1000+49*3600) subscription_data.trial_end=trialSeconds;
 else if(trialSeconds>Date.now()/1000) throw Error('Trial still running');
 if(Date.parse(restaurant.paid_until)>Date.now())throw Error('Already paid');
 const session=await stripe.checkout.sessions.create({
   customer,locale,mode:'subscription',client_reference_id:rest,
   line_items:[{price:config.prices[restaurant.plan],quantity:1}],
   subscription_data,success_url:config.origin+'/',cancel_url:config.origin+'/'
 },{idempotencyKey:token([rest,restaurant.plan,Math.floor(Date.now()/3600000)].join(':'))});
 return session.url;
}

// Only paid invoice lines for the exact customer and subscription can extend access.
export async function applyInvoice(event,stripe,db,config){
 if(event.livemode!==false || event.type!=='invoice.paid')return false;
 const invoice=event.data.object;
 if(invoice.status!=='paid'||!(invoice.amount_paid>0)||invoice.lines?.has_more)return false;
 const subscription=invoice.parent?.subscription_details?.subscription;
 if(!subscription || !invoice.customer || !invoice.id)return false;
 const lines=invoice.lines.data.filter(line=>line.parent?.subscription_item_details?.subscription===subscription &&
   !line.parent.subscription_item_details.proration && line.amount>0);
 if(lines.length!==1)return false;
 const line=lines[0];
 const price=line.pricing?.price_details?.price;
 const plan=Object.keys(config.prices).find(p=>config.prices[p]===price);
 if(!plan || !Number.isSafeInteger(line.period?.end) || line.period.end*1000<=Date.now())return false;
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
 const own=list.data.filter(s=>s.livemode===false && s.customer===mapping.customer_id && s.metadata?.theyep===rest);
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
   for(const inv of invoices.data){
     if(inv.livemode!==false || inv.customer!==mapping.customer_id ||
       inv.parent?.subscription_details?.subscription!==sub.id || !inv.id ||
       !Number.isSafeInteger(inv.status_transitions?.paid_at) || !(inv.amount_paid>0))continue;
     if(!inv.lines?.data?.some(l=>l.period?.end> Date.now()/1000 && l.amount>0 && !l.parent?.subscription_item_details?.proration))continue;
     const [record]=await db('billing_test_history','GET',{restaurant_id:'eq.'+rest,event_id:'eq.paid:'+inv.id,select:'event_id'});
     if(!record)await receiveEvent({id:'recovery:'+inv.id,livemode:false,type:'invoice.paid',
       created:inv.status_transitions.paid_at,data:{object:inv}},stripe,db,config);
     break;
   }
 }
 const history=await db('billing_test_history','GET',{restaurant_id:'eq.'+rest,select:'event_kind,occurred_at',order:'occurred_at.desc',limit:6});
 return {state,history};
}

import {incident} from '../../operations.mjs';
import {receiveEvent,provider,testConfig} from '../service.mjs';
import {db} from '../../db/store.mjs';
export async function POST(req){
 const config=testConfig();
 if(!config)return new Response(null,{status:503});
 const stripe=provider(config);
 let event;
 try{
   event=stripe.webhooks.constructEvent(await req.text(),req.headers.get('stripe-signature'),config.secret);
 }catch{return new Response(null,{status:400})}
 try{
   await receiveEvent(event,stripe,db,config);
   return new Response(null,{status:204});
 }catch{incident('billing_webhook');return new Response(null,{status:503})}
}

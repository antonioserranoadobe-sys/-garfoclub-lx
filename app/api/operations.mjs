// Emit only fixed identifiers. Never serialize requests, tenant IDs or exceptions.
const events=new Set(['login','session','order','registration','recovery','billing',
 'billing_webhook','welcome_email','reset_email','database']);
export function incident(event){
 try{
  console.error(JSON.stringify({source:'theyep',severity:'error',
   event:events.has(event)?event:'database'}));
 }catch{} // Logging must not interrupt a transaction.
}

export function operation({action,table,method}){
 if(['partner_login','client_login'].includes(action))return 'login';
 if(action==='session')return 'session';
 if(['request_email_reset','finish_email_reset','recover','issue_code','link_vip_email'].includes(action))return 'recovery';
 if(['billing','billing_summary','billing_options'].includes(action))return 'billing';
 if(table==='orders')return 'order';
 if(method==='POST' && ['restaurants','clients'].includes(table))return 'registration';
 return 'database';
}

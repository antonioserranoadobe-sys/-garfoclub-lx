import {randomInt,randomUUID} from 'node:crypto';
import {check,field,hash,mac} from './access.mjs';

const mail={
 it:['Recupero password','Codice monouso valido 15 minuti. Inseriscilo nella pagina da cui hai fatto la richiesta. Usa solo il codice del locale interessato. Se non hai richiesto il cambio, ignora questa email. Non condividere il codice.'],
 pt:['Recuperar a palavra-passe','Código de utilização única válido por 15 minutos. Introduza o código do seu restaurante na página do pedido. Se não o solicitou, ignore este email. Não partilhe o código.'],
 en:['Password reset','One-time code valid for 15 minutes. Enter the code for your restaurant on the page where you requested it. If you did not request this, ignore this email. Never share the code.'],
 es:['Recuperar contraseña','Código de un solo uso válido durante 15 minutos. Introduce el código de tu restaurante en la página de solicitud. Si no lo solicitaste, ignora este correo. No compartas el código.'],
 fr:['Réinitialiser le mot de passe','Code à usage unique valable 15 minutes. Saisissez le code du restaurant sur la page de la demande. Si vous n’avez rien demandé, ignorez cet e-mail. Ne partagez jamais le code.'],
 de:['Passwort zurücksetzen','Der Einmalcode gilt 15 Minuten. Geben Sie den Code Ihres Restaurants auf der Anfrageseite ein. Falls Sie ihn nicht angefordert haben, ignorieren Sie diese E-Mail. Geben Sie den Code nicht weiter.'],
 pl:['Resetowanie hasła','Kod jednorazowy jest ważny przez 15 minut. Wpisz kod swojej restauracji na stronie zgłoszenia. Jeśli nie prosisz o zmianę, zignoruj ten e-mail. Nie udostępniaj kodu.']
};
const valid=/^[^\s@,;<>|]+@[^\s@,;<>|]+\.[^\s@,;<>|]+$/;
export function vipEmailKey(email,phone){
 check(valid.test(email));
 return mac(JSON.stringify(['vip-contact-v1',email.toLowerCase(),phone]));
}
export async function emailReset(input,rpc,schedule){
 const address=field(input.email,254).toLowerCase();
 check(valid.test(address));
 const vip=input.role==='client';
 const identity=vip?{account_key:vipEmailKey(address,input.phone)}:{address};
 const digest=(id,email,code)=>mac(JSON.stringify([vip?'vip-email-v1':'merchant-email-v1',id,email,code]));
 if(input.action==='finish_email_reset'){
   const id=field(input.challenge,36),password=field(input.password,256),code=field(input.code,6);
   check(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)&&/^\d{6}$/.test(code)&&password.length>=12);
   return rpc(vip?'finish_vip_reset':'finish_merchant_reset',{request_id:id,candidate:digest(id,address,code),new_hash:await hash(password),...identity});
 }
 const target_id=input.target?field(input.target):'';
 const challenge=randomUUID();
 const from=process.env.EMAIL_FROM||process.env.FROM_EMAIL,key=process.env.RESEND_API_KEY;
 if(!from||!key)throw Error('Mail configuration');
 if(!await rpc('take_slot',{k:mac((vip?'vip-reset-mail:':'reset-mail:')+address),maximum:3}))return {challenge};
 const codes=new Set();
 while(codes.size<10)codes.add(String(randomInt(1000000)).padStart(6,'0'));
 const list=[...codes];
 const rows=await rpc(vip?'request_vip_reset':'request_merchant_reset',{...identity,target_id,request_id:challenge,digests:list.map(c=>digest(challenge,address,c))});
 if(rows.length){
   const to=vip?address:rows[0].recipient;
   check(valid.test(to)&&to.toLowerCase()===address);
   const [subject,body]=Object.hasOwn(mail,input.lang)?mail[input.lang]:mail.en;
   const text=body+'\n\n'+rows.map(({id},i)=>id.replace(/[\r\n]/g,' ')+' — '+list[i]).join('\n');
   schedule(async()=>{
     try{
       const res=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
         headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'reset-'+challenge},
         body:JSON.stringify({from,to:[to],subject:(vip?'TheYep VIP · ':'TheYep · ')+subject,text})});
       if(!res.ok)console.error('Reset email rejected',res.status);
     }catch{console.error('Reset email delivery unavailable')}
   });
 }
 return {challenge};
}

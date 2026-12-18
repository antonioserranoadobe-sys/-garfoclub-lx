'use client';
import {useEffect,useState} from 'react';
import {action} from './db';
import {LegalLinks} from './LegalLinks';

// whatsapp-v1. Keep this wording version aligned with the consent log.
export const promotionText={
 it:['Desidero ricevere offerte da questo ristorante su WhatsApp.','Usa anche compleanno e preferenze per personalizzare le offerte.','Facoltativo. Puoi revocare il consenso qui in qualsiasi momento senza perdere la Carta VIP.','Scelta salvata','Aggiorna la pagina e riprova.','Solo clienti che hanno accettato le offerte su WhatsApp.'],
 pt:['Quero receber ofertas deste restaurante por WhatsApp.','Usar também o meu aniversário e preferências para personalizar as ofertas.','Opcional. Pode retirar o consentimento aqui a qualquer momento sem perder o cartão VIP.','Escolha guardada','Atualize a página e tente novamente.','Apenas clientes que aceitaram ofertas por WhatsApp.'],
 en:['I want to receive offers from this restaurant on WhatsApp.','Also use my birthday and preferences to personalise offers.','Optional. You can withdraw consent here at any time and keep your VIP card.','Choice saved','Refresh the page and try again.','Only customers who opted in to WhatsApp offers.'],
 es:['Quiero recibir ofertas de este restaurante por WhatsApp.','Usar también mi cumpleaños y preferencias para personalizar las ofertas.','Opcional. Puedes retirar tu consentimiento aquí en cualquier momento sin perder tu tarjeta VIP.','Preferencia guardada','Actualiza la página e inténtalo de nuevo.','Solo clientes que aceptaron ofertas por WhatsApp.'],
 fr:['Je souhaite recevoir les offres de ce restaurant sur WhatsApp.','Utiliser aussi mon anniversaire et mes préférences pour personnaliser les offres.','Facultatif. Vous pouvez retirer votre consentement ici à tout moment sans perdre votre carte VIP.','Choix enregistré','Actualisez la page et réessayez.','Uniquement les clients ayant accepté les offres WhatsApp.'],
 de:['Ich möchte Angebote dieses Restaurants per WhatsApp erhalten.','Auch Geburtstag und Vorlieben für persönliche Angebote nutzen.','Freiwillig. Du kannst hier jederzeit widerrufen und deine VIP-Karte behalten.','Auswahl gespeichert','Seite neu laden und erneut versuchen.','Nur Kunden mit Einwilligung in WhatsApp-Angebote.'],
 pl:['Chcę otrzymywać oferty tej restauracji przez WhatsApp.','Użyj także daty moich urodzin i preferencji do personalizacji ofert.','Opcjonalnie. Możesz tu w każdej chwili wycofać zgodę bez utraty karty VIP.','Zapisano wybór','Odśwież stronę i spróbuj ponownie.','Tylko klienci, którzy zgodzili się na oferty przez WhatsApp.']
};
const preferenceTitle={
 it:'Preferenze WhatsApp',pt:'Preferências WhatsApp',en:'WhatsApp preferences',
 es:'Preferencias de WhatsApp',fr:'Préférences WhatsApp',de:'WhatsApp-Einstellungen',pl:'Preferencje WhatsApp'
};
export function Marketing({client,lang,setClient}){
 const [status,setStatus]=useState(null);
 const [open,setOpen]=useState(false);
 const t=promotionText[lang]||promotionText.en;
 useEffect(()=>{
   if(status!==3)return;
   const timer=setTimeout(()=>setStatus(null),3000);
   return()=>clearTimeout(timer);
 },[status]);
 async function change(key,value){
   if(status==='busy')return;
   setStatus('busy');
   const {data}=await action('wa_choice',{rest:client.restaurant_id,id:client.id,key,value,lang});
   if(!data)return setStatus(4);
   setClient(old=>old?.id===client.id?{...old,...data}:old);
   setStatus(3);
   setOpen(false);
 }
 return <section className="card-box stack wa-choice" style={{gap:8}}>
   <button type="button" className="row-between" aria-expanded={open} disabled={status==='busy'}
     style={{width:'100%',background:'transparent',color:'#1C2420',padding:'8px 0',textAlign:'left'}}
     onClick={()=>{setOpen(!open);setStatus(null)}}>
     <strong>{preferenceTitle[lang]||preferenceTitle.en}</strong>
     <span aria-hidden="true">{open?'▴':'▾'}</span>
   </button>
   {open&&<>
   <small>{t[2]}</small>
   {['wa_consent','wa_personalized'].map((key,i)=>
     <label key={key} className="alcohol-check"><input type="checkbox" name={key}
       checked={client[key]===true} disabled={status==='busy'||(i===1&&!client.wa_consent)}
       onChange={e=>change(key,e.target.checked)}/>{t[i]}</label>)}
   <small role="status">{status==='busy'?'…':t[status]}</small>
   </>}
   {!open&&status===3&&<small role="status">{t[3]}</small>}
   <LegalLinks lang={lang}/>
 </section>
}

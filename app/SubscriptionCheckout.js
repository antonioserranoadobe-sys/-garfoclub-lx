'use client';
import {useEffect,useState} from 'react';
import {checkoutTerms} from './checkoutTerms.mjs';
import {action} from './db';
import {billingActions} from './billingLabels.mjs';

const labels={
 it:['Carta','Simulazione con Stripe','al mese','Rinnovo automatico. Controlla importo, data del primo addebito e metodi disponibili su Stripe prima di confermare. Usa solo dati di prova.','Continua'],
 en:['Card','Stripe test','per month','Automatic renewal. Check the amount, first charge date and available methods on Stripe before confirming. Use test details only.','Continue'],
 pt:['Cartão','Teste com Stripe','por mês','Renovação automática. Confirme o valor, a data da primeira cobrança e os métodos disponíveis no Stripe. Use apenas dados de teste.','Continuar'],
 es:['Tarjeta','Prueba con Stripe','al mes','Renovación automática. Revisa el importe, la fecha del primer cobro y los métodos disponibles en Stripe. Usa solo datos de prueba.','Continuar'],
 fr:['Carte','Test avec Stripe','par mois','Renouvellement automatique. Vérifiez le montant, la date du premier débit et les moyens disponibles sur Stripe. Utilisez uniquement des données de test.','Continuer'],
 de:['Karte','Stripe-Test','pro Monat','Automatische Verlängerung. Betrag, erstes Abbuchungsdatum und verfügbare Zahlungsmethoden bei Stripe prüfen. Nur Testdaten verwenden.','Weiter'],
 pl:['Karta','Test Stripe','miesięcznie','Automatyczne odnowienie. Przed potwierdzeniem w Stripe sprawdź kwotę, datę pierwszej płatności i dostępne metody. Użyj tylko danych testowych.','Dalej']
};

export default function SubscriptionCheckout({rest,lang,plans}){
 const [info,setInfo]=useState(null);
 const [busy,setBusy]=useState(false);
 const [failed,setFailed]=useState(false);
 const [card,title,monthly,notice,next]=labels[lang]||labels.en;
 const [first,immediate,cancel,waiting,refresh]=checkoutTerms(lang);
 const [revision,reload]=useState(0);
 const names={card,revolut_pay:'Revolut Pay',paypal:'PayPal'};
 useEffect(()=>{
   let active=true;setInfo(null);setFailed(false);
   action('billing_options',{rest}).then(({data})=>{
     if(active){if(Number.isSafeInteger(data?.firstCharge) && data.firstCharge>=0)setInfo(data);else setFailed(true)}
   });
   return ()=>{active=false};
 },[rest,revision]);
 async function start(target){
   if(busy)return;
   setBusy(true);setFailed(false);
   const {data}=await action('billing',{rest,lang,target,quote:{plan:target,amount:info.monthly[target],firstCharge:info.firstCharge}});
   if(data?.url?.startsWith('https://checkout.stripe.com/') || data?.url?.startsWith('https://billing.stripe.com/')){
     window.location.assign(data.url);
     return;
   }
   setBusy(false);setFailed(true);
 }
 return <div className="stack" aria-busy={busy}>
   <strong>{title}</strong>
   {failed && <small role="alert">{billingActions(lang).error}</small>}
   {(failed || info?.waiting) && <button type="button" className="bar-btn" onClick={()=>reload(v=>v+1)}>{refresh}</button>}
   {info?.waiting && <small role="status">{waiting}</small>}
   {info && !failed && !info.waiting && <>
     <strong data-first-charge="">{first} · {info.firstCharge===0?immediate:
       new Intl.DateTimeFormat(lang,{dateStyle:'long',timeStyle:'short'}).format(info.firstCharge*1000)}</strong>
     <small>{cancel}</small>
     <span>{info.methods.map(id=>names[id]).join(' · ')}</span>
     <small>{notice}</small>
     {Object.entries(plans).map(([id,name])=>
       <button key={id} type="button" className="btn-dark" disabled={busy} onClick={()=>start(id)}>
         {next} · {name} · {new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'}).format(info.monthly[id]/100)} {monthly}
       </button>)}
   </>}
 </div>;
}

'use client';
import {useEffect,useState} from 'react';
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
 const names={card,revolut_pay:'Revolut Pay',paypal:'PayPal'};
 useEffect(()=>{
   let active=true;
   action('billing_options',{rest}).then(({data})=>{
     if(active){setInfo(data);setFailed(!data)}
   });
   return ()=>{active=false};
 },[rest]);
 async function start(target){
   if(busy)return;
   setBusy(true);setFailed(false);
   const {data}=await action('billing',{rest,lang,target});
   if(data?.url?.startsWith('https://checkout.stripe.com/') || data?.url?.startsWith('https://billing.stripe.com/')){
     window.location.assign(data.url);
     return;
   }
   setBusy(false);setFailed(true);
 }
 return <div className="stack" aria-busy={busy}>
   <strong>{title}</strong>
   {failed && <small role="alert">{billingActions(lang).error}</small>}
   {info && <>
     <span>{info.methods.map(id=>names[id]).join(' · ')}</span>
     <small>{notice}</small>
     {Object.entries(plans).map(([id,name])=>
       <button key={id} type="button" className="btn-dark" disabled={busy} onClick={()=>start(id)}>
         {next} · {name} · {new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'}).format(info.monthly[id]/100)} {monthly}
       </button>)}
   </>}
 </div>;
}

import {trialEnd} from './plans.mjs';

export function firstCharge(row,now=Date.now()){
 const paid=Date.parse(row.paid_until);
 if(row.paid_until!=null){
   if(!Number.isFinite(paid)||paid>now)throw Error('Check coverage');
   return 0;
 }
 const end=Math.ceil(trialEnd(row)/1000);
 if(!Number.isFinite(end))throw Error('Check trial');
 return end>now/1000?end:0;
}

const labels={
 it:['Primo addebito','Alla conferma su Stripe','Puoi disdire dal pannello prima del rinnovo.','La prova sta per finire. Potrai abbonarti alla scadenza.','Aggiorna il riepilogo'],
 en:['First charge','On confirmation in Stripe','Cancel in your dashboard before renewal.','Your trial ends soon. Subscribe when it expires.','Refresh summary'],
 pt:['Primeira cobrança','Ao confirmar no Stripe','Pode cancelar no painel antes da renovação.','O teste está a terminar. Pode subscrever quando terminar.','Atualizar resumo'],
 es:['Primer cobro','Al confirmar en Stripe','Cancela desde el panel antes de la renovación.','La prueba termina pronto. Podrás suscribirte cuando termine.','Actualizar resumen'],
 fr:['Premier débit','À la confirmation sur Stripe','Résiliez depuis le tableau de bord avant le renouvellement.','Votre essai se termine bientôt. Abonnez-vous à son expiration.','Actualiser le récapitulatif'],
 de:['Erste Abbuchung','Bei Bestätigung auf Stripe','Vor der Verlängerung im Dashboard kündbar.','Der Testzeitraum endet bald. Danach kannst du ein Abo abschließen.','Übersicht aktualisieren'],
 pl:['Pierwsza płatność','Po potwierdzeniu w Stripe','Anuluj w panelu przed odnowieniem.','Okres próbny wkrótce się kończy. Po jego zakończeniu możesz wykupić subskrypcję.','Odśwież podsumowanie']
};
export const checkoutTerms=lang=>Object.hasOwn(labels,lang)?labels[lang]:labels.en;

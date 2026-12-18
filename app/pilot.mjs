import {membership,canCampaign} from './plans.mjs';
export const langs=['it','pt','en','es','fr','de','pl'];
const copy={
it:['Ragione sociale','Partita IVA / NIF (facoltativo in prova)','Indirizzo di fatturazione','Paese','Giorni di prova rimanenti','Nessuna carta richiesta. Nessun addebito: alla scadenza rimani su Free.','Scopri White Label','Prova White Label','Torna a PRO','La scadenza della prova non cambia.','Funzione PRO · i dati restano disponibili.','White Label disponibile con un abbonamento futuro.','Salva dati societari'],
pt:['Denominação social','NIF (opcional no teste)','Morada de faturação','País','Dias de teste restantes','Sem cartão nem cobrança: no fim passa para Free.','Descobrir White Label','Experimentar White Label','Voltar a PRO','A data do fim do teste não muda.','Função PRO · os dados continuam disponíveis.','White Label disponível com futura subscrição.','Guardar dados da empresa'],
en:['Legal business name','Tax ID (optional during pilot)','Billing address','Country','Trial days remaining','No card required. No charges: switch to Free when the trial ends.','Explore White Label','Try White Label','Return to PRO','The trial end date does not change.','PRO feature · your data remains available.','White Label available with a future subscription.','Save company details'],
es:['Razón social','NIF (opcional durante la prueba)','Dirección de facturación','País','Días de prueba restantes','Sin tarjeta ni cobros: al terminar pasas a Free.','Descubrir White Label','Probar White Label','Volver a PRO','La fecha de fin de prueba no cambia.','Función PRO · tus datos siguen disponibles.','White Label disponible con una futura suscripción.','Guardar datos fiscales'],
fr:['Raison sociale','Numéro fiscal (facultatif pendant l’essai)','Adresse de facturation','Pays','Jours d’essai restants','Sans carte ni débit : passage à Free à la fin de l’essai.','Découvrir White Label','Essayer White Label','Revenir à PRO','La date de fin de l’essai ne change pas.','Fonction PRO · vos données restent disponibles.','White Label disponible avec un futur abonnement.','Enregistrer les données de société'],
de:['Firmenname','Steuernummer (optional im Test)','Rechnungsanschrift','Land','Verbleibende Testtage','Keine Karte oder Abbuchung: danach Wechsel zu Free.','White Label entdecken','White Label testen','Zurück zu PRO','Das Ende der Testphase bleibt unverändert.','PRO-Funktion · deine Daten bleiben verfügbar.','White Label mit künftigem Abo verfügbar.','Firmendaten speichern'],
pl:['Nazwa firmy','NIP (opcjonalny w okresie próbnym)','Adres rozliczeniowy','Kraj','Pozostałe dni próbne','Bez karty i opłat: po okresie próbnym przejście na Free.','Poznaj White Label','Wypróbuj White Label','Wróć do PRO','Data końca okresu próbnego nie zmienia się.','Funkcja PRO · dane pozostają dostępne.','White Label z przyszłą subskrypcją.','Zapisz dane firmy']
};
export const pilotText=lang=>copy[lang]||copy.en;
export const premium=(row,now=Date.now())=>Boolean(row)&&canCampaign(membership(row,now).tier);
export const remainingDays=(until,now=Date.now())=>Math.max(0,Math.ceil((Date.parse(until)-now)/86400000)||0);
export function businessProfile(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const result={};
 for(const [key,max] of [['company',160],['tax',40],['address',250],['country',80]]){
   const v=value[key];if(typeof v!=='string'||v.length>max||/[\u0000-\u001f]/.test(v)||(!v.trim()&&key!=='tax'))return null;
   result[key]=v.trim();
 }
 return result;
}

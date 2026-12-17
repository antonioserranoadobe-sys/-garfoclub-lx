export const trialDays = plan => plan === 'whitelabel' ? 14 : 30;
export const trialEnd = row => Date.parse(row.created_at) + trialDays(row.plan)*86400000;

export function membership(row, now=Date.now()){
  const paid=Date.parse(row.paid_until)>now;
  const end=row.paid_until!=null?Date.parse(row.paid_until):trialEnd(row);
  const active=Number.isFinite(end) && end>now;
  return {paid, tier:active?row.plan:'free', until:Number.isFinite(end)?new Date(end).toISOString():null};
}

export function trialCopy(source,plan){
  return Object.fromEntries(Object.entries(source).map(([key,value])=>[
    key,typeof value==='string'?value.replaceAll('{days}',String(trialDays(plan))):value
  ]));
}

const labels={
 it:['Gratuito','Alla scadenza, senza abbonamento, resta il piano gratuito. Nessun addebito automatico.'],
 en:['Free','Without a subscription you stay on the free plan after the trial. No automatic charge.'],
 pt:['Gratuito','Sem subscrição, mantém o plano gratuito após o teste. Sem cobrança automática.'],
 fr:['Gratuit','Sans abonnement, vous gardez la formule gratuite après l’essai. Aucun débit automatique.'],
 es:['Gratis','Sin suscripción, al terminar la prueba mantienes el plan gratuito. Sin cobros automáticos.'],
 de:['Kostenlos','Ohne Abo bleibt nach dem Test der kostenlose Tarif. Keine automatische Abbuchung.'],
 pl:['Bezpłatny','Bez subskrypcji po okresie próbnym pozostaje bezpłatny plan. Bez automatycznych opłat.']
};
export const planLabels = lang=>Object.hasOwn(labels,lang)?labels[lang]:labels.en;

export function canCampaign(tier){
  return tier==='pro' || tier==='whitelabel';
}

const benefits={
 it:['Menu, QR, ordini, Carta VIP, chat e contatto WhatsApp','Campagne WhatsApp per gruppi di clienti e compleanni','Logo e colori del ristorante'],
 pt:['Menu, QR, pedidos, cartão VIP, chat e contacto por WhatsApp','Campanhas de WhatsApp por segmento e aniversário','Logótipo e cores do restaurante'],
 en:['Menu, QR codes, orders, VIP card, chat and WhatsApp contact','WhatsApp campaigns by customer group and birthday','Restaurant logo and colours'],
 es:['Menú, QR, pedidos, tarjeta VIP, chat y contacto por WhatsApp','Campañas de WhatsApp por segmento y cumpleaños','Logotipo y colores del restaurante'],
 fr:['Menu, QR codes, commandes, carte VIP, chat et contact WhatsApp','Campagnes WhatsApp par groupe et anniversaire','Logo et couleurs du restaurant'],
 de:['Speisekarte, QR-Codes, Bestellungen, VIP-Karte, Chat und WhatsApp-Kontakt','WhatsApp-Kampagnen für Kundengruppen und Geburtstage','Logo und Farben des Restaurants'],
 pl:['Menu, kody QR, zamówienia, karta VIP, czat i kontakt przez WhatsApp','Kampanie WhatsApp dla grup klientów i okazji urodzinowych','Logo i kolory restauracji']
};
export const planBenefits=lang=>Object.hasOwn(benefits,lang)?benefits[lang]:benefits.en;

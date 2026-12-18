export const trialDays = () => 30;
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
 it:['Gratuito','Scegli subito PRO o White Label. Al termine della prova, senza pagamento confermato passi automaticamente a Free. Nessun addebito senza il tuo consenso.'],
 en:['Free','Choose PRO or White Label now. When the trial ends, you automatically move to Free unless payment is confirmed. No charge without your consent.'],
 pt:['Gratuito','Escolha já PRO ou White Label. No fim do teste, sem pagamento confirmado, passa automaticamente para o plano Free. Sem cobranças sem o seu consentimento.'],
 fr:['Gratuit','Choisissez dès maintenant PRO ou White Label. À la fin de l’essai, sans paiement confirmé, vous passez automatiquement à Free. Aucun débit sans votre accord.'],
 es:['Gratis','Elige ahora PRO o White Label. Al terminar la prueba, sin pago confirmado pasarás automáticamente a Free. Solo se te cobrará con tu autorización.'],
 de:['Kostenlos','Wähle jetzt PRO oder White Label. Ohne bestätigte Zahlung wechselst du nach der Testphase automatisch zu Free. Keine Abbuchung ohne deine Zustimmung.'],
 pl:['Bezpłatny','Wybierz teraz PRO lub White Label. Bez potwierdzenia płatności po okresie próbnym automatycznie przejdziesz na plan Free. Nie pobierzemy opłaty bez Twojej zgody.']
};
export const planLabels = lang=>Object.hasOwn(labels,lang)?labels[lang]:labels.en;

export function canCampaign(tier){
  return tier==='pro' || tier==='whitelabel';
}

const benefits={
 it:['Menu, QR, ordini, Carta VIP, chat e contatto WhatsApp','Campagne WhatsApp, prenotazioni, asporto e consegna, InstaWin','Logo e colori del ristorante'],
 pt:['Menu, QR, pedidos, cartão VIP, chat e contacto por WhatsApp','Campanhas WhatsApp, reservas, levantamento e entrega, InstaWin','Logótipo e cores do restaurante'],
 en:['Menu, QR codes, orders, VIP card, chat and WhatsApp contact','WhatsApp campaigns, reservations, pickup and delivery, InstaWin','Restaurant logo and colours'],
 es:['Menú, QR, pedidos, tarjeta VIP, chat y contacto por WhatsApp','Campañas de WhatsApp por segmento y cumpleaños','Logotipo y colores del restaurante'],
 fr:['Menu, QR codes, commandes, carte VIP, chat et contact WhatsApp','Campagnes WhatsApp, réservations, retrait et livraison, InstaWin','Logo et couleurs du restaurant'],
 de:['Speisekarte, QR-Codes, Bestellungen, VIP-Karte, Chat und WhatsApp-Kontakt','WhatsApp-Kampagnen, Reservierungen, Abholung und Lieferung, InstaWin','Logo und Farben des Restaurants'],
 pl:['Menu, kody QR, zamówienia, karta VIP, czat i kontakt przez WhatsApp','Kampanie WhatsApp, rezerwacje, odbiór i dostawa, InstaWin','Logo i kolory restauracji']
};
export const planBenefits=lang=>Object.hasOwn(benefits,lang)?benefits[lang]:benefits.en;


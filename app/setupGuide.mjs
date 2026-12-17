import {published,executive} from './catalogue.mjs';

const labels={
 it:['Configura il locale','Pubblica il menu di sala','Contatto WhatsApp','Codice collaboratori','Logo del locale','Apri i QR di sala e cassa','Apri la pagina cliente','Configurato','Da configurare','Facoltativo'],
 pt:['Configurar o restaurante','Publicar a ementa de sala','Contacto WhatsApp','Código da equipa','Logótipo do restaurante','Abrir QR da sala e da caixa','Abrir página do cliente','Configurado','Por configurar','Opcional'],
 en:['Set up your restaurant','Publish the dine-in menu','WhatsApp contact','Staff code','Restaurant logo','Open table and cashier QR codes','Open customer page','Configured','To set up','Optional'],
 fr:['Configurer le restaurant','Publier la carte en salle','Contact WhatsApp','Code du personnel','Logo du restaurant','Ouvrir les QR codes des tables et de la caisse','Ouvrir la page client','Configuré','À configurer','Facultatif'],
 es:['Configura el restaurante','Publica la carta de sala','Contacto de WhatsApp','Código del personal','Logotipo del restaurante','Abrir QR de mesas y caja','Abrir página del cliente','Configurado','Por configurar','Opcional'],
 de:['Restaurant einrichten','Speisekarte für den Gastraum veröffentlichen','WhatsApp-Kontakt','Teamcode','Restaurantlogo','QR-Codes für Tische und Kasse öffnen','Kundenseite öffnen','Eingerichtet','Noch einzurichten','Optional'],
 pl:['Skonfiguruj lokal','Opublikuj menu na miejscu','Kontakt przez WhatsApp','Kod personelu','Logo lokalu','Otwórz kody QR stolików i kasy','Otwórz stronę klienta','Skonfigurowano','Do skonfigurowania','Opcjonalnie']
};

export function setupGuide(venue,items,lang,now=Date.now()){
 if(!venue?.id || venue.access!=='owner')return null;
 const t=Object.hasOwn(labels,lang)?labels[lang]:labels.en;
 const own=(items||[]).filter(i=>i.restaurant_id===venue.id && !i.catalogue?.paused);
 const menu=own.some(i=>published(i,'room')) || Boolean(executive(own));
 const steps=[
   ['menu',t[1],menu],
   ['wa',t[2],Boolean(venue.public_whatsapp)],
   ['team',t[3],venue.teamEnabled===true]
 ];
 if(venue.white && Date.parse(venue.until)>now)steps.push(['brand',t[4],Boolean(venue.logo)]);
 return {title:t[0],qr:t[5],preview:t[6],steps:steps.map(([key,title,done])=>({
   key,title,done,status:done?t[7]:key==='menu'?t[8]:t[9]
 }))};
}

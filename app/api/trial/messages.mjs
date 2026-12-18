const texts={
it:['Scopri TheYep','Prova il menu digitale, i QR e le prenotazioni: bastano pochi minuti.','Hai già provato la Carta VIP e le campagne WhatsApp?','La prova terminerà tra pochi giorni. Continua a esplorare le funzionalità PRO.','La prova sta per terminare.','La tua prova è terminata: TheYep Free è pronto per te.','Nessun addebito e i tuoi dati restano disponibili.','Apri TheYep'],
pt:['Descobre TheYep','Experimenta o menu digital, QR e reservas: bastam alguns minutos.','Já experimentaste o Cartão VIP e as campanhas WhatsApp?','O teste termina dentro de alguns dias. Continua a explorar PRO.','O teste está a terminar.','O teste terminou: TheYep Free está pronto para ti.','Sem cobranças; os teus dados continuam disponíveis.','Abrir TheYep'],
en:['Explore TheYep','Try the digital menu, QR codes and reservations: it takes just a few minutes.','Have you tried the VIP Card and WhatsApp campaigns?','Your trial ends in a few days. Keep exploring PRO.','Your trial is nearly finished.','Your trial has ended: TheYep Free is ready for you.','No charges; your data remains available.','Open TheYep'],
es:['Descubre TheYep','Prueba el menú digital, los QR y las reservas: solo unos minutos.','¿Has probado la tarjeta VIP y las campañas WhatsApp?','La prueba termina en unos días. Sigue explorando PRO.','La prueba está a punto de terminar.','Tu prueba ha terminado: TheYep Free está listo.','Sin cobros; tus datos siguen disponibles.','Abrir TheYep'],
fr:['Découvrez TheYep','Essayez le menu digital, les QR codes et les réservations.','Avez-vous essayé la carte VIP et les campagnes WhatsApp ?','Votre essai se termine dans quelques jours. Continuez à explorer PRO.','Votre essai touche à sa fin.','Votre essai est terminé : TheYep Free est prêt.','Aucun débit ; vos données restent disponibles.','Ouvrir TheYep'],
de:['Entdecke TheYep','Teste die digitale Speisekarte, QR-Codes und Reservierungen.','Hast du die VIP-Karte und WhatsApp-Kampagnen ausprobiert?','Der Test endet in wenigen Tagen. Entdecke weiterhin PRO.','Die Testphase endet bald.','Dein Test ist beendet: TheYep Free ist bereit.','Keine Abbuchung; deine Daten bleiben verfügbar.','TheYep öffnen'],
pl:['Poznaj TheYep','Wypróbuj menu cyfrowe, kody QR i rezerwacje.','Czy znasz już Kartę VIP i kampanie WhatsApp?','Okres próbny kończy się za kilka dni. Odkrywaj PRO.','Okres próbny wkrótce się kończy.','Okres próbny dobiegł końca: TheYep Free jest gotowy.','Bez opłat; Twoje dane pozostają dostępne.','Otwórz TheYep']
};
export function trialMessage(row){
 const t=texts[row.lang]||texts.en, index=[7,15,23,28,30].indexOf(row.stage);
 if(index<0)throw Error('Unknown stage');
 const date=new Intl.DateTimeFormat(row.lang||'en',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Lisbon'}).format(new Date(row.ends_at));
 const link='https://theyepapp.com/?staff=1&r='+encodeURIComponent(row.venue);
 return {subject:'TheYep · '+(index<2?t[0]:t[index+1]),text:[row.restaurant_name,t[index+1],...(index<4?[date+' (Europe/Lisbon)']:[]),t[6],t[7]+': '+link].join('\n\n')};
}

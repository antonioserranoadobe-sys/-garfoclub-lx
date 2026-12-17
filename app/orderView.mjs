export const orderLabels={
 it:['Senza tavolo','Rivedi ordine','Continua a scegliere','Totale','Archiviato','Se sei in sala, scansiona il QR del tavolo prima di ordinare.','Inviato','Completato'],
 en:['No table','Review order','Keep browsing','Total','Archived','Dining in? Scan the table QR before ordering.','Sent','Completed'],
 pt:['Sem mesa','Rever pedido','Continuar a escolher','Total','Arquivado','Se estiver no restaurante, leia o QR da mesa antes de pedir.','Enviado','Concluído'],
 fr:['Sans table','Vérifier la commande','Continuer ma sélection','Total','Archivée','Sur place, scannez le QR de la table avant de commander.','Envoyée','Terminée'],
 es:['Sin mesa','Revisar pedido','Seguir eligiendo','Total','Archivado','Si estás en el restaurante, escanea el QR de la mesa antes de pedir.','Enviado','Completado'],
 de:['Ohne Tisch','Bestellung prüfen','Weiter auswählen','Gesamt','Archiviert','Im Restaurant bitte zuerst den QR-Code am Tisch scannen.','Gesendet','Abgeschlossen'],
 pl:['Bez stolika','Sprawdź zamówienie','Wybieraj dalej','Razem','Zarchiwizowane','W restauracji przed zamówieniem zeskanuj kod QR stolika.','Wysłano','Zrealizowane']
};
const marker=/^\[Tavolo ([^\]\n]+)\]\s*/i;
export function extractOrderTable(order){
 return String(order.table_number||order.item_title?.match(marker)?.[1]||'').trim();
}
export function orderBody(order){
 return (order.item_title||'').replace(marker,'');
}
export function dishLines(text){
 return text.split('\n').filter(Boolean).map(line=>line.replace(/^\[[^\]]+\]\s*(?=\d+x )/,'').replace(/^(\d+)x /,'$1 × '));
}

export const service={
 it:['Asporto','Ritiro al ristorante','Menu asporto non ancora pubblicato.','WhatsApp non attivo. Usa la chat del ristorante.','Accedi con la Carta VIP per ordinare da asporto.','Orario di ritiro desiderato, da confermare','Menu in sala'],
 en:['Takeaway','Pick up at the restaurant','Takeaway menu not published yet.','WhatsApp unavailable. Use the restaurant chat.','Sign in with your VIP card to order takeaway.','Preferred pickup time, subject to confirmation','Dine-in menu'],
 pt:['Take-away','Levantamento no restaurante','Menu de take-away ainda não publicado.','WhatsApp indisponível. Use o chat do restaurante.','Entre com o cartão VIP para pedir take-away.','Hora de levantamento pretendida, a confirmar','Menu de sala'],
 es:['Para llevar','Recogida en el restaurante','El menú para llevar aún no está publicado.','WhatsApp no disponible. Usa el chat del restaurante.','Accede con tu tarjeta VIP para pedir para llevar.','Hora de recogida deseada, por confirmar','Menú de sala'],
 fr:['À emporter','Retrait au restaurant','Menu à emporter pas encore publié.','WhatsApp indisponible. Utilisez le chat du restaurant.','Connectez-vous avec votre carte VIP pour commander à emporter.','Heure de retrait souhaitée, à confirmer','Sur place'],
 de:['Mitnehmen','Abholung im Restaurant','Noch keine Abholkarte veröffentlicht.','WhatsApp nicht verfügbar. Nutzen Sie den Restaurantchat.','Zum Bestellen für die Abholung mit VIP-Karte anmelden.','Gewünschte Abholzeit, noch zu bestätigen','Vor Ort'],
 pl:['Na wynos','Odbiór w restauracji','Menu na wynos nie jest jeszcze dostępne.','WhatsApp niedostępny. Użyj czatu restauracji.','Zaloguj się kartą VIP, aby zamówić na wynos.','Preferowana godzina odbioru, do potwierdzenia','Menu na miejscu']
};
export function isTakeaway(order){
 return !extractOrderTable(order) && /^\[takeaway\] \d+x /.test(order.item_title||'');
}

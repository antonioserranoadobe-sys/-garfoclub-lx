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

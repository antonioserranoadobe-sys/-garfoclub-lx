const messages={
 it:['Nuovo ordine da gestire.','Hai un nuovo messaggio.','Il tuo ordine è stato completato.','Notifiche TheYep attive.','Nuova richiesta di prenotazione.','Prenotazione confermata.','Prenotazione rifiutata.','Prenotazione annullata.'],
 pt:['Novo pedido para gerir.','Tens uma nova mensagem.','O teu pedido foi concluído.','Notificações TheYep ativas.','Novo pedido de reserva.','Reserva confirmada.','Reserva recusada.','Reserva cancelada.'],
 en:['New order to manage.','You have a new message.','Your order has been completed.','TheYep notifications are enabled.','New reservation request.','Reservation confirmed.','Reservation declined.','Reservation cancelled.'],
 es:['Nuevo pedido para gestionar.','Tienes un nuevo mensaje.','Tu pedido se ha completado.','Notificaciones TheYep activadas.','Nueva solicitud de reserva.','Reserva confirmada.','Reserva rechazada.','Reserva cancelada.'],
 fr:['Nouvelle commande à gérer.','Vous avez un nouveau message.','Votre commande est terminée.','Notifications TheYep activées.','Nouvelle demande de réservation.','Réservation confirmée.','Réservation refusée.','Réservation annulée.'],
 de:['Neue Bestellung zu bearbeiten.','Du hast eine neue Nachricht.','Deine Bestellung ist abgeschlossen.','TheYep-Benachrichtigungen sind aktiv.','Neue Reservierungsanfrage.','Reservierung bestätigt.','Reservierung abgelehnt.','Reservierung storniert.'],
 pl:['Nowe zamówienie do obsłużenia.','Masz nową wiadomość.','Twoje zamówienie zostało zrealizowane.','Powiadomienia TheYep są aktywne.','Nowa prośba o rezerwację.','Rezerwacja potwierdzona.','Rezerwacja odrzucona.','Rezerwacja anulowana.']
};
export const languages=Object.keys(messages);
export function payload(kind,lang,role,venue){
 const index=['order','message','completed','test','reservation_request','reservation_confirmed','reservation_rejected','reservation_cancelled'].indexOf(kind);
 if(index<0)throw new RangeError('Unknown notification');
 return {title:'TheYep',body:(messages[lang]||messages.en)[index],
   path:role==='merchant'?'/?business=1':venue?'/r/'+encodeURIComponent(venue):'/'};
}


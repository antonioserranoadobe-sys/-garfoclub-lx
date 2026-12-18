const messages={
 it:['Nuovo ordine da gestire.','Hai un nuovo messaggio.','Il tuo ordine è stato completato.','Notifiche TheYep attive.'],
 pt:['Novo pedido para gerir.','Tens uma nova mensagem.','O teu pedido foi concluído.','Notificações TheYep ativas.'],
 en:['New order to manage.','You have a new message.','Your order has been completed.','TheYep notifications are enabled.'],
 es:['Nuevo pedido para gestionar.','Tienes un nuevo mensaje.','Tu pedido se ha completado.','Notificaciones TheYep activadas.'],
 fr:['Nouvelle commande à gérer.','Vous avez un nouveau message.','Votre commande est terminée.','Notifications TheYep activées.'],
 de:['Neue Bestellung zu bearbeiten.','Du hast eine neue Nachricht.','Deine Bestellung ist abgeschlossen.','TheYep-Benachrichtigungen sind aktiv.'],
 pl:['Nowe zamówienie do obsłużenia.','Masz nową wiadomość.','Twoje zamówienie zostało zrealizowane.','Powiadomienia TheYep są aktywne.']
};
export const languages=Object.keys(messages);
export function payload(kind,lang,role,venue){
 const index=['order','message','completed','test'].indexOf(kind);
 if(index<0)throw new RangeError('Unknown notification');
 return {title:'TheYep',body:(messages[lang]||messages.en)[index],
   path:role==='merchant'?'/?business=1':venue?'/r/'+encodeURIComponent(venue):'/'};
}

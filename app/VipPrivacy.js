'use client';
import {useState} from 'react';
const copy={
 it:'I miei dati VIP|Scarica i miei dati|Elimina questa Carta VIP|Password attuale|Perderai definitivamente profilo, punti, timbri e chat in questo locale. Gli ordini chiusi saranno scollegati dalla carta. Le altre carte resteranno attive.|Confermo la cancellazione definitiva|Completa prima gli ordini e i premi aperti con il ristorante.|Verifica la password e riprova.|Carta eliminata|Annulla|Proteggi il file JSON. Contiene dati personali, ordini e chat.|Riprova più tardi.',
 pt:'Os meus dados VIP|Descarregar os meus dados|Eliminar este cartão VIP|Palavra-passe atual|Perderá definitivamente o perfil, pontos, carimbos e conversas deste local. Os pedidos concluídos serão desvinculados. Os outros cartões continuam ativos.|Confirmo a eliminação definitiva|Conclua primeiro os pedidos e prémios pendentes com o restaurante.|Verifique a palavra-passe e tente novamente.|Cartão eliminado|Cancelar|Proteja o ficheiro JSON. Contém dados pessoais, pedidos e conversas.|Tente mais tarde.',
 en:'My VIP data|Download my data|Delete this VIP card|Current password|Your profile, points, stamps and chats here will be permanently lost. Closed orders will be unlinked. Other cards stay active.|I confirm permanent deletion|Please settle open orders and rewards with the restaurant first.|Check your password and try again.|Card deleted|Cancel|Keep the JSON file safe. It contains personal data, orders and chats.|Try again later.',
 fr:'Mes données VIP|Télécharger mes données|Supprimer cette carte VIP|Mot de passe actuel|Votre profil, vos points, tampons et discussions ici seront définitivement perdus. Les commandes closes seront dissociées. Les autres cartes restent actives.|Je confirme la suppression définitive|Réglez les commandes et récompenses en cours avec le restaurant.|Vérifiez votre mot de passe et réessayez.|Carte supprimée|Annuler|Protégez le fichier JSON. Il contient des données personnelles, des commandes et des discussions.|Réessayez plus tard.',
 es:'Mis datos VIP|Descargar mis datos|Eliminar esta tarjeta VIP|Contraseña actual|Perderás para siempre tu perfil, puntos, sellos y chats de este local. Los pedidos cerrados se desvincularán. Las demás tarjetas seguirán activas.|Confirmo la eliminación definitiva|Finaliza primero los pedidos y premios pendientes con el restaurante.|Comprueba la contraseña e inténtalo de nuevo.|Tarjeta eliminada|Cancelar|Protege el archivo JSON. Contiene datos personales, pedidos y chats.|Inténtalo más tarde.',
 de:'Meine VIP-Daten|Meine Daten herunterladen|Diese VIP-Karte löschen|Aktuelles Passwort|Profil, Punkte, Stempel und Chats in diesem Lokal gehen endgültig verloren. Abgeschlossene Bestellungen werden von der Karte getrennt. Andere Karten bleiben aktiv.|Ich bestätige die endgültige Löschung|Kläre zuerst offene Bestellungen und Prämien mit dem Restaurant.|Passwort prüfen und erneut versuchen.|Karte gelöscht|Abbrechen|Schütze die JSON-Datei. Sie enthält persönliche Daten, Bestellungen und Chats.|Später erneut versuchen.',
 pl:'Moje dane VIP|Pobierz moje dane|Usuń tę kartę VIP|Obecne hasło|Trwale utracisz profil, punkty, pieczątki i czaty w tym lokalu. Zakończone zamówienia zostaną odłączone od karty. Pozostałe karty będą aktywne.|Potwierdzam trwałe usunięcie|Najpierw rozlicz otwarte zamówienia i nagrody z restauracją.|Sprawdź hasło i spróbuj ponownie.|Karta usunięta|Anuluj|Chroń plik JSON. Zawiera dane osobowe, zamówienia i czaty.|Spróbuj później.'
};
export default function VipPrivacy({client,venue,lang,onDeleted}){
 const t=(copy[lang]||copy.en).split('|');
 const [mode,choose]=useState(0);
 const [busy,lock]=useState(false);
 const [error,warn]=useState(0);
 const erase=mode===2;
 function reset(){choose(0);warn(0)}
 async function submit(e){
  e.preventDefault();
  if(busy)return;
  const form=e.currentTarget,fields=new FormData(form);
  form.reset();
  lock(true);warn(0);
  try{
   const response=await fetch('/api/db',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:erase?'vip_erase':'vip_export',rest:client.restaurant_id,id:client.id,
      password:fields.get('current'),confirm:fields.has('confirmErase')})});
   if(!response.ok)return warn(response.status===409?6:response.status===401?7:11);
   const {data}=await response.json();
   if(erase){
    if(!data?.deleted)return warn(11);
    onDeleted(t[8]);
    return;
   }
   const a=document.createElement('a');
   const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
   a.href=url;
   a.download='VIP-'+new Date().toISOString().slice(0,10)+'.json';
   document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   reset();
  }catch{warn(11)}finally{lock(false)}
 }
 return <details className="card-box vip-data" onToggle={e=>{if(!e.currentTarget.open&&!busy)reset()}}>
  <summary style={{fontWeight:700,paddingBlock:12}}>{t[0]}</summary>
  <div className="stack">
   <strong>{venue}</strong>
   {!mode?[1,2].map(n=><button type="button" className="btn-role" key={n} onClick={()=>choose(n)}>{t[n]}</button>):
    <form className="stack" onSubmit={submit}>
     <p>{t[erase?4:10]}</p>
     <label>{t[3]}<input name="current" type="password" autoComplete="current-password" maxLength={256} required disabled={busy}/></label>
     {erase&&<label className="alcohol-check"><input name="confirmErase" type="checkbox" required disabled={busy}/>{t[5]}</label>}
     {error!==0&&<strong role="alert">{t[error]}</strong>}
     <button type="submit" className="btn-dark" style={erase?{background:'#972f25'}:{}} disabled={busy}>{busy?'…':t[mode]}</button>
     <button type="button" className="btn-role" onClick={reset} disabled={busy}>{t[9]}</button>
    </form>}
  </div>
 </details>
}

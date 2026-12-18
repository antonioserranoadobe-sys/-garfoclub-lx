'use client';
import React,{useEffect,useState,useRef} from 'react';
import {Bell} from 'lucide-react';
import {action} from './db';
const labels={
 it:['Notifiche sul telefono','Ricevi avvisi di ordini e chat anche ad app chiusa. Nessuna pubblicità.','Attiva','Disattiva','Invia prova','Attive','Aggiungi TheYep alla schermata Home, poi aprila da lì.','Notifiche bloccate: controlla le impostazioni del telefono.','Richiesta non riuscita. Riprova.','Prova accettata dal servizio push. Controlla il telefono.','Non disponibili su questo dispositivo.'],
 pt:['Notificações no telemóvel','Recebe alertas de pedidos e chat mesmo com a app fechada. Sem publicidade.','Ativar','Desativar','Enviar teste','Ativas','Adiciona TheYep ao ecrã principal e abre a app por lá.','Notificações bloqueadas: verifica as definições.','Não foi possível. Tenta novamente.','Teste aceite pelo serviço push. Verifica o telemóvel.','Indisponíveis neste dispositivo.'],
 en:['Phone notifications','Get order and chat alerts even when the app is closed. No advertising.','Enable','Disable','Send test','Enabled','Add TheYep to your Home Screen, then open it there.','Notifications blocked: check your device settings.','Request failed. Try again.','Test accepted by the push service. Check your phone.','Unavailable on this device.'],
 es:['Notificaciones en el móvil','Recibe avisos de pedidos y chat incluso con la app cerrada. Sin publicidad.','Activar','Desactivar','Enviar prueba','Activas','Añade TheYep a la pantalla de inicio y ábrela desde allí.','Notificaciones bloqueadas: revisa los ajustes.','No se pudo completar. Inténtalo de nuevo.','Prueba aceptada por el servicio push. Revisa el móvil.','No disponibles en este dispositivo.'],
 fr:['Notifications sur le téléphone','Recevez les alertes de commandes et de chat même si l’app est fermée. Sans publicité.','Activer','Désactiver','Envoyer un test','Actives','Ajoutez TheYep à l’écran d’accueil et ouvrez-la depuis celui-ci.','Notifications bloquées : vérifiez les réglages.','Échec. Réessayez.','Test accepté par le service push. Vérifiez le téléphone.','Non disponibles sur cet appareil.'],
 de:['Handy-Benachrichtigungen','Bestell- und Chat-Hinweise auch bei geschlossener App. Keine Werbung.','Aktivieren','Deaktivieren','Test senden','Aktiv','TheYep zum Startbildschirm hinzufügen und dort öffnen.','Benachrichtigungen blockiert: Einstellungen prüfen.','Fehlgeschlagen. Bitte erneut versuchen.','Test vom Push-Dienst angenommen. Handy prüfen.','Auf diesem Gerät nicht verfügbar.'],
 pl:['Powiadomienia na telefonie','Otrzymuj alerty o zamówieniach i czacie nawet przy zamkniętej aplikacji. Bez reklam.','Włącz','Wyłącz','Wyślij test','Włączone','Dodaj TheYep do ekranu początkowego i uruchom stamtąd.','Powiadomienia zablokowane: sprawdź ustawienia.','Nie udało się. Spróbuj ponownie.','Test przyjęty przez usługę push. Sprawdź telefon.','Niedostępne na tym urządzeniu.']
};
const guidance={
 it:['Gestisci','Chiudi','Gli avvisi compaiono nel Centro Notifiche del telefono. Scorri dall’alto verso il basso.','Test inviato al servizio push. Controlla il Centro Notifiche: la ricezione sul telefono non è ancora confermata.'],
 pt:['Gerir','Fechar','Os avisos aparecem na Central de Notificações do telemóvel. Desliza de cima para baixo.','Teste enviado ao serviço push. Verifica a Central de Notificações: a receção no telemóvel ainda não foi confirmada.'],
 en:['Manage','Close','Alerts appear in your phone’s Notification Center. Swipe down from the top.','Test submitted to the push service. Check Notification Center: delivery to your phone is not yet confirmed.'],
 es:['Gestionar','Cerrar','Los avisos aparecen en el centro de notificaciones del móvil. Desliza desde arriba hacia abajo.','Prueba enviada al servicio push. Revisa el centro de notificaciones: la recepción en el teléfono aún no está confirmada.'],
 fr:['Gérer','Fermer','Les alertes apparaissent dans le Centre de notifications du téléphone. Balayez du haut vers le bas.','Test envoyé au service push. Consultez le Centre de notifications : la réception sur le téléphone n’est pas encore confirmée.'],
 de:['Verwalten','Schließen','Hinweise erscheinen in der Mitteilungszentrale des Handys. Wische von oben nach unten.','Test an den Push-Dienst gesendet. Prüfe die Mitteilungszentrale: der Empfang auf dem Handy ist noch nicht bestätigt.'],
 pl:['Zarządzaj','Zamknij','Alerty pojawiają się w centrum powiadomień telefonu. Przeciągnij palcem z góry w dół.','Test wysłany do usługi push. Sprawdź centrum powiadomień: odbiór na telefonie nie został jeszcze potwierdzony.']
};
const decode=key=>Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'=')),c=>c.charCodeAt(0));
const apple=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installed=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
export async function activePush(){
 try{return await (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription()}catch{return null}
}
export default function PushSettings({role,rest,qr,lang,embedded=false}){
 const t=labels[lang]||labels.en;
 const g=guidance[lang]||guidance.en;
 const [expanded,setExpanded]=useState(false);
 const [key,setKey]=useState(null),[state,setState]=useState('loading'),[enabled,setEnabled]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(null);
 const registration=useRef(null);
 const identity={role,rest,qr};
 useEffect(()=>{
   let active=true;
   async function load(){
     const answer=await action('push_config',identity);
     if(!active)return;
     if(!answer.data?.available){setState('hidden');return}
     if(apple()&&!installed()){setState('install');return}
     if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window)){
       setState('unsupported');return;
     }
     setKey(answer.data.key);
     try{
       await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'});
       const reg=await navigator.serviceWorker.ready;
       if(!active)return;
       registration.current=reg;
       const sub=await reg.pushManager.getSubscription();
       const status=sub?await action('push_status',{...identity,endpoint:sub.endpoint,lang}):null;
       if(!active)return;
       setEnabled(Boolean(status?.data?.enabled));
       setState(Notification.permission==='denied'?'denied':'ready');
     }catch{if(active)setState('unsupported')}
   }
   load();
   return()=>{active=false};
 },[role,rest,qr,lang]);
 useEffect(()=>{
   if(message!==9)return;
   const timer=setTimeout(()=>{setMessage(null);setExpanded(false)},12000);
   return()=>clearTimeout(timer);
 },[message]);
 async function change(){
   if(busy||!registration.current)return;
   setBusy(true);setMessage(null);
   try{
     if(enabled){
       const sub=await registration.current.pushManager.getSubscription();
       if(sub){
         const res=await action('push_disable',{...identity,endpoint:sub.endpoint});
         if(res.error)throw Error();
         setEnabled(false);
         await sub.unsubscribe();
       }else setEnabled(false);
     }else{
       // Permission and subscribe are invoked from an explicit tap.
       const permission=await Notification.requestPermission();
       if(permission!=='granted'){setState(permission==='denied'?'denied':'ready');return}
       let sub=await registration.current.pushManager.getSubscription();
       if(sub && sub.options.applicationServerKey &&
          String(new Uint8Array(sub.options.applicationServerKey))!==String(decode(key))){
         await sub.unsubscribe();sub=null;
       }
       if(!sub)sub=await registration.current.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(key)});
       const res=await action('push_subscribe',{...identity,lang,subscription:sub.toJSON()});
       if(!res.data?.enabled)throw Error();
       setEnabled(true);
       setExpanded(false);
     }
   }catch{setMessage(8)}finally{setBusy(false)}
 }
 async function test(){
   setBusy(true);setMessage(null);
   try{
     const sub=await registration.current.pushManager.getSubscription();
     if(!sub)throw Error();
     const res=await action('push_test',{...identity,endpoint:sub.endpoint});
     setMessage(res.data?.accepted?9:8);
   }catch{setMessage(8)}finally{setBusy(false)}
 }
 if(['loading','hidden'].includes(state))return null;
 const compact=enabled && state==='ready';
 return <section className={embedded?"stack":"card-box stack"} aria-label={t[0]} style={embedded?{gap:8,borderTop:"1px solid #D5E2DC",paddingTop:12,marginTop:8}:{gap:8}}>
   <div className="row-between" style={{gap:8}}>
     <strong style={{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap'}}>
       {!embedded&&<Bell size={18}/>} {t[0]}
       {compact&&<span role="status" style={{fontSize:12,color:'#355245',background:'#E6ECE8',padding:'3px 8px',borderRadius:12}}>{t[5]}</span>}
     </strong>
     {compact&&!embedded&&<button type="button" className="btn-dark" style={{fontSize:12,padding:'6px 10px'}} aria-expanded={expanded} disabled={busy}
       onClick={()=>{setExpanded(!expanded);setMessage(null)}}>{g[expanded?1:0]}</button>}
   </div>
   {compact&&<span style={{fontSize:12,color:'#4A5550'}}>{g[2]}</span>}
   {(embedded||!compact||expanded)&&<>
     {(!embedded||!compact)&&<span style={{fontSize:13}}>{t[1]}</span>}
     {state==='install'?<p>{t[6]}</p>:state==='unsupported'?<p>{t[10]}</p>:<>
       {state==='denied'&&<p>{t[7]}</p>}
       <button type="button" className="btn-qr" disabled={busy||(!enabled&&state==='denied')} onClick={change}>{t[enabled?3:2]}</button>
       {enabled&&state==='ready'&&<button type="button" className="btn-dark" disabled={busy} onClick={test}>{t[4]}</button>}
     </>}
     {message!==null&&<span role="status">{message===9?g[3]:t[message]}</span>}
   </>}
 </section>;
}

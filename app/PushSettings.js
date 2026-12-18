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
const decode=key=>Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'=')),c=>c.charCodeAt(0));
const apple=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installed=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
export async function activePush(){
 try{return await (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription()}catch{return null}
}
export default function PushSettings({role,rest,qr,lang}){
 const t=labels[lang]||labels.en;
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
 return <section className="card-box stack">
   <strong style={{display:'flex',gap:6,alignItems:'center'}}><Bell size={18}/>{t[0]}</strong>
   <span style={{fontSize:13}}>{t[1]}</span>
   {state==='install'?<p>{t[6]}</p>:state==='unsupported'?<p>{t[10]}</p>:<>
     {state==='denied'&&<p>{t[7]}</p>}
     {enabled&&<span role="status">{t[5]}</span>}
     <button type="button" className="btn-qr" disabled={busy||(!enabled&&state==='denied')} onClick={change}>{t[enabled?3:2]}</button>
     {enabled&&state==='ready'&&<button type="button" className="btn-dark" disabled={busy} onClick={test}>{t[4]}</button>}
   </>}
   {message!==null&&<span role="status">{t[message]}</span>}
 </section>;
}

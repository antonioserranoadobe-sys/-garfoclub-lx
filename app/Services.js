'use client';
import {useEffect,useRef,useState} from 'react';
import {AlcoholWindow,terms} from './TakeawayFields';
import {DeliveryForm,Breakdown} from './Delivery';
import {action} from './db';
import {orderTime} from './format.mjs';
import {copy} from './links.mjs';

export const fulfil={
 it:['Asporto e consegna','Ritiro','Consegna','In pausa','Attivo','Indirizzo completo di consegna','Orario stimato','Salva','Disponibilità aggiornata. Controlla prima di inviare.'],
 pt:['Levantamento e entrega','Levantamento','Entrega','Em pausa','Ativo','Morada completa de entrega','Hora prevista','Guardar','Disponibilidade atualizada. Verifique antes de enviar.'],
 en:['Pickup & delivery','Pickup','Delivery','Paused','Open','Full delivery address','Estimated time','Save','Availability changed. Review before sending.'],
 es:['Recogida y entrega','Recogida','Entrega','En pausa','Activo','Dirección completa de entrega','Hora estimada','Guardar','Disponibilidad actualizada. Revisa antes de enviar.'],
 fr:['Retrait et livraison','Retrait','Livraison','En pause','Ouvert','Adresse complète de livraison','Heure estimée','Enregistrer','Disponibilité modifiée. Vérifiez avant d’envoyer.'],
 de:['Abholung & Lieferung','Abholung','Lieferung','Pausiert','Aktiv','Vollständige Lieferadresse','Voraussichtliche Uhrzeit','Speichern','Verfügbarkeit geändert. Bitte vor dem Senden prüfen.'],
 pl:['Odbiór i dostawa','Odbiór','Dostawa','Wstrzymano','Aktywne','Pełny adres dostawy','Szacowany czas','Zapisz','Dostępność zmieniona. Sprawdź przed wysłaniem.']
};
const channels=['takeaway','delivery'];
export function useServices(rest,active=true){
 const [state,set]=useState(null);
 const [busy,lock]=useState(false);
 const serial=useRef(0);
 const saving=useRef(false);
 async function refresh(key,value){
   if(saving.current || !active || !rest)return;
   const seq=++serial.current;
   if(key){saving.current=true;lock(true)}
   const {data}=await action(key==='alcohol'?'set_alcohol':key==='rules'?'set_delivery_rules':key?'set_service':'services',{rest,key,value});
   if(key){saving.current=false;lock(false)}
   if(seq===serial.current)set({rest,data});
   return !!data;
 }
 useEffect(()=>{
   if(!active)return;
   const poll=()=>{if(!document.hidden)refresh()};
   poll();
   const timer=setInterval(poll,5000);
   document.addEventListener('visibilitychange',poll);
   return ()=>{serial.current++;clearInterval(timer);document.removeEventListener('visibilitychange',poll)};
 },[rest,active]);
 return {settings:state?.rest===rest?state?.data:undefined,busy,refresh};
}
export function ServicePanel({rest,lang}){
 const {settings:s,busy,refresh}=useServices(rest);
 const t=fulfil[lang];
 async function change(key,value){
   const ok=await refresh(key,value);
   if(!ok)alert(copy[lang][8]);
   return ok;
 }
 return <section className="card-box stack">
   <strong>{t[0]}</strong>
   {!s?(s===undefined?'…':copy[lang][8]):channels.map((name,i)=>{
     const open=s[name+'_open'], minutes=name+'_minutes';
     return <div key={name} className="stack" style={{gap:6}}>
       <button type="button" className={open?'btn-dark':'btn-role'} role="switch" aria-checked={open}
         disabled={busy} onClick={()=>change(name+'_open',!open)}>
         {t[i+1]} · {open?t[4]:t[3]}
       </button>
       <form className="service-row" onSubmit={e=>{e.preventDefault();change(minutes,Number(e.target.elements.delay.value))}}>
         <label>{t[i+1]} (min)<input key={s[minutes]} name="delay" type="number" min="1" max="360" required
           disabled={busy} defaultValue={s[minutes]}/></label>
         <button className="btn-role" disabled={busy}>{t[7]}</button>
       </form>
     </div>
   })}
   {s && <AlcoholWindow s={s} lang={lang} busy={busy} save={change} submitLabel={t[7]}/>}
   {s && <DeliveryForm s={s} lang={lang} busy={busy} save={change} submitLabel={t[7]}/>}
 </section>
}
export function ServiceChoice({lang,settings:s,choice,choose,busy,address,edit}){
 const t=fulfil[lang];
 return <>
  <div className="service-row">{channels.map((name,i)=>
    <button type="button" className="cart-toggle" key={name} disabled={busy||!s?.[name+'_open']}
      aria-pressed={name===choice} onClick={()=>choose(name)}>
      {t[i+1]} · {s?.[name+'_open']?s[name+'_minutes']+' min':s?t[3]:'…'}
    </button>)}</div>
  {choice==='delivery' && <label>{t[5]}<input autoComplete="street-address" value={address} disabled={busy}
     required minLength={5} maxLength={250} onChange={e=>edit(e.target.value)}/></label>}
 </>
}
export function Estimate({order,lang}){
 if(!order.estimated_at)return null;
 return <div style={{overflowWrap:'anywhere'}}>
   <strong>{fulfil[lang][6]} · {orderTime(order.estimated_at,lang,true)}</strong>
   {order.contains_alcohol && <div>{terms[lang][2]}</div>}
   {order.delivery_fee!=null && <Breakdown lang={lang} fee={order.delivery_fee} total={Math.round(order.price*100)}/>}
   {order.delivery_postal && <div>{order.delivery_postal}</div>}
   {order.delivery_address && <div>{order.delivery_address}</div>}
 </div>
}

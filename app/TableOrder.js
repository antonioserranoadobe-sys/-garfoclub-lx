'use client';
import {useState,useRef} from 'react';
import {published,priceFor,executive} from './catalogue.mjs';
import {euro} from './format.mjs';
import {bookingText} from './Reservations';
const labels={
 it:['Aggiungi ordinazione','Cerca piatto','Note per la cucina','Invia ordine','Ordine inviato','Invio non riuscito. Riprova.','Nessun prodotto disponibile','Annulla'],
 en:['Add order','Search dish','Kitchen notes','Send order','Order sent','Could not send. Retry.','No available products','Cancel'],
 pt:['Adicionar pedido','Procurar prato','Notas para a cozinha','Enviar pedido','Pedido enviado','Não foi possível enviar. Tenta novamente.','Sem produtos disponíveis','Cancelar'],
 es:['Añadir pedido','Buscar plato','Notas para cocina','Enviar pedido','Pedido enviado','No se pudo enviar. Reintenta.','Sin productos disponibles','Cancelar'],
 fr:['Ajouter une commande','Chercher un plat','Notes cuisine','Envoyer','Commande envoyée','Échec. Réessayez.','Aucun produit disponible','Annuler'],
 de:['Bestellung hinzufügen','Gericht suchen','Küchennotizen','Bestellung senden','Bestellung gesendet','Senden fehlgeschlagen. Erneut versuchen.','Keine verfügbaren Produkte','Abbrechen'],
 pl:['Dodaj zamówienie','Szukaj dania','Uwagi dla kuchni','Wyślij zamówienie','Zamówienie wysłane','Nie udało się wysłać. Spróbuj ponownie.','Brak dostępnych produktów','Anuluj']
};
export default function TableOrder({rest,table,items,lang,onSent}){
 const w=labels[lang]||labels.en;
 const [open,setOpen]=useState(false),[search,setSearch]=useState(''),[cart,setCart]=useState({}),[notes,setNotes]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [execQty,setExecQty]=useState(0),[choices,setChoices]=useState([]);
 const lunch=executive(items);
 const mealChoices=lunch?.choices.filter((_,i)=>i<3||lunch.choices[3].length).map((options,i)=>options.includes(choices[i])?choices[i]:options[0])||[];
 const meal=execQty&&lunch?{choices:mealChoices,qty:execQty}:undefined;
 const pending=useRef(new Map()),lock=useRef(false);
 const menu=items.filter(i=>published(i,'room')&&!['bonus','lunch_today'].includes(i.category));
 const lines=Object.entries(cart).filter(([id,qty])=>qty>0).map(([id,qty])=>({id,qty}));
 const valid=lines.every(l=>menu.some(i=>i.id===l.id))&&(!execQty||Boolean(meal));
 const total=lines.reduce((n,l)=>n+Math.round(priceFor(menu.find(i=>i.id===l.id)||{price:0},'room')*100)*l.qty,0)+(meal?Math.round(Number(lunch.price)*100)*meal.qty:0);
 const change=(id,d)=>setCart(c=>({...c,[id]:Math.max(0,Math.min(99,(c[id]||0)+d))}));
 async function send(){
  if(lock.current||(!lines.length&&!meal)||!valid)return;
  lock.current=true;setBusy(true);setNotice('');
  const key=JSON.stringify([rest,table,lines,notes.trim(),meal]);
  try{
   if(!pending.current.has(key))pending.current.set(key,crypto.randomUUID());
   const res=await fetch('/api/db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'staff_table_order',rest,order:{table_number:table,lines,notes:notes.trim(),quoted_total:total,request_id:pending.current.get(key),executive:meal}})});
   const json=await res.json();
   if(!res.ok||json.error||!json.data?.id)throw Error();
   pending.current.delete(key);setCart({});setNotes('');setExecQty(0);setChoices([]);setOpen(false);setNotice(w[4]);
   try{await onSent?.();}catch{}
  }catch{setNotice(w[5]);}finally{lock.current=false;setBusy(false)}
 }
 return <div className="stack">
  {notice&&<small role="status">{notice}</small>}
  <button type="button" className="btn-dark" disabled={busy} onClick={()=>setOpen(!open)}>{open?w[7]:'＋ '+w[0]}</button>
  {open&&<>
   <input type="search" placeholder={w[1]} value={search} onChange={e=>setSearch(e.target.value)}/>
   {!menu.length&&<small>{w[6]}</small>}
   <div className="stack" style={{maxHeight:240,overflowY:'auto'}}>
    {menu.filter(i=>cart[i.id]||i.title.toLowerCase().includes(search.toLowerCase())).map(i=><div key={i.id} className="row-between">
     <span>{i.title} · {euro(priceFor(i,'room'),lang)}</span>
     <div style={{display:'flex',gap:6,alignItems:'center'}}><button type="button" disabled={busy||!cart[i.id]} className="btn-role" aria-label={'− '+i.title} onClick={()=>change(i.id,-1)}>−</button><strong>{cart[i.id]||0}</strong><button type="button" disabled={busy||cart[i.id]>=99} className="btn-dark" aria-label={'+ '+i.title} onClick={()=>change(i.id,1)}>+</button></div>
    </div>)}
   </div>
   {lunch&&<details className="card-box stack">
    <summary>Executive · {euro(lunch.price,lang)}</summary>
    {mealChoices.map((choice,i)=><select key={i} aria-label={['1','2','3','4'][i]+' · Executive'} value={choice} disabled={busy} onChange={e=>setChoices(()=>mealChoices.map((v,k)=>k===i?e.target.value:v))}>{lunch.choices[i].map(option=><option key={option}>{option}</option>)}</select>)}
    <label>{bookingText(lang)[4]} <input aria-label={bookingText(lang)[4]} type="number" min="0" max="99" value={execQty} disabled={busy} onChange={e=>setExecQty(Math.max(0,Math.min(99,Math.trunc(Number(e.target.value)||0))))}/></label>
   </details>}
   <textarea maxLength={500} placeholder={w[2]} value={notes} onChange={e=>setNotes(e.target.value)} disabled={busy}/>
   <button type="button" className="btn-qr" disabled={busy||!valid||(!lines.length&&!meal)} onClick={send}>{w[3]} · {euro(total/100,lang)}</button>
  </>}
 </div>;
}

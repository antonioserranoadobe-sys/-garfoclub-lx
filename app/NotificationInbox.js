'use client';
import React,{useEffect,useRef,useState} from 'react';
import {Bell,ChevronDown,ChevronUp,CheckCheck} from 'lucide-react';
import {action} from './db';
import {payload} from './api/push/messages.mjs';

const words={
 it:['Notifiche','Segna tutte come lette','Nessuna notifica','Nuova','Impossibile caricare le notifiche. Riprova.','Riprova','Apri','Leggi prima le notifiche nuove. Sono mostrati fino a 100 avvisi.'],
 pt:['Notificações','Marcar todas como lidas','Sem notificações','Nova','Não foi possível carregar as notificações. Tenta novamente.','Tentar novamente','Abrir','As novas notificações aparecem primeiro. Até 100 avisos.'],
 en:['Notifications','Mark all as read','No notifications','New','Could not load notifications. Try again.','Retry','Open','New notifications first. Up to 100 alerts.'],
 es:['Notificaciones','Marcar todas como leídas','Sin notificaciones','Nueva','No se pudieron cargar las notificaciones. Inténtalo de nuevo.','Reintentar','Abrir','Primero las nuevas notificaciones. Hasta 100 avisos.'],
 fr:['Notifications','Tout marquer comme lu','Aucune notification','Nouvelle','Impossible de charger les notifications. Réessayez.','Réessayer','Ouvrir','Les nouvelles notifications en premier. Jusqu’à 100 alertes.'],
 de:['Mitteilungen','Alle als gelesen markieren','Keine Mitteilungen','Neu','Mitteilungen konnten nicht geladen werden. Erneut versuchen.','Erneut versuchen','Öffnen','Neue Mitteilungen zuerst. Bis zu 100 Hinweise.'],
 pl:['Powiadomienia','Oznacz wszystkie jako przeczytane','Brak powiadomień','Nowe','Nie udało się wczytać powiadomień. Spróbuj ponownie.','Spróbuj ponownie','Otwórz','Najpierw nowe powiadomienia. Do 100 alertów.']
};
export default function NotificationInbox({role,rest,qr,lang,onNavigate,children}){
 const t=words[lang]||words.en;
 const [open,setOpen]=useState(false),[data,setData]=useState(null),[error,setError]=useState(false),[busy,setBusy]=useState(false);
 const mounted=useRef(false),loading=useRef(false),writing=useRef(false),revision=useRef(0);
 const identity={role,rest,qr};
 async function refresh(){
   if(!mounted.current||loading.current||writing.current)return;
   loading.current=true;
   const version=revision.current;
   try{
     const answer=await action('inbox_list',identity);
     if(!mounted.current||writing.current||version!==revision.current)return;
     if(!answer.data||!Array.isArray(answer.data.rows)){setError(true);return}
     setData(answer.data);setError(false);
   }catch{if(mounted.current)setError(true)}
   finally{loading.current=false}
 }
 useEffect(()=>{
   mounted.current=true;
   refresh();
   const reload=()=>{if(!document.hidden)refresh()};
   const timer=setInterval(reload,15000);
   document.addEventListener('visibilitychange',reload);
   window.addEventListener('focus',reload);
   return()=>{mounted.current=false;clearInterval(timer);document.removeEventListener('visibilitychange',reload);window.removeEventListener('focus',reload)};
 },[role,rest,qr]);
 async function mark(row){
   if(writing.current)return;
   writing.current=true;revision.current++;setBusy(true);setError(false);
   try{
     if(!row||!row.read_at){
       const answer=await action(row?'inbox_read':'inbox_read_all',{...identity,...(row?{id:row.id}:{})});
       if(!answer.data?.ok)throw Error();
     }
     if(!mounted.current)return;
     setData(prev=>prev?{unread:row?Math.max(0,prev.unread-(row.read_at?0:1)):0,
       rows:prev.rows.map(n=>!row||n.id===row.id?{...n,read_at:n.read_at||new Date().toISOString()}:n)}:prev);
     if(row){setOpen(false);onNavigate(row.kind.startsWith('reservation_')?'reservations':row.kind==='message'?'chat':'orders')}
   }catch{if(mounted.current)setError(true)}
   finally{writing.current=false;if(mounted.current){setBusy(false);refresh()}}
 }
 return <section className="card-box stack" style={{gap:8}}>
   <button type="button" className="row-between" style={{width:'100%',background:'transparent',color:'#1C2420',padding:0,textAlign:'left'}}
      aria-expanded={open} onClick={()=>{setOpen(!open);if(!open)refresh()}}>
     <span style={{display:'flex',gap:8,alignItems:'center',fontWeight:800}}><Bell size={20}/>{t[0]}
       {!!data?.unread&&<span style={{background:'#9A4E36',color:'#fff',borderRadius:99,padding:'2px 8px',fontSize:12}}>{data.unread>=100?'99+':data.unread}</span>}
     </span>
     {open?<ChevronUp size={18}/>:<ChevronDown size={18}/>}
   </button>
   {open&&<>
     {!!data?.unread&&<button type="button" className="btn-qr" disabled={busy} onClick={()=>mark(null)}><CheckCheck size={16}/> {t[1]}</button>}
     {error&&<div role="status" className="stack"><span>{t[4]}</span><button type="button" className="btn-qr" onClick={refresh}>{t[5]}</button></div>}
     {data?.rows.length===0&&<span style={{fontSize:13}}>{t[2]}</span>}
     {data?.rows.length>0&&<span style={{fontSize:12,color:'#4A5550'}}>{t[7]}</span>}
     <div style={{maxHeight:420,overflowY:'auto',display:'flex',flexDirection:'column',gap:6}}>
       {data?.rows.map(row=><button type="button" key={row.id} disabled={busy} onClick={()=>mark(row)}
         style={{textAlign:'left',padding:12,borderRadius:10,border:'1px solid #D5E2DC',background:row.read_at?'#fff':'#EBF2EE',color:'#1C2420'}}>
           <div className="row-between" style={{gap:6,alignItems:'flex-start'}}>
             <strong style={{fontSize:13}}>{payload(row.kind,lang,role,rest).body}</strong>
             {!row.read_at&&<span style={{fontSize:11,fontWeight:700,color:'#355245'}}>{t[3]}</span>}
           </div>
           <div className="row-between" style={{fontSize:11,opacity:.8,marginTop:4}}>
             <time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString(lang,{dateStyle:'short',timeStyle:'short'})}</time><span>{t[6]} ›</span>
           </div>
        </button>)}
     </div>
   </>}
   {children&&<div hidden={!open} style={{display:open?'block':'none'}}>{children}</div>}
 </section>;
}


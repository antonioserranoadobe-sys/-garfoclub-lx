'use client';
import React,{useEffect,useState} from 'react';
import {CalendarDays,ArrowLeft} from 'lucide-react';
const words={
it:['Prenota un tavolo','Prenotazioni','Le mie prenotazioni','Data','Persone','Orario','Invia richiesta','In attesa','Confermata','Rifiutata','Annullata','Annulla','Conferma','Rifiuta','Disponibilità','Attiva prenotazioni','Fuso orario','Giorni di apertura','Pranzo / Aperitivo','Cena','Capienza (posti)','Durata (minuti)','Salva','Nessun orario disponibile','Nessuna prenotazione','Seleziona tavolo','Operazione non riuscita. Aggiorna e riprova.','Indietro','Prenotazioni non attive','Accedi o attiva la Carta VIP per prenotare.','Aggiorna','Richiesta inviata: attendi conferma.'],
pt:['Reservar mesa','Reservas','As minhas reservas','Data','Pessoas','Hora','Enviar pedido','Pendente','Confirmada','Recusada','Cancelada','Cancelar','Confirmar','Recusar','Disponibilidade','Ativar reservas','Fuso horário','Dias de abertura','Almoço / Aperitivo','Jantar','Capacidade (lugares)','Duração (minutos)','Guardar','Sem horários disponíveis','Sem reservas','Selecionar mesa','Não foi possível. Atualiza e tenta novamente.','Voltar','Reservas desativadas','Entra ou ativa o Cartão VIP para reservar.','Atualizar','Pedido enviado: aguarda confirmação.'],
en:['Book a table','Reservations','My reservations','Date','Guests','Time','Send request','Pending','Confirmed','Declined','Cancelled','Cancel','Confirm','Decline','Availability','Enable reservations','Time zone','Opening days','Lunch / Aperitif','Dinner','Capacity (seats)','Duration (minutes)','Save','No available times','No reservations','Select table','Unable to complete. Refresh and retry.','Back','Reservations disabled','Sign in or activate your VIP Card to book.','Refresh','Request sent: await confirmation.'],
es:['Reservar mesa','Reservas','Mis reservas','Fecha','Personas','Hora','Enviar solicitud','Pendiente','Confirmada','Rechazada','Cancelada','Cancelar','Confirmar','Rechazar','Disponibilidad','Activar reservas','Zona horaria','Días de apertura','Almuerzo / Aperitivo','Cena','Capacidad (plazas)','Duración (minutos)','Guardar','Sin horarios disponibles','Sin reservas','Elegir mesa','No se pudo completar. Actualiza e inténtalo.','Volver','Reservas desactivadas','Accede o activa tu tarjeta VIP para reservar.','Actualizar','Solicitud enviada: espera confirmación.'],
fr:['Réserver une table','Réservations','Mes réservations','Date','Personnes','Heure','Envoyer la demande','En attente','Confirmée','Refusée','Annulée','Annuler','Confirmer','Refuser','Disponibilité','Activer les réservations','Fuseau horaire','Jours d’ouverture','Déjeuner / Apéritif','Dîner','Capacité (places)','Durée (minutes)','Enregistrer','Aucun horaire disponible','Aucune réservation','Choisir une table','Échec. Actualisez et réessayez.','Retour','Réservations désactivées','Connectez-vous ou activez votre Carte VIP.','Actualiser','Demande envoyée : attendez la confirmation.'],
de:['Tisch reservieren','Reservierungen','Meine Reservierungen','Datum','Personen','Uhrzeit','Anfrage senden','Ausstehend','Bestätigt','Abgelehnt','Storniert','Stornieren','Bestätigen','Ablehnen','Verfügbarkeit','Reservierungen aktivieren','Zeitzone','Öffnungstage','Mittag / Aperitif','Abendessen','Kapazität (Plätze)','Dauer (Minuten)','Speichern','Keine freien Zeiten','Keine Reservierungen','Tisch auswählen','Fehlgeschlagen. Aktualisieren und erneut versuchen.','Zurück','Reservierungen deaktiviert','Anmelden oder VIP-Karte aktivieren.','Aktualisieren','Anfrage gesendet: Bestätigung abwarten.'],
pl:['Zarezerwuj stolik','Rezerwacje','Moje rezerwacje','Data','Osoby','Godzina','Wyślij prośbę','Oczekująca','Potwierdzona','Odrzucona','Anulowana','Anuluj','Potwierdź','Odrzuć','Dostępność','Włącz rezerwacje','Strefa czasowa','Dni otwarcia','Obiad / Aperitif','Kolacja','Liczba miejsc','Czas (minuty)','Zapisz','Brak wolnych godzin','Brak rezerwacji','Wybierz stolik','Nie udało się. Odśwież i spróbuj ponownie.','Wstecz','Rezerwacje wyłączone','Zaloguj się lub aktywuj kartę VIP.','Odśwież','Prośba wysłana: czekaj na potwierdzenie.']
};
const agendaText={
 it:['Agenda del giorno','Nuova prenotazione manuale','Nome prenotazione','Orari per giorno della settimana','Chiuso','Prenotazione registrata','Apertura','Chiusura','La data filtra le prenotazioni del giorno. Le richieste future in attesa restano visibili.'],
 en:['Daily agenda','New manual reservation','Booking name','Hours by day of week','Closed','Reservation saved','Opening','Closing','The date filters the daily agenda. Future pending requests remain visible.'],
 pt:['Agenda do dia','Nova reserva manual','Nome da reserva','Horários por dia da semana','Fechado','Reserva registada','Abertura','Fecho','A data filtra a agenda diária. Os pedidos futuros pendentes continuam visíveis.'],
 es:['Agenda del día','Nueva reserva manual','Nombre de la reserva','Horario por día de la semana','Cerrado','Reserva registrada','Apertura','Cierre','La fecha filtra la agenda del día. Las solicitudes futuras pendientes siguen visibles.'],
 fr:['Agenda du jour','Nouvelle réservation manuelle','Nom de réservation','Horaires par jour de la semaine','Fermé','Réservation enregistrée','Ouverture','Fermeture','La date filtre les réservations du jour. Les demandes futures en attente restent visibles.'],
 de:['Tagesagenda','Neue manuelle Reservierung','Reservierungsname','Zeiten pro Wochentag','Geschlossen','Reservierung gespeichert','Öffnung','Schließung','Das Datum filtert die Tagesagenda. Zukünftige offene Anfragen bleiben sichtbar.'],
 pl:['Agenda dnia','Nowa rezerwacja ręczna','Nazwa rezerwacji','Godziny według dnia tygodnia','Zamknięte','Rezerwacja zapisana','Otwarcie','Zamknięcie','Data filtruje agendę dnia. Przyszłe oczekujące prośby pozostają widoczne.']
};
const weekFrom=s=>s.weekly||Array.from({length:7},(_,d)=>s.days.includes(d)?[s.lunch_start,s.lunch_end,s.dinner_start,s.dinner_end]:null);
export const bookingText=lang=>words[lang]||words.en;
export async function bookingCall(action,rest,args={}){
 const res=await fetch('/api/db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,rest,...args})});
 const json=await res.json(); if(!res.ok||json.error)throw Error('booking'); return json.data;
}
const fmt=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const localDay=tz=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const states={pending:7,confirmed:8,rejected:9,cancelled:10};
export function bookingTables(rest){
 try{const x=JSON.parse(localStorage.getItem('theyep_floor_'+rest)||'null');if(Array.isArray(x)&&x.length)return x.filter(t=>Array.isArray(t.members)&&t.members.length);}catch{}
 return Array.from({length:15},(_,i)=>({id:String(i+1),label:String(i+1),members:[String(i+1)]}));
}
export function BookingButton({lang,merchant=false,onClick}){
 const w=bookingText(lang);return <button type="button" className="btn-qr" style={{width:'100%',justifyContent:'center',padding:12,marginBottom:10}} onClick={onClick}><CalendarDays size={18}/>{w[merchant?1:0]}</button>;
}
export default function Reservations({rest,lang,merchant=false,onBack}){
 const w=bookingText(lang),a=agendaText[lang]||agendaText.en;
 const [guest,setGuest]=useState(''),[manualTable,setManualTable]=useState('');
 const [cfg,setCfg]=useState(null),[day,setDay]=useState(''),[party,setParty]=useState(2),[minute,setMinute]=useState(''),[slots,setSlots]=useState([]),[rows,setRows]=useState([]),[table,setTable]=useState({}),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[tables,setTables]=useState([]);
 const reload=async()=>{if(!day)return;setRows(await bookingCall('booking_list',rest,{day,pending:merchant}));};
 useEffect(()=>{let active=true;bookingCall('booking_config',rest).then(s=>{if(active){setCfg({...s,weekly:weekFrom(s)});setDay(localDay(s.timezone));setTables(bookingTables(rest));}}).catch(()=>active&&setError(w[26]));return()=>{active=false};},[rest]);
 useEffect(()=>{if(!day)return;let active=true;const load=()=>bookingCall('booking_list',rest,{day,pending:merchant}).then(x=>active&&setRows(x)).catch(()=>active&&setError(w[26]));load();const timer=setInterval(load,10000);return()=>{active=false;clearInterval(timer)};},[rest,day]);
 useEffect(()=>{setMinute('');setSlots([]);if(!day||!cfg?.enabled||cfg.locked)return;let active=true;bookingCall('booking_slots',rest,{day,party}).then(x=>active&&setSlots(x)).catch(()=>active&&setError(w[26]));return()=>{active=false};},[rest,day,party,cfg?.enabled,merchant]);
 const run=async(action,args)=>{setBusy(true);setError('');setNotice('');try{await bookingCall(action,rest,args);await reload();if(action==='booking_save'){setNotice('✓ '+w[22]);setMinute('');setSlots(cfg.enabled?await bookingCall('booking_slots',rest,{day,party}):[]);}if(action==='booking_request'||action==='booking_manual'){setNotice(action==='booking_manual'?a[5]:w[31]);if(action==='booking_manual'){setGuest('');setManualTable('');}setMinute('');setSlots(await bookingCall('booking_slots',rest,{day,party}));}}catch{setError(w[26]);}finally{setBusy(false);}};
 const decide=(row,decision)=>{const picked=tables.find(t=>t.id===table[row.id]);if(decision==='cancelled'&&!window.confirm(w[11]+'?'))return;run('booking_decide',{id:row.id,decision,ids:picked?.members||[],label:picked?String(picked.label):''});};
 const update=(k,v)=>setCfg(s=>({...s,[k]:v}));
 const week=cfg?weekFrom(cfg):[];
 const setWeek=(d,value)=>update('weekly',week.map((v,i)=>i===d?value:v));
 const timeOptions=Array.from({length:49},(_,i)=>i*30);
 const reservationList=<>
 <div className="row-between"><strong>{w[merchant?1:2]}</strong><button type="button" className="btn-qr" onClick={()=>reload().catch(()=>setError(w[26]))}>{w[30]}</button></div>
 {!rows.length&&<p>{w[24]}</p>}
 {rows.map(r=><div key={r.id} className="card-box stack"><div className="row-between"><strong>{r.service_date} · {fmt(r.service_minute)} · {r.party} {w[4]}</strong><span className="pill-pts">{w[states[r.status]]}</span></div>
 {merchant&&<strong>{r.clients?.full_name||r.guest_name||'—'} {r.table_label?' · '+r.table_label:''}</strong>}
 {merchant&&r.status==='pending'&&Date.parse(r.start_at)>Date.now()&&<><select value={table[r.id]||''} onChange={e=>setTable(v=>({...v,[r.id]:e.target.value}))}><option value="">{w[25]}</option>{tables.map(t=><option value={t.id} key={t.id}>{t.label} ({t.members.join(' + ')})</option>)}</select><div style={{display:'flex',gap:8}}><button className="btn-dark" disabled={busy||!table[r.id]} onClick={()=>decide(r,'confirmed')}>{w[12]}</button><button className="btn-qr" disabled={busy} onClick={()=>decide(r,'rejected')}>{w[13]}</button></div></>}
 {['pending','confirmed'].includes(r.status)&&Date.parse(r.start_at)>Date.now()&&<button className="btn-qr" disabled={busy} onClick={()=>decide(r,'cancelled')}>{w[11]}</button>}
 </div>)}
 </>;
 return <div className="stack" style={{gap:12}}>
 <button type="button" onClick={onBack} className="btn-role" style={{alignSelf:"flex-start",display:"inline-flex",alignItems:"center",gap:6,padding:"8px 12px",fontSize:13}}><ArrowLeft size={16}/>{w[27]}</button>
 <h2>{w[merchant?1:0]}</h2>
 {error&&<p role="alert" style={{color:'#a83232'}}>{error}</p>}{notice&&<p role="status">{notice}</p>}
 {merchant&&cfg&&!cfg.locked&&<details className="card-box"><summary><strong>{w[14]}</strong></summary><form className="stack" onSubmit={e=>{e.preventDefault();run('booking_save',{settings:cfg});}}>
 <label><input type="checkbox" checked={cfg.enabled} onChange={e=>update('enabled',e.target.checked)}/> {w[15]}</label>
 <label>{w[16]}<select value={cfg.timezone} onChange={e=>update('timezone',e.target.value)}>{['Lisbon','Rome','Madrid','Paris','Berlin','Warsaw','London'].map(city=><option key={city} value={'Europe/'+city}>{city}</option>)}</select></label>
 <strong>{a[3]}</strong>
 {[1,2,3,4,5,6,0].map(d=><details key={d} style={{padding:8,border:'1px solid #d5dfd9',borderRadius:8}}>
  <summary>{new Intl.DateTimeFormat(lang,{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,0,4+d)))} · {week[d] ? fmt(week[d][0])+'–'+fmt(week[d][1])+' / '+fmt(week[d][2])+'–'+fmt(week[d][3]):a[4]}</summary>
  <label><input type="checkbox" checked={!week[d]} onChange={e=>setWeek(d,e.target.checked?null:[720,900,1140,1320])}/> {a[4]}</label>
  {week[d]&&['lunch','dinner'].map((k,i)=><div key={k}><strong>{w[18+i]}</strong><div style={{display:'flex',gap:8}}>{[0,1].map(j=><label key={j} style={{flex:1}}>{a[6+j]}<select value={week[d][i*2+j]} onChange={e=>setWeek(d,week[d].map((n,k)=>k===i*2+j?Number(e.target.value):n))}>{timeOptions.map(n=><option key={n} value={n}>{fmt(n)}</option>)}</select></label>)}</div></div>)}
 </details>)}
 <label>{w[20]}<input type="number" min="1" max="500" required value={cfg.capacity} onChange={e=>update('capacity',Number(e.target.value))}/></label>
 <label>{w[21]}<select value={cfg.duration} onChange={e=>update('duration',Number(e.target.value))}>{[30,60,90,120,150,180].map(n=><option key={n}>{n}</option>)}</select></label><button className="btn-dark" disabled={busy}>{w[22]}</button></form></details>}
 {!merchant&&reservationList}
 {!merchant&&cfg&&!cfg.enabled&&<p>{w[28]}</p>}
 {(merchant||cfg?.enabled)&&<form className="card-box stack" onSubmit={e=>{e.preventDefault();if(!merchant&&minute!=='')run('booking_request',{day,party,minute:Number(minute)});}}>
 <label>{merchant?a[0]:w[3]}<input type="date" required value={day} min={!merchant?localDay(cfg?.timezone||'Europe/Lisbon'):undefined} onChange={e=>setDay(e.target.value)}/></label>
 {merchant&&<small>{a[8]}</small>}
 {!merchant&&<><label>{w[4]}<select value={party} onChange={e=>setParty(Number(e.target.value))}>{Array.from({length:20},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label><label>{w[5]}<select required value={minute} onChange={e=>setMinute(e.target.value)}><option value="">{slots.length?'—':w[23]}</option>{slots.map(s=><option key={s.minute} value={s.minute}>{fmt(s.minute)}</option>)}</select></label><button className="btn-dark" disabled={busy||minute===''}>{w[6]}</button></>}
 </form>}
 {merchant&&cfg?.enabled&&!cfg.locked&&<details className="card-box"><summary><strong>＋ {a[1]}</strong></summary><form className="stack" onSubmit={e=>{e.preventDefault();const picked=tables.find(t=>t.id===manualTable);if(picked&&minute!=='')run('booking_manual',{day,party,minute:Number(minute),guest,ids:picked.members,label:String(picked.label)});}}>
  <label>{a[2]}<input required maxLength={100} value={guest} onChange={e=>setGuest(e.target.value)}/></label>
  <label>{w[4]}<select value={party} onChange={e=>setParty(Number(e.target.value))}>{Array.from({length:20},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
  <label>{w[5]}<select required value={minute} onChange={e=>setMinute(e.target.value)}><option value="">{slots.length?'—':w[23]}</option>{slots.map(s=><option key={s.minute} value={s.minute}>{fmt(s.minute)}</option>)}</select></label>
  <label>{w[25]}<select required value={manualTable} onChange={e=>setManualTable(e.target.value)}><option value="">—</option>{tables.map(t=><option value={t.id} key={t.id}>{t.label}</option>)}</select></label>
  <button className="btn-dark" disabled={busy||!guest.trim()||minute===''||!manualTable}>{w[22]}</button>
 </form></details>}
 {merchant&&reservationList}
 </div>;
}


'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Store, Camera, MessageCircle, QrCode, Copy, HelpCircle, ShoppingBag, Check, Archive, Volume2, VolumeX } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from './db';
import { QrScanner } from './Scanner';
import { MerchantForms, ChatBox } from './MerchantExtra';

export { ChatBox };
const SUPPORT_WA = '351920304228';

const MV_TEXT = {
  en: {
    invalidWa: 'Invalid WhatsApp number', notFound: 'Client not found: ',
    ptsAdded: 'points added to', freeLunch: '6th Free Lunch redeemed!', lunchStamp: 'Lunch stamp',
    hideQr: 'Hide QR', showQr: 'Show QR', trainTitle: '15 min Training:', trainSub: 'Need setup help?',
    qrTableTitle: '1. Tables & Social Media QR Code', tableNumPh: 'Optional Table # (e.g. 5 or Terrace)',
    copyLink: 'Copy Client Link', linkCopied: 'Link copied!',
    qrStaffTitle: '2. Cashier QR Pass —', qrStaffSub: 'Save to open cashier with PIN',
    closeCam: 'Close Camera', scanClient: 'Scan Client QR', selectClient: 'Select client',
    pts: 'Points', lunches: 'Lunches', addPts: '+ Points', addLunch: '+ Lunch',
    waTitle: 'WhatsApp Birthdays & Segments', allClients: 'All Clients', bdayToday: '🎂 Birthdays Today',
    segLunch: '🥗 Lunch', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Dinner', openChat: 'Open Chat',
    sendWaBtn: 'Send on WhatsApp',
    defaultWa: 'Hi! We have a special offer for you at',
    ordersTitle: 'Today Orders (24h)', noOrders: 'No orders in the last 24h.',
    markDone: 'Complete', completed: 'Completed', archiveBtn: 'Archive',
    myLocations: 'My Restaurants', soundOn: 'Sound ON', soundOff: 'Sound OFF'
  },
  pt: {
    invalidWa: 'Número WhatsApp inválido', notFound: 'Cliente não encontrado: ',
    ptsAdded: 'pontos adicionados a', freeLunch: '6º Almoço Grátis resgatado!', lunchStamp: 'Carimbo almoço',
    hideQr: 'Ocultar QR', showQr: 'Ver QR', trainTitle: 'Formação 15 min:', trainSub: 'Ajuda na configuração?',
    qrTableTitle: '1. QR Code Mesas & Redes Sociais', tableNumPh: 'Nº Mesa opcional (ex. 5 ou Esplanada)',
    copyLink: 'Copiar Link Cliente', linkCopied: 'Link copiado!',
    qrStaffTitle: '2. Passe QR Caixa —', qrStaffSub: 'Guarda para abrir a caixa com PIN',
    closeCam: 'Fechar Câmara', scanClient: 'Ler QR do Cliente', selectClient: 'Selecionar cliente',
    pts: 'Pontos', lunches: 'Almoços', addPts: '+ Pontos', addLunch: '+ Almoço',
    waTitle: 'WhatsApp Aniversários & Segmentos', allClients: 'Todos os Clientes', bdayToday: '🎂 Aniversários Hoje',
    segLunch: '🥗 Almoço', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Jantar', openChat: 'Abrir Chat',
    sendWaBtn: 'Enviar no WhatsApp',
    defaultWa: 'Olá! Temos uma oferta especial para ti no',
    ordersTitle: 'Pedidos de Hoje (24h)', noOrders: 'Sem pedidos nas últimas 24h.',
    markDone: 'Concluir', completed: 'Concluído', archiveBtn: 'Arquivar',
    myLocations: 'Os Meus Restaurantes', soundOn: 'Som ON', soundOff: 'Som OFF'
  },
  it: {
    invalidWa: 'Numero WhatsApp non valido', notFound: 'Cliente non trovato: ',
    ptsAdded: 'punti aggiunti a', freeLunch: '6° Pranzo Gratis riscattato!', lunchStamp: 'Timbro pranzo',
    hideQr: 'Nascondi QR', showQr: 'Vedi QR', trainTitle: 'Formazione 15 min:', trainSub: 'Aiuto nella configurazione?',
    qrTableTitle: '1. QR Code Tavoli & Social', tableNumPh: 'N° Tavolo opzionale (es. 5 o Terrazza)',
    copyLink: 'Copia Link Cliente', linkCopied: 'Link copiato!',
    qrStaffTitle: '2. Pass QR Cassa —', qrStaffSub: 'Salva per aprire la cassa con PIN',
    closeCam: 'Chiudi Fotocamera', scanClient: 'Leggi QR Cliente', selectClient: 'Seleziona cliente',
    pts: 'Punti', lunches: 'Pranzi', addPts: '+ Punti', addLunch: '+ Pranzo',
    waTitle: 'WhatsApp Compleanni & Segmenti', allClients: 'Tutti i Clienti', bdayToday: '🎂 Compleanni Oggi',
    segLunch: '🥗 Pranzo', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Cena', openChat: 'Apri Chat',
    sendWaBtn: 'Invia su WhatsApp',
    defaultWa: 'Ciao! Abbiamo un’offerta speciale per te da',
    ordersTitle: 'Ordini di Oggi (24h)', noOrders: 'Nessun ordine nelle ultime 24h.',
    markDone: 'Completa', completed: 'Completato', archiveBtn: 'Archivia',
    myLocations: 'I Miei Locali', soundOn: 'Suono ON', soundOff: 'Suono OFF'
  }
};

const COURSE_ORDER = {
  PT: ['bebidas', 'água', 'agua', 'couvert', 'entradas', 'sopas', 'peixe', 'carne', 'sobremesas', 'café', 'cafe'],
  IT: ['bevande', 'acqua', 'antipasti', 'primi', 'secondi', 'contorni', 'dolci', 'caffè', 'caffe'],
  ES: ['bebidas', 'entrantes', 'primeros', 'segundos', 'postres', 'café', 'cafe'],
  FR: ['boissons', 'entrées', 'entrees', 'plats', 'fromages', 'desserts', 'café', 'cafe'],
  DEFAULT: ['drinks', 'starters', 'mains', 'sides', 'desserts', 'coffee']
};

const sortOrderLinesByCountry = (rawTitle, countryCode) => {
  if (!rawTitle || !rawTitle.includes('\n')) return rawTitle;
  const code = (countryCode || 'PT').toUpperCase();
  const orderList = COURSE_ORDER[code] || COURSE_ORDER.DEFAULT;
  const lines = rawTitle.split('\n').filter(Boolean);
  const getRank = (line) => {
    const lower = line.toLowerCase();
    const idx = orderList.findIndex((cat) => lower.includes(`[${cat}]`) || lower.startsWith(cat));
    return idx === -1 ? 99 : idx;
  };
  return [...lines].sort((a, b) => getRank(a) - getRank(b)).join('\n');
};

const playOrderBell = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {}
};

const openWa = (rawPhone, text, errMsg) => {
  let num = (rawPhone || '').replace(/[^0-9]/g, '');
  if (num.startsWith('00')) num = num.slice(2);
  if (num.length === 9 && (num.startsWith('9') || num.startsWith('2'))) num = '351' + num;
  if (!num) return alert(errMsg);
  window.open(`https://wa.me{num}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};
export function MerchantPanel({ restId, restName, onSwitchRestaurant, reloadItems, setTab, lang = 'en' }) {
  const t = MV_TEXT[lang] || MV_TEXT.en;
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [restCountry, setRestCountry] = useState('PT');
  const [myRestaurants, setMyRestaurants] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [showTableQr, setShowTableQr] = useState(true);
  const [qrTableNum, setQrTableNum] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeClient, setActiveClient] = useState(null);
  const [euro, setEuro] = useState('15');
  const [segFilter, setSegFilter] = useState('ALL');
  const [waText, setWaText] = useState(`${t.defaultWa} ${restName}!`);
  const lastOrderCountRef = useRef(null);

  useEffect(() => { setWaText(`${t.defaultWa} ${restName}!`); }, [lang, restName]);

  useEffect(() => {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem('garfo_my_restaurants') || '[]');
    } catch {}
    if (Array.isArray(saved) && saved.length > 0) {
      setMyRestaurants(saved);
    }

    (async () => {
      if (!restId) return;
      const { data: allRests } = await supabase.from('restaurants').select('*').order('created_at', { ascending: false });
      if (!Array.isArray(allRests) || allRests.length === 0) return;

      const current = allRests.find((r) => String(r.id) === String(restId));
      if (!current) return;
      if (current.country) setRestCountry(current.country);

      const curEmail = (current.owner_email || '').trim().toLowerCase();
      const linked = allRests.filter((r) => {
        if (String(r.id) === String(restId)) return true;
        if (saved.some((s) => String(s.id) === String(r.id))) return true;
        const rEmail = (r.owner_email || '').trim().toLowerCase();
        return curEmail.includes('@') && rEmail === curEmail;
      });

      if (linked.length > 0) {
        const cleanList = linked.map((r) => ({ id: r.id, name: r.name }));
        setMyRestaurants(cleanList);
        try {
          localStorage.setItem('garfo_my_restaurants', JSON.stringify(cleanList));
        } catch {}
      }
    })();
  }, [restId]);

  const loadClients = async () => {
    if (!restId) return;
    const { data } = await supabase.from('clients').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (Array.isArray(data)) setClients(data);
  };

  const loadOrders = async () => {
    if (!restId) return;
    const { data } = await supabase.from('orders').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (Array.isArray(data)) {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      const recent = data.filter((o) => {
        if (o.status === 'Archived') return false;
        const isRecent = !o.created_at || new Date(o.created_at).getTime() >= cutoff;
        const isRealOrder = Boolean(o.client_name) || Number(o.price) > 0 || Boolean(o.items_json);
        return isRecent && isRealOrder;
      });

      if (lastOrderCountRef.current !== null && recent.length > lastOrderCountRef.current && soundEnabled) {
        playOrderBell();
      }
      lastOrderCountRef.current = recent.length;
      setOrders(recent);
    }
  };

  useEffect(() => {
    lastOrderCountRef.current = null;
    setActiveClient(null);
    loadClients();
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, [restId, soundEnabled]);

  const completeOrder = async (orderId) => {
    await supabase.from('orders').update({ status: t.completed }).eq('id', orderId);
    await loadOrders();
  };

  const archiveOrder = async (orderId) => {
    await supabase.from('orders').update({ status: 'Archived' }).eq('id', orderId);
    await loadOrders();
  };

  const handleScanCode = (code) => {
    setScanOpen(false);
    const found = clients.find(c => c.qr_code === code.trim());
    if (found) setActiveClient(found);
    else alert(t.notFound + code);
  };

  const addPoints = async () => {
    if (!activeClient) return;
    const pts = Math.round(parseFloat(euro) || 0);
    const newPts = activeClient.points + pts;
    await supabase.from('clients').update({ points: newPts, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    setActiveClient({ ...activeClient, points: newPts }); loadClients();
    alert(`+${pts} ${t.ptsAdded} ${activeClient.full_name}!`);
  };

  const addLunchStamp = async () => {
    if (!activeClient) return;
    const next = activeClient.lunch_stamps >= 5 ? 0 : activeClient.lunch_stamps + 1;
    await supabase.from('clients').update({ lunch_stamps: next, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    setActiveClient({ ...activeClient, lunch_stamps: next }); loadClients();
    alert(next === 0 ? t.freeLunch : `${t.lunchStamp} (${next}/5)!`);
  };
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const isWL = (restId || '').startsWith('wl-');
  const tableSuffix = qrTableNum.trim() ? `&tavolo=${encodeURIComponent(qrTableNum.trim())}` : '';
  const tableUrl = isWL
    ? `${baseUrl}/r/${encodeURIComponent(restId)}?name=${encodeURIComponent(restName)}${tableSuffix}`
    : `${baseUrl}/?r=${encodeURIComponent(restId)}&name=${encodeURIComponent(restName)}${tableSuffix}`;
  const staffUrl = `${baseUrl}/?r=${encodeURIComponent(restId)}&name=${encodeURIComponent(restName)}&staff=1`;
  const supportMsg = `Hello! I registered "${restName}" on TheYep PRO and would like to schedule the 15-min setup call.`;
  const todayMD = new Date().toISOString().slice(5, 10);
  const filtered = clients.filter(c => segFilter === 'BDAY' ? (c.birth_date && c.birth_date.slice(5, 10) === todayMD) : segFilter === 'ALL' ? true : (c.segments || []).includes(segFilter));

  return (
    <div className="stack">
      <div className="vip-card stack" style={{ padding: 16, gap: 10 }}>
        <div className="row-between">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Store size={18}/> {restName}</strong>
          <button onClick={() => setShowTableQr(!showTableQr)} className="btn-qr"><QrCode size={14}/> {showTableQr ? t.hideQr : t.showQr}</button>
        </div>

        {myRestaurants.length > 1 && (
          <select
            value={restId}
            onChange={(e) => {
              const chosen = myRestaurants.find((r) => String(r.id) === e.target.value);
              if (chosen && onSwitchRestaurant) onSwitchRestaurant(chosen.id, chosen.name);
            }}
            style={{ marginTop: 0, background: '#fff', color: '#1C2420', fontWeight: 700, fontSize: 13, borderRadius: 10, padding: '8px 10px' }}
          >
            {myRestaurants.map((r) => (
              <option key={r.id} value={r.id}>
                🏪 {t.myLocations}: {r.name} {String(r.id).startsWith('wl-') ? '(White Label)' : '(PRO)'}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="card-box stack">
        <div className="row-between">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16 }}>
            <ShoppingBag size={16} color="#C06C52" /> {t.ordersTitle} ({orders.length})
          </strong>
          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playOrderBell();
            }}
            style={{ fontSize: 11, padding: '4px 8px', borderRadius: 8, background: soundEnabled ? '#EBF2EE' : '#eee', color: '#1C2420', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            {soundEnabled ? <Volume2 size={13} color="#355245" /> : <VolumeX size={13} />} {soundEnabled ? t.soundOn : t.soundOff}
          </button>
        </div>

        {orders.length === 0 ? (
          <span style={{ fontSize: 13, opacity: 0.7 }}>{t.noOrders}</span>
        ) : (
          <div className="stack" style={{ maxHeight: 300, overflowY: 'auto', gap: 8 }}>
            {orders.map((o) => {
              const isDone = o.status === t.completed || o.status === 'Completed' || o.status === 'Concluído' || o.status === 'Completato';
              const tableMatch = (o.item_title || '').match(/^\[([^\]]+)\]\s*(.*)$/s);
              const tableTag = o.table_number || (tableMatch ? tableMatch[1] : '');
              const rawTitle = tableMatch ? tableMatch[2] : (o.item_title || '');
              const sortedTitle = sortOrderLinesByCountry(rawTitle, restCountry);

              return (
                <div key={o.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8, gap: 8, alignItems: 'flex-start' }}>
                  <div style={{ fontSize: 13, flex: 1 }}>
                    {tableTag && (
                      <span style={{ display: 'inline-block', background: '#C06C52', color: '#fff', fontSize: 11, fontWeight: 800, padding: '2px 7px', borderRadius: 6, marginRight: 6 }}>
                        🪑 {tableTag}
                      </span>
                    )}
                    <strong style={{ whiteSpace: 'pre-line' }}>{sortedTitle}</strong>
                    <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>
                      {o.client_name ? `${o.client_name} (${o.client_qr})` : o.client_qr} • {o.created_at ? new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {Number(o.price) > 0 && <strong style={{ fontSize: 12 }}>{o.price}€</strong>}
                    {isDone ? (
                      <>
                        <span className="pill-pts" style={{ fontSize: 11 }}>{o.status}</span>
                        <button type="button" onClick={() => archiveOrder(o.id)} style={{ fontSize: 11, padding: '5px 8px', borderRadius: 8, background: '#E6ECE8', color: '#1C2420', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Archive size={12} /> {t.archiveBtn}
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => completeOrder(o.id)} className="btn-dark" style={{ fontSize: 11, padding: '5px 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Check size={12} /> {t.markDone}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="card-box row-between" style={{ background: '#EFE6DD', border: '1px solid #E3CBB3', gap: 8 }}>
        <span style={{ fontSize: 12 }}><HelpCircle size={14} color="#C06C52" style={{ verticalAlign: 'middle' }}/> <strong>{t.trainTitle}</strong> {t.trainSub}</span>
        <button type="button" onClick={() => openWa(SUPPORT_WA, supportMsg, t.invalidWa)} style={{ background: '#25D366', color: '#fff', padding: '7px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>WhatsApp</button>
      </div>

      {showTableQr && (
        <div className="stack">
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center', border: '2px dashed #C06C52' }}>
            <strong>{t.qrTableTitle} {isWL ? '(White Label)' : '(TheYep)'}</strong>
            <input type="text" placeholder={t.tableNumPh} value={qrTableNum} onChange={(e) => setQrTableNum(e.target.value)} style={{ maxWidth: 240, textAlign: 'center', fontSize: 13 }} />
            <div style={{ padding: 12, background: '#fff', borderRadius: 12 }}><QRCodeSVG value={tableUrl} size={160} fgColor="#1C2420" /></div>
            <button type="button" onClick={() => { navigator.clipboard.writeText(tableUrl); alert(t.linkCopied); }} className="btn-dark" style={{ fontSize: 12 }}><Copy size={13}/> {t.copyLink}</button>
          </div>
          <div className="vip-card stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <strong style={{ color: '#F6F7F4' }}>{t.qrStaffTitle} {restName}</strong>
            <div style={{ padding: 12, background: '#fff', borderRadius: 12 }}><QRCodeSVG value={staffUrl} size={160} fgColor="#355245" /></div>
            <span style={{ fontSize: 11, color: '#D5E2DC' }}>{t.qrStaffSub}</span>
          </div>
        </div>
      )}

      <div className="card-box stack">
        <button onClick={() => setScanOpen(!scanOpen)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}><Camera size={16}/> {scanOpen ? t.closeCam : t.scanClient}</button>
        {scanOpen && <QrScanner onScan={handleScanCode} />}
        <select onChange={e => setActiveClient(clients.find(c => c.id === e.target.value))} value={activeClient?.id || ''}>
          <option value="">-- {t.selectClient} ({clients.length}) --</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.qr_code})</option>)}
        </select>
        {activeClient && (
          <div className="c-sage-light" style={{ padding: 12, borderRadius: 12 }}>
            <strong>{activeClient.full_name}</strong> — {t.pts}: <strong>{activeClient.points}</strong> | {t.lunches}: <strong>{activeClient.lunch_stamps}/5</strong>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <input type="number" value={euro} onChange={e => setEuro(e.target.value)} style={{ width: 65, marginTop: 0 }} />
              <button onClick={addPoints} className="btn-dark">{t.addPts}</button>
              <button onClick={addLunchStamp} className="btn-qr">{t.addLunch}</button>
            </div>
          </div>
        )}
      </div>

      <div style={{ maxHeight: 420, overflowY: 'auto', borderRadius: 14 }}>
        <MerchantForms restId={restId} reloadItems={reloadItems} lang={lang} />
      </div>

      <div className="card-box stack">
        <strong>{t.waTitle} ({filtered.length})</strong>
        <select value={segFilter} onChange={e => setSegFilter(e.target.value)}>
          <option value="ALL">{t.allClients}</option><option value="BDAY">{t.bdayToday}</option>
          <option value="Almoco">{t.segLunch}</option><option value="Aperitivo">{t.segAperitivo}</option><option value="Jantar">{t.segDinner}</option>
        </select>
        <input type="text" value={waText} onChange={e => setWaText(e.target.value)} />
        {filtered.map(c => {
          const isBday = c.birth_date && c.birth_date.slice(5, 10) === todayMD;
          const finalMsg = isBday && segFilter === 'BDAY'
            ? `🎂 ${c.full_name}! ${waText}`
            : waText;
          return (
            <div key={c.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8, gap: 8 }}>
              <span style={{ fontSize: 13 }}><strong>{c.full_name}</strong> ({(c.segments||[]).join(', ')})</span>
              <button
                type="button"
                onClick={() => openWa(c.phone, finalMsg, t.invalidWa)}
                style={{ background: '#25D366', color: '#fff', padding: '7px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', border: 'none', cursor: 'pointer' }}
              >
                {t.sendWaBtn}
              </button>
            </div>
          );
        })}
      </div>

      <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> {t.openChat}</button>
    </div>
  );
}

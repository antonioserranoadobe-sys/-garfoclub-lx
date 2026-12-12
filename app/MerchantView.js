'use client';
import React, { useState, useEffect } from 'react';
import { Store, Camera, MessageCircle, QrCode, Copy, HelpCircle, ShoppingBag, Check } from 'lucide-react';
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
    qrTableTitle: '1. Tables & Social Media QR Code', copyLink: 'Copy Client Link', linkCopied: 'Link copied!',
    qrStaffTitle: '2. Cashier QR Pass —', qrStaffSub: 'Save to open cashier with PIN',
    closeCam: 'Close Camera', scanClient: 'Scan Client QR', selectClient: 'Select client',
    pts: 'Points', lunches: 'Lunches', addPts: '+ Points', addLunch: '+ Lunch',
    waTitle: 'WhatsApp Birthdays & Segments', allClients: 'All Clients', bdayToday: '🎂 Birthdays Today',
    segLunch: '🥗 Lunch', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Dinner', openChat: 'Open Chat',
    defaultWa: 'Hi! We have a special offer for you at',
    ordersTitle: 'Today Orders (24h)', noOrders: 'No orders in the last 24h.', markDone: 'Complete', completed: 'Completed',
    myLocations: 'My Restaurants'
  },
  pt: {
    invalidWa: 'Número WhatsApp inválido', notFound: 'Cliente não encontrado: ',
    ptsAdded: 'pontos adicionados a', freeLunch: '6º Almoço Grátis resgatado!', lunchStamp: 'Carimbo almoço',
    hideQr: 'Ocultar QR', showQr: 'Ver QR', trainTitle: 'Formação 15 min:', trainSub: 'Ajuda na configuração?',
    qrTableTitle: '1. QR Code Mesas & Redes Sociais', copyLink: 'Copiar Link Cliente', linkCopied: 'Link copiado!',
    qrStaffTitle: '2. Passe QR Caixa —', qrStaffSub: 'Guarda para abrir a caixa com PIN',
    closeCam: 'Fechar Câmara', scanClient: 'Ler QR do Cliente', selectClient: 'Selecionar cliente',
    pts: 'Pontos', lunches: 'Almoços', addPts: '+ Pontos', addLunch: '+ Almoço',
    waTitle: 'WhatsApp Aniversários & Segmentos', allClients: 'Todos os Clientes', bdayToday: '🎂 Aniversários Hoje',
    segLunch: '🥗 Almoço', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Jantar', openChat: 'Abrir Chat',
    defaultWa: 'Olá! Temos uma oferta especial para ti no',
    ordersTitle: 'Pedidos de Hoje (24h)', noOrders: 'Sem pedidos nas últimas 24h.', markDone: 'Concluir', completed: 'Concluído',
    myLocations: 'Os Meus Restaurantes'
  },
  it: {
    invalidWa: 'Numero WhatsApp non valido', notFound: 'Cliente non trovato: ',
    ptsAdded: 'punti aggiunti a', freeLunch: '6° Pranzo Gratis riscattato!', lunchStamp: 'Timbro pranzo',
    hideQr: 'Nascondi QR', showQr: 'Vedi QR', trainTitle: 'Formazione 15 min:', trainSub: 'Aiuto nella configurazione?',
    qrTableTitle: '1. QR Code Tavoli & Social', copyLink: 'Copia Link Cliente', linkCopied: 'Link copiato!',
    qrStaffTitle: '2. Pass QR Cassa —', qrStaffSub: 'Salva per aprire la cassa con PIN',
    closeCam: 'Chiudi Fotocamera', scanClient: 'Leggi QR Cliente', selectClient: 'Seleziona cliente',
    pts: 'Punti', lunches: 'Pranzi', addPts: '+ Punti', addLunch: '+ Pranzo',
    waTitle: 'WhatsApp Compleanni & Segmenti', allClients: 'Tutti i Clienti', bdayToday: '🎂 Compleanni Oggi',
    segLunch: '🥗 Pranzo', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Cena', openChat: 'Apri Chat',
    defaultWa: 'Ciao! Abbiamo un’offerta speciale per te da',
    ordersTitle: 'Ordini di Oggi (24h)', noOrders: 'Nessun ordine nelle ultime 24h.', markDone: 'Completa', completed: 'Completato',
    myLocations: 'I Miei Locali'
  },
  es: {
    invalidWa: 'Número de WhatsApp inválido', notFound: 'Cliente no encontrado: ',
    ptsAdded: 'puntos añadidos a', freeLunch: '¡6º Almuerzo Gratis canjeado!', lunchStamp: 'Sello almuerzo',
    hideQr: 'Ocultar QR', showQr: 'Ver QR', trainTitle: 'Formación 15 min:', trainSub: '¿Ayuda con la configuración?',
    qrTableTitle: '1. Código QR Mesas y Redes', copyLink: 'Copiar Enlace Cliente', linkCopied: '¡Enlace copiado!',
    qrStaffTitle: '2. Pase QR Caja —', qrStaffSub: 'Guarda para abrir caja con PIN',
    closeCam: 'Cerrar Cámara', scanClient: 'Leer QR del Cliente', selectClient: 'Seleccionar cliente',
    pts: 'Puntos', lunches: 'Almuerzos', addPts: '+ Puntos', addLunch: '+ Almuerzo',
    waTitle: 'WhatsApp Cumpleaños y Segmentos', allClients: 'Todos los Clientes', bdayToday: '🎂 Cumpleaños Hoy',
    segLunch: '🥗 Almuerzo', segAperitivo: '🍷 Aperitivo', segDinner: '🍽️ Cena', openChat: 'Abrir Chat',
    defaultWa: '¡Hola! Tenemos una oferta especial para ti en',
    ordersTitle: 'Pedidos de Hoy (24h)', noOrders: 'Sin pedidos en las últimas 24h.', markDone: 'Completar', completed: 'Completado',
    myLocations: 'Mis Locales'
  },
  fr: {
    invalidWa: 'Numéro WhatsApp invalide', notFound: 'Client introuvable : ',
    ptsAdded: 'points ajoutés à', freeLunch: '6e Déjeuner Gratuit obtenu !', lunchStamp: 'Tampon déjeuner',
    hideQr: 'Masquer QR', showQr: 'Voir QR', trainTitle: 'Formation 15 min :', trainSub: "Besoin d'aide ?",
    qrTableTitle: '1. QR Code Tables & Réseaux', copyLink: 'Copier Lien Client', linkCopied: 'Lien copié !',
    qrStaffTitle: '2. Pass QR Caisse —', qrStaffSub: 'Enregistrer pour ouvrir avec PIN',
    closeCam: 'Fermer Caméra', scanClient: 'Scanner QR Client', selectClient: 'Sélectionner client',
    pts: 'Points', lunches: 'Déjeuners', addPts: '+ Points', addLunch: '+ Déjeuner',
    waTitle: 'WhatsApp Anniversaires & Segments', allClients: 'Tous les Clients', bdayToday: "🎂 Anniversaires Aujourd'hui",
    segLunch: '🥗 Déjeuner', segAperitivo: '🍷 Apéritif', segDinner: '🍽️ Dîner', openChat: 'Ouvrir le Chat',
    defaultWa: 'Bonjour ! Nous avons une offre spéciale pour vous chez',
    ordersTitle: "Commandes d'Aujourd'hui (24h)", noOrders: 'Aucune commande ces dernières 24h.', markDone: 'Terminer', completed: 'Terminé',
    myLocations: 'Mes Établissements'
  },
  de: {
    invalidWa: 'Ungültige WhatsApp-Nummer', notFound: 'Kunde nicht gefunden: ',
    ptsAdded: 'Punkte hinzugefügt für', freeLunch: '6. Gratis-Mittagessen eingelöst!', lunchStamp: 'Mittagsstempel',
    hideQr: 'QR ausblenden', showQr: 'QR zeigen', trainTitle: '15 Min. Schulung:', trainSub: 'Hilfe bei der Einrichtung?',
    qrTableTitle: '1. Tisch- & Social-Media-QR-Code', copyLink: 'Kundenlink kopieren', linkCopied: 'Link kopiert!',
    qrStaffTitle: '2. Kassen-QR-Pass —', qrStaffSub: 'Speichern zum Öffnen mit PIN',
    closeCam: 'Kamera schließen', scanClient: 'Kunden-QR scannen', selectClient: 'Kunde auswählen',
    pts: 'Punkte', lunches: 'Mittagessen', addPts: '+ Punkte', addLunch: '+ Mittag',
    waTitle: 'WhatsApp Geburtstage & Segmente', allClients: 'Alle Kunden', bdayToday: '🎂 Geburtstage Heute',
    segLunch: '🥗 Mittagessen', segAperitivo: '🍷 Aperitif', segDinner: '🍽️ Abendessen', openChat: 'Chat öffnen',
    defaultWa: 'Hallo! Wir haben ein besonderes Angebot für dich bei',
    ordersTitle: 'Heutige Bestellungen (24h)', noOrders: 'Keine Bestellungen in den letzten 24h.', markDone: 'Abschließen', completed: 'Abgeschlossen',
    myLocations: 'Meine Restaurants'
  },
  pl: {
    invalidWa: 'Nieprawidłowy numer WhatsApp', notFound: 'Nie znaleziono klienta: ',
    ptsAdded: 'punktów dodano dla', freeLunch: '6. Darmowy Obiad odebrany!', lunchStamp: 'Pieczątka obiadowa',
    hideQr: 'Ukryj QR', showQr: 'Pokaż QR', trainTitle: 'Szkolenie 15 min:', trainSub: 'Pomoc w konfiguracji?',
    qrTableTitle: '1. Kod QR Stoliki i Social Media', copyLink: 'Kopiuj Link Klienta', linkCopied: 'Link skopiowany!',
    qrStaffTitle: '2. Karta QR Kasy —', qrStaffSub: 'Zapisz, aby otworzyć kasę kodem PIN',
    closeCam: 'Zamknij Kamerę', scanClient: 'Skanuj QR Klienta', selectClient: 'Wybierz klienta',
    pts: 'Punkty', lunches: 'Obiady', addPts: '+ Punkty', addLunch: '+ Obiad',
    waTitle: 'WhatsApp Urodziny i Segmenty', allClients: 'Wszyscy Klienci', bdayToday: '🎂 Urodziny Dzisiaj',
    segLunch: '🥗 Obiad', segAperitivo: '🍷 Aperitif', segDinner: '🍽️ Kolacja', openChat: 'Otwórz Czat',
    defaultWa: 'Cześć! Mamy dla Ciebie specjalną ofertę w',
    ordersTitle: 'Dzisiejsze Zamówienia (24h)', noOrders: 'Brak zamówień w ciągu ostatnich 24h.', markDone: 'Zakończ', completed: 'Zakończono',
    myLocations: 'Moje Lokale'
  }
};

const openWa = (rawPhone, text, errMsg) => {
  let num = (rawPhone || '').replace(/[^0-9]/g, '');
  if (num.startsWith('00')) num = num.slice(2);
  if (num.length === 9 && (num.startsWith('9') || num.startsWith('2'))) num = '351' + num;
  if (!num) return alert(errMsg);
  window.location.href = `whatsapp://send?phone=${num}&text=${encodeURIComponent(text)}`;
};
export function MerchantPanel({ restId, restName, onSwitchRestaurant, reloadItems, setTab, lang = 'en' }) {
  const t = MV_TEXT[lang] || MV_TEXT.en;
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [myRestaurants, setMyRestaurants] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [showTableQr, setShowTableQr] = useState(true);
  const [activeClient, setActiveClient] = useState(null);
  const [euro, setEuro] = useState('15');
  const [segFilter, setSegFilter] = useState('ALL');
  const [waText, setWaText] = useState(`${t.defaultWa} ${restName}!`);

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
        const isRecent = !o.created_at || new Date(o.created_at).getTime() >= cutoff;
        const isRealOrder = Boolean(o.client_name) || Number(o.price) > 0;
        return isRecent && isRealOrder;
      });
      setOrders(recent);
    }
  };

  useEffect(() => {
    setActiveClient(null);
    loadClients();
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, [restId]);

  const completeOrder = async (orderId) => {
    await supabase.from('orders').update({ status: t.completed }).eq('id', orderId);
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
  const tableUrl = isWL ? `${baseUrl}/r/${encodeURIComponent(restId)}?name=${encodeURIComponent(restName)}` : `${baseUrl}/?r=${encodeURIComponent(restId)}&name=${encodeURIComponent(restName)}`;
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
              if (chosen && onSwitchRestaurant) {
                onSwitchRestaurant(chosen.id, chosen.name);
              }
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
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16 }}>
          <ShoppingBag size={16} color="#C06C52" /> {t.ordersTitle} ({orders.length})
        </strong>
        {orders.length === 0 ? (
          <span style={{ fontSize: 13, opacity: 0.7 }}>{t.noOrders}</span>
        ) : (
          <div className="stack" style={{ maxHeight: 260, overflowY: 'auto', gap: 8 }}>
            {orders.map((o) => {
              const isDone = o.status === t.completed || o.status === 'Completed' || o.status === 'Concluído' || o.status === 'Completato';
              return (
                <div key={o.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8, gap: 8 }}>
                  <div style={{ fontSize: 13 }}>
                    <strong>{o.item_title}</strong>
                    <div style={{ fontSize: 11, opacity: 0.75 }}>
                      {o.client_name ? `${o.client_name} (${o.client_qr})` : o.client_qr} • {o.created_at ? new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {Number(o.price) > 0 && <strong style={{ fontSize: 12 }}>{o.price}€</strong>}
                    {isDone ? (
                      <span className="pill-pts" style={{ fontSize: 11 }}>{o.status}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => completeOrder(o.id)}
                        className="btn-dark"
                        style={{ fontSize: 11, padding: '5px 8px', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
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
        {filtered.map(c => (
          <div key={c.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8 }}>
            <span style={{ fontSize: 13 }}><strong>{c.full_name}</strong> ({(c.segments||[]).join(', ')})</span>
            <button type="button" onClick={() => openWa(c.phone, waText, t.invalidWa)} style={{ background: '#25D366', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700 }}>WhatsApp</button>
          </div>
        ))}
      </div>

      <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> {t.openChat}</button>
    </div>
  );
}

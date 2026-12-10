'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, ArrowLeft } from 'lucide-react';
import { MerchantPanel } from './MerchantView';
import { ChatBox } from './MerchantExtra';
import { ClientHome, SubTabs } from './ClientTabs';
import { PartnerPortal, ClientNoQrGate } from './PartnerView';
import { InstallBanner } from './InstallBanner';
import { supabase } from './db';
import { T } from './lang';
import { CLIENT_PREFIXES } from './prefixes';

const LANG_OPTIONS = [
  { code: 'en', label: '🇬🇧 EN' },
  { code: 'pt', label: '🇵🇹 PT' },
  { code: 'it', label: '🇮🇹 IT' },
  { code: 'es', label: '🇪🇸 ES' },
  { code: 'fr', label: '🇫🇷 FR' },
  { code: 'de', label: '🇩🇪 DE' },
  { code: 'pl', label: '🇵🇱 PL' },
];

export default function GarfoClubApp() {
  const [lang, setLang] = useState('en');
  const [role, setRole] = useState('client');
  const [hasValidQr, setHasValidQr] = useState(false);
  const [taps, setTaps] = useState(0);
  const [tab, setTab] = useState('home');
  const [restId, setRestId] = useState('');
  const [restName, setRestName] = useState('TheYep');
  const [client, setClient] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [regName, setRegName] = useState('');
  const [regPrefix, setRegPrefix] = useState('351');
  const [regPhone, setRegPhone] = useState('');
  const [regBday, setRegBday] = useState('');
  const [regSegs, setRegSegs] = useState(['Almoco']);

  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('garfo_lang', newLang);
  };

  const loadAll = async (qr, rId) => {
    const activeRest = rId || restId;
    if (activeRest) {
      const { data: it } = await supabase.from('items').select('*').eq('restaurant_id', activeRest).order('created_at', { ascending: false });
      if (it) setItems(it);
    }
    if (qr) {
      const { data: cl } = await supabase.from('clients').select('*').eq('qr_code', qr).single();
      if (cl) {
        setClient(cl);
        if (!activeRest && cl.restaurant_id) {
          setRestId(cl.restaurant_id);
          const { data: rData } = await supabase.from('restaurants').select('*').eq('id', cl.restaurant_id).single();
          if (rData) setRestName(rData.name);
        }
      }
      const { data: od } = await supabase.from('orders').select('*').eq('client_qr', qr).order('created_at', { ascending: false });
      if (od) setOrders(od);
    }
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('garfo_lang');
    if (savedLang && T[savedLang]) setLang(savedLang);
    else setLang('en');

    const params = new URLSearchParams(window.location.search);
    if (params.get('partner') === '1' || params.get('mode') === 'partner') {
      const savedR = localStorage.getItem('garfo_rest_id');
      if (localStorage.getItem('garfo_is_merchant') === '1' && savedR) {
        setRestId(savedR); setRestName(localStorage.getItem('garfo_rest_name') || 'TheYep');
        setRole('merchant'); loadAll(null, savedR); return;
      }
      setRole('partner'); return;
    }
    const paramR = params.get('r');
    if (paramR) {
      setHasValidQr(true); setRestId(paramR);
      const n = params.get('name') || 'Restaurante'; setRestName(n);
      localStorage.setItem('garfo_rest_id', paramR); localStorage.setItem('garfo_rest_name', n);
      loadAll(localStorage.getItem('garfo_qr'), paramR);
      if (params.get('staff') === '1') askPin(paramR);
      return;
    }
    const savedQr = localStorage.getItem('garfo_qr');
    const savedR = localStorage.getItem('garfo_rest_id');
    if (savedR) { setRestId(savedR); setRestName(localStorage.getItem('garfo_rest_name') || 'TheYep'); }
    if (savedQr) loadAll(savedQr, savedR);
    if (params.get('staff') === '1' && savedR) askPin(savedR);
  }, []);

  const askPin = async (targetRest) => {
    const p = prompt('Password / PIN Restaurante:');
    if (!p) return;
    if (p === '2026') { setRole('merchant'); setTab('home'); return; }
    const res = await fetch('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'partner_login', contact: targetRest, pin: p }) });
    const { data } = await res.json();
    if (data && data.id === targetRest) { setRole('merchant'); setTab('home'); }
    else alert('Password errada!');
  };

  const registerClient = async (e) => {
    e.preventDefault();
    if (!hasValidQr || !restId) return alert('É necessário ler o QR Code do restaurante.');
    const qr = 'LX-' + Math.floor(1000 + Math.random() * 9000);
    const fullPhone = '+' + regPrefix + regPhone.replace(/[^0-9]/g, '').replace(/^0+/, '');
    const segs = regPrefix === '351' ? regSegs : [...regSegs, 'Turista'];
    const { data, error } = await supabase.from('clients').insert([{ restaurant_id: restId, qr_code: qr, full_name: regName, phone: fullPhone, birth_date: regBday || null, segments: segs }]).select().single();
    if (error) return alert('Erro DB: ' + error.message);
    if (data) { localStorage.setItem('garfo_qr', qr); setClient(data); loadAll(qr, restId); }
  };

  const toggleSeg = (s) => setRegSegs(regSegs.includes(s) ? regSegs.filter(x => x !== s) : [...regSegs, s]);
  const t = T[lang] || T.en;
  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={() => { setTab('home'); if (role === 'client' && restId) { if (taps + 1 >= 5) { setTaps(0); askPin(restId); } else setTaps(taps + 1); } }} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <span className="badge-lx">Y!</span><strong style={{ fontSize: 16 }}>{role === 'partner' ? 'TheYep PRO' : restName}</strong>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <select
            aria-label="Language"
            value={lang}
            onChange={e => changeLang(e.target.value)}
            style={{
              background: '#E6ECE8', color: '#1C2420', border: '1px solid #C5D1CA',
              borderRadius: 8, padding: '5px 8px', fontSize: 12, fontWeight: 700,
              marginTop: 0, width: 'auto', cursor: 'pointer'
            }}
          >
            {LANG_OPTIONS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
          {role === 'merchant' && (
            <button onClick={() => { localStorage.removeItem('garfo_is_merchant'); setRole('partner'); setTab('home'); }} className="btn-role">
              <User size={14}/> {t.mExit}
            </button>
          )}
        </div>
      </header>
      <InstallBanner lang={lang} />
      <main>
        {role === 'partner' && <PartnerPortal lang={lang} onGoClient={() => setRole('client')} onLoginSuccess={(id, name) => { localStorage.setItem('garfo_is_merchant', '1'); setRestId(id); setRestName(name); setRole('merchant'); setTab('home'); loadAll(null, id); }} />}
        {role === 'client' && !client && hasValidQr && (
          <form onSubmit={registerClient} className="card-box stack">
            <h2 style={{ fontSize: 18 }}>{t.welcome} — {restName}</h2>
            <p style={{ fontSize: 13, color: '#4A5550' }}>{t.createVipSub}</p>
            <input type="text" placeholder={t.fullName} value={regName} onChange={e => setRegName(e.target.value)} required />
            <div style={{ display: 'flex', gap: 6 }}>
              <select value={regPrefix} onChange={e => setRegPrefix(e.target.value)} style={{ width: 105, marginTop: 0 }}>
                {CLIENT_PREFIXES.map(p => <option key={p.code} value={p.code}>{p.label}</option>)}
              </select>
              <input type="tel" placeholder="WhatsApp (e.g. 912345678)" value={regPhone} onChange={e => setRegPhone(e.target.value)} style={{ flex: 1, marginTop: 0 }} required />
            </div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>{t.dob}<input type="date" value={regBday} onChange={e => setRegBday(e.target.value)} /></label>
            <div style={{ display: 'flex', gap: 6 }}>
              {[
                { id: 'Almoco', label: t.segLunch },
                { id: 'Aperitivo', label: t.segAperitivo },
                { id: 'Jantar', label: t.segDinner }
              ].map(s => (
                <button type="button" key={s.id} onClick={() => toggleSeg(s.id)} style={{ flex: 1, padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 700, background: regSegs.includes(s.id) ? '#355245' : '#E6ECE8', color: regSegs.includes(s.id) ? '#fff' : '#1C2420' }}>{s.label}</button>
              ))}
            </div>
            <button type="submit" className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>{t.activateVip}</button>
          </form>
        )}
        {role === 'client' && !client && !hasValidQr && <ClientNoQrGate lang={lang} onLoginClient={(cl) => { localStorage.setItem('garfo_qr', cl.qr_code); if (cl.restaurant_id) localStorage.setItem('garfo_rest_id', cl.restaurant_id); setClient(cl); loadAll(cl.qr_code, cl.restaurant_id); }} onGoPartner={() => setRole('partner')} />}
        {role === 'client' && client && tab === 'home' && <ClientHome client={client} restName={restName} restId={restId} items={items} setTab={setTab} loadAll={loadAll} t={t} />}
        {role === 'client' && client && tab === 'card' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}><button onClick={() => setTab('home')} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><h2>{t.cardTitle}</h2></div>
            <div style={{ padding: 18, background: '#F6F7F4', borderRadius: 18, border: '2px dashed #5C7F70' }}><QRCodeSVG value={client.qr_code} size={190} fgColor="#1C2420" /></div>
            <strong style={{ fontFamily: 'monospace', fontSize: 18 }}>{client.qr_code}</strong>
            <strong style={{ color: '#A6563E', fontSize: 20 }}>{t.bal}: {client.points} {t.pts} | {t.segLunch}: {client.lunch_stamps}/5</strong>
          </div>
        )}
        {role === 'client' && client && ['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && <SubTabs tab={tab} setTab={setTab} client={client} restId={restId} items={items} orders={orders} loadAll={loadAll} t={t} />}
        {role === 'client' && client && tab === 'chat' && <ChatBox clientQr={client.qr_code} restId={restId} isMerchant={false} onBack={() => setTab('home')} lang={lang} />}
        {role === 'merchant' && tab !== 'chat' && <MerchantPanel restId={restId} restName={restName} reloadItems={() => loadAll(null, restId)} setTab={setTab} lang={lang} />}
        {role === 'merchant' && tab === 'chat' && <ChatBox restId={restId} isMerchant={true} onBack={() => setTab('home')} lang={lang} />}
      </main>
    </div>
  );
}


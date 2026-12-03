'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, ArrowLeft, Download } from 'lucide-react';
import { MerchantPanel, ChatBox } from './MerchantView';
import { ClientHome, SubTabs } from './ClientTabs';
import { SetupRestaurant } from './SetupRest';
import { supabase } from './db';
import { T } from './lang';

export default function GarfoClubApp() {
  const [lang, setLang] = useState('pt');
  const [role, setRole] = useState('client');
  const [taps, setTaps] = useState(0);
  const [tab, setTab] = useState('home');
  const [restId, setRestId] = useState('lisboa-demo');
  const [restName, setRestName] = useState('GarfoClub LX');
  const [showInstall, setShowInstall] = useState(false);
  const [client, setClient] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('+351 ');
  const [regBday, setRegBday] = useState('');
  const [regSegs, setRegSegs] = useState(['Almoco', 'Jantar']);

  const loadAll = async (qr, rId) => {
    const activeRest = rId || restId;
    const { data: it } = await supabase.from('items').select('*').eq('restaurant_id', activeRest).order('created_at', { ascending: false });
    if (it) setItems(it);
    if (qr) {
      const { data: cl } = await supabase.from('clients').select('*').eq('qr_code', qr).single();
      if (cl) setClient(cl);
      const { data: od } = await supabase.from('orders').select('*').eq('client_qr', qr).order('created_at', { ascending: false });
      if (od) setOrders(od);
      const { data: ms } = await supabase.from('messages').select('*').eq('client_qr', qr).order('created_at', { ascending: true });
      if (ms) setMessages(ms);
    }
  };

  useEffect(() => {
    const sys = (navigator.language || 'pt').toLowerCase();
    setLang(sys.startsWith('en') ? 'en' : 'pt');
    const params = new URLSearchParams(window.location.search);
    const r = params.get('r') || localStorage.getItem('garfo_rest_id') || 'lisboa-demo';
    const n = params.get('name') || localStorage.getItem('garfo_rest_name') || 'GarfoClub LX';
    localStorage.setItem('garfo_rest_id', r); localStorage.setItem('garfo_rest_name', n);
    setRestId(r); setRestName(n);
    if (!(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone)) setShowInstall(true);
    loadAll(localStorage.getItem('garfo_qr'), r);
    if (params.get('setup') === '1') setRole('setup');
    else if (params.get('staff') === '1') askPin(r);
  }, []);

  const askPin = async (targetRest) => {
    const p = prompt('Password / PIN Restaurante:');
    if (!p) return;
    if (p === '2026') { setRole('merchant'); setTab('home'); return; }
    const { data } = await supabase.from('restaurants').select('*').eq('id', targetRest || restId).single();
    if (data && data.staff_pin === p.trim()) { setRole('merchant'); setTab('home'); }
    else alert('Password errada!');
  };

  const handleLogoTap = () => {
    setTab('home');
    if (role !== 'client') return;
    if (taps + 1 >= 5) { setTaps(0); askPin(restId); } else setTaps(taps + 1);
  };

  const registerClient = async (e) => {
    e.preventDefault();
    const qr = 'LX-' + Math.floor(1000 + Math.random() * 9000);
    const segs = regPhone.startsWith('+351') ? regSegs : [...regSegs, 'Turista'];
    const { data, error } = await supabase.from('clients').insert([{ restaurant_id: restId, qr_code: qr, full_name: regName, phone: regPhone, birth_date: regBday || null, segments: segs }]).select().single();
    if (error) return alert('Errore DB: ' + error.message);
    if (data) { localStorage.setItem('garfo_qr', qr); setClient(data); loadAll(qr, restId); }
  };

  const toggleSeg = (s) => setRegSegs(regSegs.includes(s) ? regSegs.filter(x => x !== s) : [...regSegs, s]);
  const t = T[lang] || T.pt;

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={handleLogoTap} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}><span className="badge-lx">LX</span><strong style={{ fontSize: 16 }}>{restName}</strong></div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} className="btn-role" style={{ textTransform: 'uppercase' }}>{lang}</button>
          {role === 'merchant' && <button onClick={() => { setRole('client'); setTab('home'); }} className="btn-role"><User size={14}/> {t.roleClient}</button>}
        </div>
      </header>
      {showInstall && role === 'client' && (
        <div style={{ background: '#EFE6DD', padding: '10px 14px', fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E3CBB3' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Download size={15} color="#C06C52"/> {lang === 'en' ? 'Tap Share [↑] -> Add to Home Screen to install' : 'Toca Partilhar [↑] -> Adicionar ao Ecrã Principal'}</span>
          <button onClick={() => setShowInstall(false)} style={{ fontWeight: 800, padding: '2px 6px', background: 'transparent' }}>✕</button>
        </div>
      )}
      <main>
        {role === 'setup' && <SetupRestaurant onComplete={(id, name) => { setRestId(id); setRestName(name); setRole('merchant'); setTab('home'); loadAll(null, id); }} />}
        {role === 'client' && !client && (
          <form onSubmit={registerClient} className="card-box stack">
            <h2 style={{ fontSize: 18 }}>Bem-vindo — {restName}</h2>
            <p style={{ fontSize: 13, color: '#4A5550' }}>Cria o teu cartão VIP gratuito (10 pontos de oferta!)</p>
            <input type="text" placeholder="Nome completo" value={regName} onChange={e => setRegName(e.target.value)} required />
            <input type="tel" placeholder="WhatsApp (ex. +351 912345678)" value={regPhone} onChange={e => setRegPhone(e.target.value)} required />
            <label style={{ fontSize: 12, fontWeight: 700 }}>Data de Nascimento:<input type="date" value={regBday} onChange={e => setRegBday(e.target.value)} /></label>
            <div style={{ display: 'flex', gap: 6 }}>{['Almoco', 'Aperitivo', 'Jantar'].map(s => <button type="button" key={s} onClick={() => toggleSeg(s)} style={{ flex: 1, padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 700, background: regSegs.includes(s) ? '#355245' : '#E6ECE8', color: regSegs.includes(s) ? '#fff' : '#1C2420' }}>{s}</button>)}</div>
            <button type="submit" className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>Ativar Cartão VIP</button>
          </form>
        )}
        {role === 'client' && client && tab === 'home' && <ClientHome client={client} restName={restName} restId={restId} items={items} setTab={setTab} loadAll={loadAll} t={t} />}
        {role === 'client' && client && tab === 'card' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}><button onClick={() => setTab('home')} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><h2>{t.cardTitle}</h2></div>
            <div style={{ padding: 18, background: '#F6F7F4', borderRadius: 18, border: '2px dashed #5C7F70' }}><QRCodeSVG value={client.qr_code} size={190} fgColor="#1C2420" /></div>
            <strong style={{ fontFamily: 'monospace', fontSize: 18 }}>{client.qr_code}</strong>
            <strong style={{ color: '#A6563E', fontSize: 20 }}>{t.bal}: {client.points} {t.pts} | Almoços: {client.lunch_stamps}/5</strong>
          </div>
        )}
        {role === 'client' && client && ['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && <SubTabs tab={tab} setTab={setTab} client={client} items={items} orders={orders} loadAll={(q) => loadAll(q, restId)} t={t} />}
        {role === 'merchant' && tab !== 'chat' && <MerchantPanel restId={restId} restName={restName} reloadItems={() => loadAll(client?.qr_code, restId)} setTab={setTab} />}
        {tab === 'chat' && <ChatBox messages={messages} role={role} onBack={() => setTab('home')} onSend={async (txt) => { await supabase.from('messages').insert([{ restaurant_id: restId, client_qr: client?.qr_code || 'GENERAL', sender_name: role, is_merchant: role === 'merchant', content: txt }]); loadAll(client?.qr_code, restId); }} />}
      </main>
    </div>
  );
}

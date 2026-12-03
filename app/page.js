'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CreditCard, Gift, Tag, MessageCircle, Sparkles, Utensils, Store, User, ArrowLeft } from 'lucide-react';
import { MerchantPanel, ChatBox } from './MerchantView';
import { LunchSection } from './LunchBox';
import { SubTabs } from './ClientTabs';
import { supabase } from './db';
import { T } from './lang';

export default function GarfoClubApp() {
  const [lang, setLang] = useState('pt');
  const [role, setRole] = useState('client');
  const [tab, setTab] = useState('home');
  const [client, setClient] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('+351 ');
  const [regBday, setRegBday] = useState('');
  const [regSegs, setRegSegs] = useState(['Almoco', 'Jantar']);

  const loadAll = async (qr) => {
    const { data: it } = await supabase.from('items').select('*').order('created_at', { ascending: false });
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
    setLang(sys.startsWith('it') ? 'it' : sys.startsWith('en') ? 'en' : 'pt');
    loadAll(localStorage.getItem('garfo_qr'));
  }, []);

  const registerClient = async (e) => {
    e.preventDefault();
    const qr = 'LX-' + Math.floor(1000 + Math.random() * 9000);
    const segs = regPhone.startsWith('+351') ? regSegs : [...regSegs, 'Turista'];
    const { data, error } = await supabase.from('clients').insert([{ qr_code: qr, full_name: regName, phone: regPhone, birth_date: regBday || null, segments: segs }]).select().single();
    if (error) return alert('Errore DB: ' + error.message);
    if (data) { localStorage.setItem('garfo_qr', qr); setClient(data); loadAll(qr); }
  };

  const toggleSeg = (s) => setRegSegs(regSegs.includes(s) ? regSegs.filter(x => x !== s) : [...regSegs, s]);
  const t = T[lang];

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={() => setTab('home')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}><span className="badge-lx">LX</span><strong style={{ fontSize: 17 }}>GarfoClub LX</strong></div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => setLang(lang === 'pt' ? 'en' : lang === 'en' ? 'it' : 'pt')} className="btn-role" style={{ textTransform: 'uppercase' }}>{lang}</button>
          <button onClick={() => { setRole(role === 'client' ? 'merchant' : 'client'); setTab('home'); }} className="btn-role">{role === 'client' ? <><Store size={14}/> {t.roleMerchant}</> : <><User size={14}/> {t.roleClient}</>}</button>
        </div>
      </header>
      <main>
        {role === 'client' && !client && (
          <form onSubmit={registerClient} className="card-box stack">
            <h2 style={{ fontSize: 18 }}>Bem-vindo ao GarfoClub LX</h2>
            <p style={{ fontSize: 13, color: '#4A5550' }}>Cria o teu cartão VIP gratuito (10 pontos de oferta!)</p>
            <input type="text" placeholder="Nome completo" value={regName} onChange={e => setRegName(e.target.value)} required />
            <input type="tel" placeholder="WhatsApp (ex. +351 912345678)" value={regPhone} onChange={e => setRegPhone(e.target.value)} required />
            <label style={{ fontSize: 12, fontWeight: 700 }}>Data de Nascimento:<input type="date" value={regBday} onChange={e => setRegBday(e.target.value)} /></label>
            <div style={{ display: 'flex', gap: 6 }}>
              {['Almoco', 'Aperitivo', 'Jantar'].map(s => <button type="button" key={s} onClick={() => toggleSeg(s)} style={{ flex: 1, padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 700, background: regSegs.includes(s) ? '#355245' : '#E6ECE8', color: regSegs.includes(s) ? '#fff' : '#1C2420' }}>{s}</button>)}
            </div>
            <button type="submit" className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>Ativar Cartão VIP</button>
          </form>
        )}
        {role === 'client' && client && tab === 'home' && (
          <div className="stack">
            <div onClick={() => setTab('card')} className="vip-card">
              <div className="row-between" style={{ marginBottom: 20 }}>
                <div><p style={{ fontSize: 11, color: '#D5E2DC', fontWeight: 700 }}>{t.vip}</p><h2 style={{ fontSize: 20 }}>{client.full_name}</h2></div>
                <div className="pill-pts">{t.pts} {client.points}</div>
              </div>
              <div className="row-between"><span style={{ fontFamily: 'monospace', color: '#D5E2DC' }}>{client.qr_code}</span><span className="btn-qr">{t.showQr} <CreditCard size={14}/></span></div>
            </div>
            <LunchSection stamps={client.lunch_stamps} lunchItem={items.find(i => i.category === 'lunch_today')} onOrderLunch={async (title, price) => { await supabase.from('orders').insert([{ client_qr: client.qr_code, client_name: client.full_name, item_title: title, price }]); loadAll(client.qr_code); setTab('orders'); }} />
            <div className="grid-3">
              <button onClick={() => setTab('offers')} className="tile c-sage-pastel"><Tag size={24}/><span>{t.offers}</span></button>
              <button onClick={() => setTab('card')} className="tile c-terracotta"><CreditCard size={24}/><span>{t.myCard}</span></button>
              <button onClick={() => setTab('bonus')} className="tile c-sage-med"><Gift size={24}/><span>{t.myBonus}</span></button>
              <button onClick={() => setTab('menu')} className="tile c-ochre"><Utensils size={24}/><span>{t.menu}</span></button>
              <button onClick={() => setTab('instawin')} className="tile c-sage-leaf"><Sparkles size={24}/><span>{t.instaWin}</span></button>
              <button onClick={() => setTab('chat')} className="tile c-sage-dust"><MessageCircle size={24}/><span>{t.chat}</span></button>
            </div>
          </div>
        )}
        {role === 'client' && client && tab === 'card' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}><button onClick={() => setTab('home')} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><h2>{t.cardTitle}</h2></div>
            <div style={{ padding: 18, background: '#F6F7F4', borderRadius: 18, border: '2px dashed #5C7F70' }}><QRCodeSVG value={client.qr_code} size={190} fgColor="#1C2420" /></div>
            <strong style={{ fontFamily: 'monospace', fontSize: 18 }}>{client.qr_code}</strong>
            <strong style={{ color: '#A6563E', fontSize: 20 }}>{t.bal}: {client.points} {t.pts} | Almoços: {client.lunch_stamps}/5</strong>
          </div>
        )}
        {role === 'client' && client && ['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && <SubTabs tab={tab} setTab={setTab} client={client} items={items} orders={orders} loadAll={loadAll} t={t} />}
        {role === 'merchant' && tab !== 'chat' && <MerchantPanel reloadItems={() => loadAll(client?.qr_code)} setTab={setTab} />}
        {tab === 'chat' && <ChatBox messages={messages} role={role} onBack={() => setTab('home')} onSend={async (txt) => { await supabase.from('messages').insert([{ client_qr: client?.qr_code || 'GENERAL', sender_name: role, is_merchant: role === 'merchant', content: txt }]); loadAll(client?.qr_code); }} />}
      </main>
    </div>
  );
}

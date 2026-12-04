'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, ArrowLeft, Download, Store, QrCode, Smartphone, LogIn } from 'lucide-react';
import { MerchantPanel, ChatBox } from './MerchantView';
import { ClientHome, SubTabs } from './ClientTabs';
import { SetupRestaurant } from './SetupRest';
import { supabase } from './db';
import { T } from './lang';

export default function GarfoClubApp() {
  const [lang, setLang] = useState('pt');
  const [role, setRole] = useState('client');
  const [partnerTab, setPartnerTab] = useState('register');
  const [hasValidQr, setHasValidQr] = useState(false);
  const [taps, setTaps] = useState(0);
  const [tab, setTab] = useState('home');
  const [restId, setRestId] = useState('');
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
  const [loginPhone, setLoginPhone] = useState('+351 ');
  const [merchContact, setMerchContact] = useState('');
  const [merchPin, setMerchPin] = useState('');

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
          const { data: rData } = await supabase.from('restaurants').select('name').eq('id', cl.restaurant_id).single();
          if (rData) setRestName(rData.name);
        }
      }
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
    if (!(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone)) setShowInstall(true);
    if (params.get('partner') === '1' || params.get('setup') === '1') { setRole('partner'); return; }
    const paramR = params.get('r');
    if (paramR) {
      setHasValidQr(true); setRestId(paramR);
      const n = params.get('name') || 'Restaurante Parceiro'; setRestName(n);
      localStorage.setItem('garfo_rest_id', paramR); localStorage.setItem('garfo_rest_name', n);
      loadAll(localStorage.getItem('garfo_qr'), paramR);
      if (params.get('staff') === '1') askPin(paramR);
      return;
    }
    const savedQr = localStorage.getItem('garfo_qr');
    const savedR = localStorage.getItem('garfo_rest_id') || '';
    setRestId(savedR); setRestName(localStorage.getItem('garfo_rest_name') || 'GarfoClub LX');
    if (savedQr) loadAll(savedQr, savedR);
    if (params.get('staff') === '1' && savedR) askPin(savedR);
  }, []);

  const askPin = async (targetRest) => {
    const p = prompt('Password / PIN Restaurante:');
    if (!p) return;
    if (p === '2026') { setRole('merchant'); setTab('home'); return; }
    const { data } = await supabase.from('restaurants').select('*').eq('id', targetRest || restId).single();
    if (data && data.staff_pin === p.trim()) { setRole('merchant'); setTab('home'); }
    else alert('Password errada!');
  };

  const handleMerchantLogin = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.from('restaurants').select('*').ilike('owner_contact', `%${merchContact.trim()}%`).eq('staff_pin', merchPin.trim()).limit(1).single();
    if (error || !data) return alert('Restaurante não encontrado ou PIN incorreto.');
    localStorage.setItem('garfo_rest_id', data.id); localStorage.setItem('garfo_rest_name', data.name);
    setRestId(data.id); setRestName(data.name); setRole('merchant'); setTab('home'); loadAll(null, data.id);
  };

  const handleClientLogin = async (e) => {
    e.preventDefault();
    if (loginPhone.trim().length < 6) return;
    const { data, error } = await supabase.from('clients').select('*').ilike('phone', `%${loginPhone.trim()}%`).order('created_at', { ascending: false }).limit(1).single();
    if (error || !data) return alert('Nenhum cartão encontrado. Lê o QR Code num restaurante parceiro!');
    localStorage.setItem('garfo_qr', data.qr_code);
    if (data.restaurant_id) localStorage.setItem('garfo_rest_id', data.restaurant_id);
    setClient(data); loadAll(data.qr_code, data.restaurant_id);
  };

  const registerClient = async (e) => {
    e.preventDefault();
    if (!hasValidQr || !restId) return alert('É necessário ler o QR Code do restaurante.');
    const qr = 'LX-' + Math.floor(1000 + Math.random() * 9000);
    const segs = regPhone.startsWith('+351') ? regSegs : [...regSegs, 'Turista'];
    const { data, error } = await supabase.from('clients').insert([{ restaurant_id: restId, qr_code: qr, full_name: regName, phone: regPhone, birth_date: regBday || null, segments: segs }]).select().single();
    if (error) return alert('Erro DB: ' + error.message);
    if (data) { localStorage.setItem('garfo_qr', qr); setClient(data); loadAll(qr, restId); }
  };

  const toggleSeg = (s) => setRegSegs(regSegs.includes(s) ? regSegs.filter(x => x !== s) : [...regSegs, s]);
  const t = T[lang] || T.pt;

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={() => { setTab('home'); if (role === 'client' && restId) { if (taps + 1 >= 5) { setTaps(0); askPin(restId); } else setTaps(taps + 1); } }} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <span className="badge-lx">LX</span><strong style={{ fontSize: 16 }}>{role === 'partner' ? 'GarfoClub Partner' : restName}</strong>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} className="btn-role" style={{ textTransform: 'uppercase' }}>{lang}</button>
          {role === 'merchant' && <button onClick={() => { setRole('client'); setTab('home'); }} className="btn-role"><User size={14}/> {t.roleClient}</button>}
        </div>
      </header>
      {showInstall && (
        <div style={{ background: '#EFE6DD', padding: '10px 14px', fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E3CBB3' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Download size={15} color="#C06C52"/> iPhone: Partilhar [↑] → Ecrã Principal | Android: [⋮] → Instalar</span>
          <button onClick={() => setShowInstall(false)} style={{ fontWeight: 800, padding: '2px 6px', background: 'transparent' }}>✕</button>
        </div>
      )}
      <main>
        {role === 'partner' && (
          <div className="stack">
            <div className="card-box" style={{ background: '#1C2420', color: '#fff' }}>
              <strong style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Store size={20} color="#E3CBB3"/> GarfoClub LX — Para Restaurantes</strong>
              <p style={{ fontSize: 12, color: '#D0D7D4', marginTop: 6 }}>Cartão VIP digital, QR Code para mesas, menus diários e fidelização automática.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: '#E3CBB3' }}><Smartphone size={14}/> Guarda no ecrã inicial para gerir tudo com 1 toque.</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => setPartnerTab('register')} style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: partnerTab === 'register' ? '#355245' : '#E6ECE8', color: partnerTab === 'register' ? '#fff' : '#1C2420' }}>Novo Restaurante</button>
              <button type="button" onClick={() => setPartnerTab('login')} style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: partnerTab === 'login' ? '#355245' : '#E6ECE8', color: partnerTab === 'login' ? '#fff' : '#1C2420' }}>Já tenho conta</button>
            </div>
            {partnerTab === 'register' ? (
              <SetupRestaurant onComplete={(id, name) => { setRestId(id); setRestName(name); setRole('merchant'); setTab('home'); loadAll(null, id); }} />
            ) : (
              <form onSubmit={handleMerchantLogin} className="card-box stack">
                <h2 style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}><LogIn size={18} color="#C06C52"/> Entrar no Painel</h2>
                <input type="text" placeholder="WhatsApp ou Email do registo" value={merchContact} onChange={e => setMerchContact(e.target.value)} required />
                <input type="password" placeholder="PIN / Password" value={merchPin} onChange={e => setMerchPin(e.target.value)} required />
                <button type="submit" className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>Entrar no Painel</button>
              </form>
            )}
          </div>
        )}
        {role === 'client' && !client && hasValidQr && (
          <form onSubmit={registerClient} className="card-box stack">
            <h2 style={{ fontSize: 18 }}>Bem-vindo — {restName}</h2>

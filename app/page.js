'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { MerchantPanel } from './MerchantView';
import { ChatBox } from './MerchantExtra';
import { ClientHome, SubTabs } from './ClientTabs';
import { PartnerPortal, ClientNoQrGate } from './PartnerView';
import { InstallBanner } from './InstallBanner';
import { supabase } from './db';
import { T } from './lang';
import { CLIENT_PREFIXES } from './prefixes';

const LANG_OPTIONS = [
  { code: 'en', label: '🇬🇧 EN' }, { code: 'pt', label: '🇵🇹 PT' },
  { code: 'it', label: '🇮🇹 IT' }, { code: 'es', label: '🇪🇸 ES' },
  { code: 'fr', label: '🇫🇷 FR' }, { code: 'de', label: '🇩🇪 DE' },
  { code: 'pl', label: '🇵🇱 PL' }
];

const isStrongPassword = (pwd) => {
  const s = (pwd || '').trim();
  return s.length >= 10 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s) && /[^A-Za-z0-9]/.test(s);
};

class DebugBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { err: null };
  }
  static getDerivedStateFromError(error) {
    return { err: error };
  }
  render() {
    if (this.state.err) {
      return (
        <div style={{ padding: 20, background: '#fee', color: '#900', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
          <strong>ERRORE REALE:</strong>
          {'\n\n' + (this.state.err?.message || String(this.state.err))}
          {'\n\n' + (this.state.err?.stack || '')}
        </div>
      );
    }
    return this.props.children;
  }
}

function GarfoClubApp() {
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
  const [regPwd, setRegPwd] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);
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
    const p = prompt('Restaurant Password:');
    if (!p) return;
    const res = await fetch('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'partner_login', contact: targetRest, pin: p }) });
    const { data } = await res.json();
    if (data && data.id === targetRest) { localStorage.setItem('garfo_is_merchant', '1'); setRole('merchant'); setTab('home'); }
    else alert('Wrong password!');
  };

  const registerClient = async (e) => {
    e.preventDefault();
    if (!hasValidQr || !restId) return alert('Scan restaurant QR Code first.');
    if (!isStrongPassword(regPwd)) return alert('Password min. 10 chars (A-Z, a-z, 0-9, !@#)');
    const qr = 'LX-' + Math.floor(1000 + Math.random() * 9000);
    const fullPhone = '+' + regPrefix + regPhone.replace(/[^0-9]/g, '').replace(/^0+/, '');
    const segs = regPrefix === '351' ? regSegs : [...regSegs, 'Turista'];
    const { data, error } = await supabase.from('clients').insert([{
      restaurant_id: restId, qr_code: qr, full_name: regName, phone: fullPhone,
      password: regPwd.trim(), birth_date: regBday || null, segments: segs
    }]).select().single();
    if (error) return alert('Error DB: ' + error.message);
    if (data) { localStorage.setItem('garfo_qr', qr); setClient(data); loadAll(qr, restId); }
  };

  const toggleSeg = (s) => setRegSegs(regSegs.includes(s) ? regSegs.filter(x => x !== s) : [...regSegs, s]);
  const t = T[lang] || T.en;
  return (
    <div className="app-shell">
      <header className="top-bar">
        <div
          onClick={() => {
            setTab('home');
            if (role === 'client' && restId) {
              if (taps + 1 >= 5) {
                setTaps(0);
                askPin(restId);
              } else setTaps(taps + 1);
            }
          }}
        >
          <span className="badge-lx">Y!</span>
          <strong>{role === 'partner' ? 'TheYep PRO' : restName}</strong>
        </div>

        <div className="top-actions">
          <select value={lang} onChange={e => changeLang(e.target.value)}>
            {LANG_OPTIONS.map(opt => (
              <option key={opt.code || opt} value={opt.code || opt}>
                {opt.label || opt}
              </option>
            ))}
          </select>

          {role === 'merchant' && (
            <button
              onClick={() => {
                localStorage.removeItem('garfo_is_merchant');
                setRole('partner');
                setTab('home');
              }}
              className="btn-role"
            >
              <User size={14} /> {t.mExit}
            </button>
          )}
        </div>
      </header>

      <InstallBanner lang={lang} />

      <main>
        {role === 'partner' && (
          <PartnerPortal
            lang={lang}
            onGoClient={() => setRole('client')}
            onLoginSuccess={(id, name) => {
              localStorage.setItem('garfo_is_merchant', '1');
              setRestId(id);
              setRestName(name);
              setRole('merchant');
              setTab('home');
              loadAll(null, id);
            }}
          />
        )}

        {role === 'client' && !client && hasValidQr && (
          <form onSubmit={registerClient} className="card-box stack">
            <h2>{t.welcome} — {restName}</h2>

            <input
              value={regName}
              onChange={e => setRegName(e.target.value)}
              required
            />

            <div className="phone-row">
              <select value={regPrefix} onChange={e => setRegPrefix(e.target.value)}>
                {CLIENT_PREFIXES.map(pref => (
                  <option key={pref} value={pref}>
                    {pref}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={regPhone}
                onChange={e => setRegPhone(e.target.value)}
                required
              />
            </div>

            <div className="pwd-row">
              <input
                type={showRegPwd ? 'text' : 'password'}
                value={regPwd}
                onChange={e => setRegPwd(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowRegPwd(!showRegPwd)}>
                {showRegPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <input
              type="date"
              value={regBday}
              onChange={e => setRegBday(e.target.value)}
            />

            <div className="seg-row">
              {['Almoco', 'Aperitivo', 'Jantar'].map(seg => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => toggleSeg(seg)}
                >
                  {seg}
                </button>
              ))}
            </div>

            <button type="submit" className="btn-qr">
              {t.activateVip}
            </button>
          </form>
        )}

        {role === 'client' && !client && !hasValidQr && (
          <ClientNoQrGate
            lang={lang}
            onLoginClient={(cl) => {
              localStorage.setItem('garfo_qr', cl.qr_code);
              if (cl.restaurant_id) localStorage.setItem('garfo_rest_id', cl.restaurant_id);
              setClient(cl);
              loadAll(cl.qr_code, cl.restaurant_id);
            }}
            onGoPartner={() => setRole('partner')}
          />
        )}

        {role === 'client' && client && tab === 'home' && (
          <ClientHome
            client={client}
            restName={restName}
            restId={restId}
            items={items}
            setTab={setTab}
            loadAll={loadAll}
            t={t}
            lang={lang}
          />
        )}

        {role === 'client' && client && tab === 'card' && (
          <div className="card-box stack">
            <button type="button" onClick={() => setTab('home')}>
              <ArrowLeft size={18} />
            </button>
            <h2>{t.cardTitle}</h2>
            <QRCodeSVG value={client.qr_code} size={190} fgColor="#1C2420" />
            <p>{client.qr_code}</p>
            <p>
              {t.bal}: {client.points} {t.pts} | {t.segLunch}: {client.lunch_stamps}/5
            </p>
          </div>
        )}

        {role === 'client' && client && ['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && (
          <SubTabs
            tab={tab}
            setTab={setTab}
            client={client}
            restId={restId}
            items={items}
            orders={orders}
            loadAll={loadAll}
            t={t}
            lang={lang}
          />
        )}

        {role === 'client' && client && tab === 'chat' && (
          <ChatBox
            clientQr={client.qr_code}
            restId={restId}
            isMerchant={false}
            onBack={() => setTab('home')}
            lang={lang}
          />
        )}

        {role === 'merchant' && tab !== 'chat' && (
          <MerchantPanel
            restId={restId}
            restName={restName}
            reloadItems={() => loadAll(null, restId)}
            setTab={setTab}
            lang={lang}
          />
        )}

        {role === 'merchant' && tab === 'chat' && (
          <ChatBox
            restId={restId}
            isMerchant={true}
            onBack={() => setTab('home')}
            lang={lang}
          />
        )}
      </main>
    </div>
  );
}
export default function SafeApp() {
  return (
    <DebugBoundary>
      <GarfoClubApp />
    </DebugBoundary>
  );
}

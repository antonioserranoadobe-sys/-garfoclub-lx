'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, ArrowLeft, Eye, EyeOff, Store } from 'lucide-react';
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

const PWD_UI = {
  en: { ph: 'Create Password (min. 10 chars: A-Z, a-z, 0-9, !@#)', err: 'Password must be at least 10 characters and include 1 uppercase letter, 1 lowercase letter, 1 number and 1 special symbol!', pinPrompt: 'Restaurant Password:', pinWrong: 'Wrong password!', staffBtn: 'Staff / Cashier', clientBtn: 'Client View', loginTab: 'Sign In', regTab: 'New Card' },
  pt: { ph: 'Criar Password (mín. 10 car.: A-Z, a-z, 0-9, !@#)', err: 'A password deve ter pelo menos 10 caracteres, com 1 maiúscula, 1 minúscula, 1 número e 1 símbolo especial!', pinPrompt: 'Password do Restaurante:', pinWrong: 'Password incorreta!', staffBtn: 'Caixa / Equipa', clientBtn: 'Modo Cliente', loginTab: 'Entrar', regTab: 'Novo Cartão' },
  it: { ph: 'Crea Password (min. 10 car.: A-Z, a-z, 0-9, !@#)', err: 'La password deve avere almeno 10 caratteri e includere 1 maiuscola, 1 minuscola, 1 numero e 1 simbolo speciale!', pinPrompt: 'Password Ristorante:', pinWrong: 'Password errata!', staffBtn: 'Cassa / Staff', clientBtn: 'Vista Cliente', loginTab: 'Accedi', regTab: 'Nuova Tessera' },
  es: { ph: 'Crear Contraseña (mín. 10 car.: A-Z, a-z, 0-9, !@#)', err: '¡La contraseña debe tener al menos 10 caracteres e incluir 1 mayúscula, 1 minúscula, 1 número y 1 símbolo especial!', pinPrompt: 'Contraseña del Restaurante:', pinWrong: '¡Contraseña incorrecta!', staffBtn: 'Caja / Staff', clientBtn: 'Vista Cliente', loginTab: 'Entrar', regTab: 'Nueva Tarjeta' },
  fr: { ph: 'Créer Mot de passe (min. 10 car. : A-Z, a-z, 0-9, !@#)', err: 'Le mot de passe doit contenir au moins 10 caractères, dont 1 majuscule, 1 minuscule, 1 chiffre et 1 symbole spécial !', pinPrompt: 'Mot de passe Restaurant :', pinWrong: 'Mot de passe incorrect !', staffBtn: 'Caisse / Staff', clientBtn: 'Vue Client', loginTab: 'Connexion', regTab: 'Nouvelle Carte' },
  de: { ph: 'Passwort erstellen (mind. 10 Zeichen: A-Z, a-z, 0-9, !@#)', err: 'Das Passwort muss mindestens 10 Zeichen lang sein und 1 Großbuchstaben, 1 Kleinbuchstaben, 1 Zahl sowie 1 Sonderzeichen enthalten!', pinPrompt: 'Restaurant-Passwort:', pinWrong: 'Falsches Passwort!', staffBtn: 'Kasse / Personal', clientBtn: 'Kundenansicht', loginTab: 'Anmelden', regTab: 'Neue Karte' },
  pl: { ph: 'Utwórz Hasło (min. 10 znaków: A-Z, a-z, 0-9, !@#)', err: 'Hasło musi mieć co najmniej 10 znaków oraz zawierać 1 wielką literę, 1 małą literę, 1 cyfrę i 1 znak specjalny!', pinPrompt: 'Hasło Restauracji:', pinWrong: 'Błędne hasło!', staffBtn: 'Kasa / Personel', clientBtn: 'Widok Klienta', loginTab: 'Zaloguj', regTab: 'Nowa Karta' }
};

const isStrongPassword = (pwd) => {
  const s = (pwd || '').trim();
  return s.length >= 10 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s) && /[^A-Za-z0-9]/.test(s);
};
export default function GarfoClubApp() {
  const [lang, setLang] = useState('en');
  const [role, setRole] = useState('client');
  const [hasValidQr, setHasValidQr] = useState(false);
  const [tab, setTab] = useState('home');
  const [restId, setRestId] = useState('');
  const [restName, setRestName] = useState('TheYep');
  const [client, setClient] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [authTab, setAuthTab] = useState('register');
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPwd, setLoginPwd] = useState('');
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
    const ui = PWD_UI[lang] || PWD_UI.en;
    if (localStorage.getItem('garfo_is_merchant') === '1' && targetRest) {
      setRole('merchant');
      setTab('home');
      return;
    }
    const p = prompt(ui.pinPrompt);
    if (!p) return;
    const res = await fetch('/api/db', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'partner_login', contact: targetRest, pin: p }) });
    const { data } = await res.json();
    if (data && data.id === targetRest) {
      localStorage.setItem('garfo_is_merchant', '1');
      setRole('merchant');
      setTab('home');
    } else alert(ui.pinWrong);
  };

  const registerClient = async (e) => {
    e.preventDefault();
    const ui = PWD_UI[lang] || PWD_UI.en;
    if (!hasValidQr || !restId) return alert('Scan restaurant QR Code first.');
    if (!isStrongPassword(regPwd)) return alert(ui.err);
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

  const handleClientLogged = (cl) => {
    localStorage.setItem('garfo_qr', cl.qr_code);
    if (cl.restaurant_id) {
      setRestId(cl.restaurant_id);
      localStorage.setItem('garfo_rest_id', cl.restaurant_id);
    }
    setClient(cl);
    setTab('home');
    loadAll(cl.qr_code, cl.restaurant_id || restId);
  };

  const handlePartnerLogged = (rId, rName) => {
    setRestId(rId);
    setRestName(rName || 'TheYep');
    localStorage.setItem('garfo_rest_id', rId);
    localStorage.setItem('garfo_rest_name', rName || 'TheYep');
    localStorage.setItem('garfo_is_merchant', '1');
    setRole('merchant');
    setTab('home');
    loadAll(null, rId);
  };

  const loginClientApi = async (e) => {
    e.preventDefault();
    const ui = PWD_UI[lang] || PWD_UI.en;
    const res = await fetch('/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'client_login', phone: loginPhone, password: loginPwd }),
    });
    const { data: found, error } = await res.json();
    if (error || !found) return alert(ui.pinWrong);
    handleClientLogged(found);
  };

  const toggleSeg = (s) => setRegSegs(regSegs.includes(s) ? regSegs.filter(x => x !== s) : [...regSegs, s]);
  const t = T[lang] || T.en;
  const ui = PWD_UI[lang] || PWD_UI.en;
  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={() => setTab('home')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <span className="badge-lx">Y!</span>
          <strong style={{ fontSize: 16 }}>{restName}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <select
            value={lang}
            onChange={(e) => changeLang(e.target.value)}
            style={{ width: 'auto', marginTop: 0, background: '#2F483D', color: '#F6F7F4', border: '1px solid #5C7F70', borderRadius: 99, padding: '5px 8px', fontSize: 12, fontWeight: 700 }}
          >
            {LANG_OPTIONS.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
          </select>

          {role === 'merchant' ? (
            <button
              type="button"
              className="btn-role"
              onClick={() => { setRole('client'); setTab('home'); }}
            >
              <User size={13} /> {ui.clientBtn}
            </button>
          ) : restId ? (
            <button
              type="button"
              className="btn-role"
              onClick={() => askPin(restId)}
            >
              <Store size={13} /> {ui.staffBtn}
            </button>
          ) : null}
        </div>
      </header>

      <InstallBanner lang={lang} />

      <main>
        {role === 'partner' && (
          <PartnerPortal
            lang={lang}
            onLoginSuccess={handlePartnerLogged}
            onSuccess={handlePartnerLogged}
          />
        )}

        {role === 'merchant' && (
          <MerchantPanel
            restId={restId}
            restName={restName}
            items={items}
            reloadAll={() => loadAll(null, restId)}
            lang={lang}
          />
        )}

        {role === 'client' && !client && !hasValidQr && !restId && (
          <ClientNoQrGate
            lang={lang}
            onLoginClient={handleClientLogged}
            onGoPartner={() => setRole('partner')}
          />
        )}

        {role === 'client' && !client && (hasValidQr || restId) && (
          <div className="card-box stack">
            <div className="grid-2">
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={authTab === 'register' ? 'btn-dark' : 'bar-btn c-sage-light'}
              >
                {ui.regTab}
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={authTab === 'login' ? 'btn-dark' : 'bar-btn c-sage-light'}
              >
                {ui.loginTab}
              </button>
            </div>

            {authTab === 'login' ? (
              <form onSubmit={loginClientApi} className="stack">
                <input type="tel" placeholder="WhatsApp (e.g. +351 912345678)" value={loginPhone} onChange={(e) => setLoginPhone(e.target.value)} required />
                <input type="password" placeholder="Password" value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} required />
                <button type="submit" className="btn-dark" style={{ width: '100%', padding: 12 }}>{ui.loginTab}</button>
              </form>
            ) : (
              <form onSubmit={registerClient} className="stack">
                <input placeholder={t.namePh || 'Full Name'} value={regName} onChange={(e) => setRegName(e.target.value)} required />
                <div style={{ display: 'flex', gap: 8 }}>
                  <select style={{ width: 110 }} value={regPrefix} onChange={(e) => setRegPrefix(e.target.value)}>
                    {CLIENT_PREFIXES.map((p) => <option key={p.code} value={p.code}>+{p.code} {p.country}</option>)}
                  </select>
                  <input type="tel" placeholder={t.phonePh || 'Phone'} value={regPhone} onChange={(e) => setRegPhone(e.target.value)} required />
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showRegPwd ? 'text' : 'password'}
                    placeholder={ui.ph}
                    value={regPwd}
                    onChange={(e) => setRegPwd(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPwd(!showRegPwd)}
                    style={{ position: 'absolute', right: 12, top: 16, background: 'none', color: '#5C7F70' }}
                  >
                    {showRegPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <input type="date" value={regBday} onChange={(e) => setRegBday(e.target.value)} />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['Almoco', 'Jantar', 'Drinks'].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => toggleSeg(s)}
                      className={regSegs.includes(s) ? 'btn-qr' : 'bar-btn c-sage-light'}
                      style={{ padding: '6px 12px', fontSize: 12 }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button type="submit" className="btn-dark" style={{ width: '100%', padding: 12 }}>
                  <User size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  {t.regBtn || 'Create VIP Card'}
                </button>
              </form>
            )}
          </div>
        )}

        {role === 'client' && client && tab === 'home' && (
          <ClientHome
            client={client}
            restName={restName}
            restId={restId}
            items={items}
            setTab={setTab}
            loadAll={() => loadAll(client.qr_code, restId)}
            t={t}
            lang={lang}
          />
        )}

        {role === 'client' && client && tab === 'card' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <button className="bar-btn c-sage-light" onClick={() => setTab('home')} style={{ alignSelf: 'flex-start' }}>
              <ArrowLeft size={15} /> {t.back || 'Back'}
            </button>
            <h3>{client.full_name}</h3>
            <div style={{ background: '#fff', padding: 14, borderRadius: 16, border: '2px solid #355245' }}>
              <QRCodeSVG value={client.qr_code} size={180} fgColor="#1C2420" />
            </div>
            <strong style={{ letterSpacing: 2 }}>{client.qr_code}</strong>
            <span className="pill-pts">{client.points || 0} {t.pts || 'PTS'}</span>
          </div>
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

        {role === 'client' && client && ['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && (
          <SubTabs
            tab={tab}
            setTab={setTab}
            client={client}
            items={items}
            orders={orders}
            loadAll={() => loadAll(client.qr_code, restId)}
            t={t}
            lang={lang}
          />
        )}
      </main>
    </div>
  );
}

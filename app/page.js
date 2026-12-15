'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { supabase } from './db';
import { MerchantPanel } from './MerchantView';
import { ChatBox } from './MerchantExtra';
import { ClientHome, SubTabs } from './ClientTabs';
import { PartnerPortal, ClientNoQrGate } from './PartnerView';
import { InstallBanner } from './InstallBanner';
import { T } from './lang';
import { CLIENT_PREFIXES } from './prefixes';

const safeStorage = {
  get: (key) => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } catch {}
  },
  remove: (key) => {
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem(key);
    } catch {}
  },
};

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Errore imprevisto' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, background: '#111', color: '#fff', minHeight: '100vh', fontFamily: 'sans-serif' }}>
          <h2 style={{ color: '#f59e0b', marginBottom: 8 }}>TheYep — Ripristino</h2>
          <p style={{ fontSize: 13, color: '#ccc', marginBottom: 16 }}>Dettaglio tecnico: {this.state.errorMsg}</p>
          <button
            onClick={() => {
              safeStorage.remove('garfo_qr');
              window.location.href = window.location.pathname;
            }}
            style={{ padding: '10px 16px', background: '#f59e0b', color: '#000', border: 'none', borderRadius: 8, fontWeight: 'bold' }}
          >
            Ricarica App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const LANG_OPTIONS = [
  { code: 'pt', label: '🇵🇹 PT' },
  { code: 'en', label: '🇬🇧 EN' },
  { code: 'it', label: '🇮🇹 IT' },
  { code: 'es', label: '🇪🇸 ES' },
  { code: 'fr', label: '🇫🇷 FR' },
  { code: 'de', label: '🇩🇪 DE' },
  { code: 'pl', label: '🇵🇱 PL' },
];

const DEFAULT_PREFIXES = ['+351', '+39', '+34', '+33', '+44', '+1'];
function GarfoClubAppContent() {
  const [role, setRole] = useState('client');
  const [lang, setLang] = useState('pt');
  const [tab, setTab] = useState('home');
  const [taps, setTaps] = useState(0);

  const [restId, setRestId] = useState('');
  const [restName, setRestName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [client, setClient] = useState(null);
  const [hasValidQr, setHasValidQr] = useState(false);
  const [showVipForm, setShowVipForm] = useState(false);
  const [scannedQr, setScannedQr] = useState('');

  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [regName, setRegName] = useState('');
  const [regPrefix, setRegPrefix] = useState('+351');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regEmailConfirm, setRegEmailConfirm] = useState('');
  const [regPwd, setRegPwd] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [regBday, setRegBday] = useState('');
  const [regSegments, setRegSegments] = useState([]);
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const t = (T && (T[lang] || T.pt || T.it || Object.values(T)[0])) || {};
  const safePrefixes = (Array.isArray(CLIENT_PREFIXES) && CLIENT_PREFIXES.length > 0 ? CLIENT_PREFIXES : DEFAULT_PREFIXES)
    .map((item) => (typeof item === 'object' && item !== null ? item : { code: String(item), label: String(item) }));

  const changeLang = (newLang) => {
    setLang(newLang);
    safeStorage.set('garfo_lang', newLang);
  };

  const toggleSeg = (seg) => {
    setRegSegments((prev) =>
      prev.includes(seg) ? prev.filter((s) => s !== seg) : [...prev, seg]
    );
  };

  const loadAll = useCallback(async (customQr = null, customRestId = null) => {
    try {
      const targetRestId = customRestId || restId || safeStorage.get('garfo_rest_id');
      const targetQr = customQr || client?.qr_code || safeStorage.get('garfo_qr');

      if (targetRestId) {
        const { data: rData } = await supabase
          .from('restaurants')
          .select()
          .eq('id', targetRestId)
          .maybeSingle();

        if (rData) {
          setRestId(rData.id);
          setRestName(rData.name || '');
          safeStorage.set('garfo_rest_id', String(rData.id));
          if (rData.name) safeStorage.set('garfo_rest_name', rData.name);
        }

        const { data: itemsData } = await supabase
          .from('items')
          .select()
          .eq('restaurant_id', targetRestId)
          .order('created_at', { ascending: false });

        if (Array.isArray(itemsData)) setItems(itemsData);
      }

      if (targetQr) {
        const { data: clData } = await supabase
          .from('clients')
          .select()
          .eq('qr_code', targetQr)
          .maybeSingle();

        if (clData) {
          setClient(clData);
          const { data: ordData } = await supabase
            .from('orders')
            .select()
            .eq('client_qr', clData.qr_code)
            .order('created_at', { ascending: false });

          if (Array.isArray(ordData)) setOrders(ordData);
        }
      }
    } catch (err) {
      console.error('Errore loadAll:', err);
    }
  }, [client?.qr_code, restId]);
  useEffect(() => {
    async function init() {
      const savedLang = safeStorage.get('garfo_lang');
      if (savedLang) setLang(savedLang);

      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('pro') === '1') {
          setRole('partner');
          return;
        }
      } catch {}

      const entryParams = new URLSearchParams(window.location.search);
      const staffRest = entryParams.get('r') || entryParams.get('rest');
      if (entryParams.get('staff') === '1' && staffRest) {
        setRestId(staffRest);
        setRole('client');
        await askPin(staffRest);
        return;
      }
      const isMerchant = safeStorage.get('garfo_is_merchant');
      const deviceRole = safeStorage.get('garfo_device_role');
      const savedRestId = safeStorage.get('garfo_rest_id') || '';
      const savedRestName = safeStorage.get('garfo_rest_name') || '';

      if (isMerchant === '1' && savedRestId) {
        setRestId(savedRestId);
        setRestName(savedRestName);
        setRole('merchant');
        setTab('home');
        await loadAll(null, savedRestId);
        return;
      }

      if (deviceRole === 'restaurant') {
        setRole('partner');
        return;
      }

      try {
        const params = new URLSearchParams(window.location.search);
        const pathMatch = window.location.pathname.match(/^\/r\/([^/]+)/);
        const pathRestId = pathMatch ? decodeURIComponent(pathMatch[1]) : '';

        const urlQr = params.get('qr') || params.get('c') || safeStorage.get('garfo_qr') || '';
        const qrRestParam = params.get('r') || params.get('rest') || pathRestId || '';
        const urlRest = qrRestParam || savedRestId || '';
        const urlTable = params.get('table') || params.get('tavolo') || params.get('t') || (!qrRestParam ? safeStorage.get('garfo_table') : '') || '';

        if (urlTable) {
          setTableNumber(String(urlTable));
          safeStorage.set('garfo_table', String(urlTable));
        } else {
          setTableNumber('');
          safeStorage.remove('garfo_table');
        }

        if (urlRest) {
          const { data: target, error } = await supabase.from('restaurants').select('id').eq('id', urlRest).maybeSingle();
          if (error || !target) {
            setHasValidQr(false);
            setTableNumber('');
            safeStorage.remove('garfo_table');
            safeStorage.remove('garfo_rest_id');
            return;
          }
          setRestId(urlRest);
          safeStorage.set('garfo_rest_id', urlRest);
          await loadAll(null, urlRest);
          if (urlTable) {
            setTab('menu');
          }
        }

        let foundClient = null;
        if (urlQr) {
          setScannedQr(urlQr);
          safeStorage.set('garfo_qr', urlQr);
          const { data: clData } = await supabase
            .from('clients')
            .select()
            .eq('qr_code', urlQr)
            .maybeSingle();

          if (clData) {
            foundClient = clData;
            setClient(clData);
            const rId = qrRestParam || clData.restaurant_id || urlRest;
            if (rId) {
              setRestId(rId);
              await loadAll(clData.qr_code, rId);
            }
          }
        }

        if (!foundClient && urlRest && (qrRestParam || urlQr)) {
          const { data: validRestaurant, error } = await supabase.from('restaurants').select('id').eq('id', urlRest).maybeSingle();
          setHasValidQr(!error && Boolean(validRestaurant));
          if (error || !validRestaurant) {
            setTableNumber('');
            safeStorage.remove('garfo_table');
          }
        }
      } catch (err) {
        console.error('Errore parsing URL:', err);
      }
    }

    init();
  }, []);

  const askPin = async (targetRest) => {
    const p = typeof window !== 'undefined' ? window.prompt('PIN Ristoratore:') : null;
    if (!p) return;
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'partner_login', contact: targetRest, pin: p }),
      });
      const json = await res.json();
      if (json?.data && String(json.data.id) === String(targetRest)) {
        safeStorage.set('garfo_device_role', 'restaurant');
        safeStorage.set('garfo_is_merchant', '1');
        safeStorage.set('garfo_rest_id', String(json.data.id));
        if (json.data.name) safeStorage.set('garfo_rest_name', json.data.name);
        setRestId(String(json.data.id));
        setRestName(json.data.name || '');
        setRole('merchant');
        setTab('home');
        loadAll(null, json.data.id);
      }
    } catch (err) {
      console.error('Errore askPin:', err);
    }
  };
  const registerClient = async (e) => {
    e.preventDefault();
    setRegError('');

    const cleanEmail = regEmail.trim().toLowerCase();
    const cleanEmailConfirm = regEmailConfirm.trim().toLowerCase();

    if (!cleanEmail || cleanEmail !== cleanEmailConfirm) {
      setRegError(t?.emailMismatch || 'Le due email non coincidono. Controlla e riprova.');
      return;
    }

    setIsRegistering(true);
    try {
      const qrCodeValue = scannedQr || `GC-${Date.now()}`;
      const newClient = {
        full_name: regName.trim(),
        phone: `${regPrefix}${regPhone.trim()}`,
        email: cleanEmail,
        password: regPwd,
        birth_date: regBday || null,
        segments: regSegments,
        qr_code: qrCodeValue,
        restaurant_id: restId,
        points: 0,
        lunch_stamps: 0,
      };

      const { data, error } = await supabase
        .from('clients')
        .insert([newClient])
        .select()
        .single();

      if (error || !data) {
        setRegError(error?.message || 'Errore durante la registrazione. Riprova.');
        setIsRegistering(false);
        return;
      }

      safeStorage.set('garfo_qr', data.qr_code);
      if (data.restaurant_id) safeStorage.set('garfo_rest_id', String(data.restaurant_id));
      setClient(data);
      setHasValidQr(false);
      setShowVipForm(false);

      if (data.email) {
        try {
          const emailRes = await fetch('/api/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'welcome_client',
              name: data.full_name,
              to: data.email,
              qr_code: data.qr_code,
              restaurantName: restName || 'TheYep',
              lang,
            }),
          });
          if (!emailRes.ok) {
            const errBody = await emailRes.text();
            console.error('Errore invio email conferma:', emailRes.status, errBody);
          }
        } catch (emailErr) {
          console.error('Errore rete /api/email:', emailErr);
        }
      }

      await loadAll(data.qr_code, data.restaurant_id);
    } catch (err) {
      console.error('Errore registrazione cliente:', err);
      setRegError('Errore imprevisto durante la registrazione.');
    } finally {
      setIsRegistering(false);
    }
  };
  const shouldShowVipRegistration =
    role === 'client' &&
    !client &&
    hasValidQr &&
    (!tableNumber || showVipForm);

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
            style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            <span className="badge-lx">Y!</span>
            <strong>{role === 'partner' ? 'TheYep PRO' : restName || 'TheYep'}</strong>
            {role === 'client' && tableNumber && (
              <span style={{ fontSize: 11, background: '#f59e0b', color: '#000', padding: '2px 6px', borderRadius: 6, fontWeight: 'bold' }}>
                Tavolo #{tableNumber}
              </span>
            )}
          </div>

          {role === 'merchant' && (
            <button
              onClick={() => {
                safeStorage.remove('garfo_is_merchant');
                safeStorage.remove('garfo_qr');
                safeStorage.remove('garfo_rest_id');
                safeStorage.remove('garfo_rest_name');
                setRole('partner');
                setTab('home');
              }}
              className="btn-role"
              style={{ padding: '4px 8px', fontSize: 11 }}
            >
              <User size={12} /> {t?.mExit || 'Esci'}
            </button>
          )}
        </div>

        <div className="top-actions">
          <select value={lang} onChange={(e) => changeLang(e.target.value)}>
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <InstallBanner lang={lang} />
      <main>
        {role === 'partner' && (
          <PartnerPortal
            lang={lang}
            onGoClient={safeStorage.get('garfo_device_role') === 'restaurant' ? null : () => setRole('client')}
            onLoginSuccess={(id, name) => {
              safeStorage.set('garfo_device_role', 'restaurant');
              safeStorage.set('garfo_is_merchant', '1');
              safeStorage.set('garfo_rest_id', String(id));
              if (name) safeStorage.set('garfo_rest_name', name);
              setRestId(id);
              setRestName(name || '');
              setRole('merchant');
              setTab('home');
              loadAll(null, id);
            }}
          />
        )}

        {shouldShowVipRegistration && (
          <form onSubmit={registerClient} className="card-box stack">
            {tableNumber && (
              <button
                type="button"
                onClick={() => setShowVipForm(false)}
                style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, fontSize: 13 }}
              >
                <ArrowLeft size={16} /> {t?.backToMenu || 'Torna al Menu'}
              </button>
            )}
            <h2>{t?.welcome || 'Benvenuto'} — {restName}</h2>

            <input
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder={t?.namePlaceholder || 'Nome'}
              required
            />

            <div className="phone-row">
              <select value={regPrefix} onChange={(e) => setRegPrefix(e.target.value)}>
                {safePrefixes.map((pref) => (
                  <option key={pref.code} value={pref.code}>
                    {pref.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder={t?.phonePlaceholder || 'Telefono'}
                required
              />
            </div>

            <input
              type="email"
              value={regEmail}
              onChange={(e) => {
                setRegEmail(e.target.value);
                if (regError) setRegError('');
              }}
              placeholder={t?.emailPlaceholder || 'Email'}
              required
            />

            <input
              type="email"
              value={regEmailConfirm}
              onChange={(e) => {
                setRegEmailConfirm(e.target.value);
                if (regError) setRegError('');
              }}
              placeholder={t?.emailConfirmPlaceholder || 'Conferma Email'}
              required
            />
            <div className="pwd-row">
              <input
                type={showRegPwd ? 'text' : 'password'}
                value={regPwd}
                onChange={(e) => setRegPwd(e.target.value)}
                placeholder={t?.pwdPlaceholder || 'Password'}
                required
              />
              <button type="button" onClick={() => setShowRegPwd(!showRegPwd)}>
                {showRegPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <input
              type="date"
              value={regBday}
              onChange={(e) => setRegBday(e.target.value)}
            />

            <div className="seg-row">
              {['Almoco', 'Aperitivo', 'Jantar'].map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => toggleSeg(seg)}
                  className={regSegments.includes(seg) ? 'active' : ''}
                >
                  {seg}
                </button>
              ))}
            </div>

            {regError && (
              <p style={{ color: '#ef4444', fontSize: 13, fontWeight: 'bold', margin: 0 }}>
                {regError}
              </p>
            )}

            <button type="submit" className="btn-qr" disabled={isRegistering}>
              {isRegistering ? (t?.loading || 'Attivazione...') : (t?.activateVip || 'Attiva VIP')}
            </button>
          </form>
        )}

        {role === 'client' && !client && !hasValidQr && !tableNumber && (
          <ClientNoQrGate
            lang={lang}
            onLoginClient={(cl) => {
              if (!cl) return;
              if (cl.qr_code) safeStorage.set('garfo_qr', cl.qr_code);
              if (cl.restaurant_id) safeStorage.set('garfo_rest_id', String(cl.restaurant_id));
              setClient(cl);
              loadAll(cl.qr_code, cl.restaurant_id);
            }}
            onGoPartner={() => setRole('partner')}
          />
        )}

        {role === 'client' && !client && tableNumber && restId && !showVipForm && (
          <>
            <div
              style={{
                background: 'linear-gradient(135deg, #355245 0%, #1C2420 100%)',
                color: '#fff',
                padding: '12px 14px',
                borderRadius: 14,
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              }}
            >
              <div style={{ fontSize: 13, lineHeight: 1.35 }}>
                <strong style={{ display: 'block', color: '#fbbf24', marginBottom: 2 }}>
                  🎁 {t?.vipBannerTitle || 'Carta VIP & App Gratuita'}
                </strong>
                <span>{t?.vipBannerSub || 'Attiva ora per accumulare punti e pranzi gratis!'}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHasValidQr(true);
                  setShowVipForm(true);
                }}
                style={{
                  background: '#C06C52',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 10,
                  padding: '9px 12px',
                  fontWeight: 'bold',
                  fontSize: 12,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {t?.activateVip || 'Attiva VIP'}
              </button>
            </div>

            <SubTabs
              tab="menu"
              setTab={setTab}
              client={null}
              restId={restId}
              tableNumber={tableNumber}
              items={items}
              orders={orders}
              loadAll={loadAll}
              t={t}
              lang={lang}
            />
          </>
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
            <h2>{t?.cardTitle || 'La tua Card'}</h2>
            {client?.qr_code ? (
              <QRCodeSVG value={String(client.qr_code)} size={190} fgColor="#1C2420" />
            ) : null}
            <p>{client?.qr_code || ''}</p>
            <p>
              {t?.bal || 'Saldo'}: {client?.points ?? 0} {t?.pts || 'pt'} | {t?.segLunch || 'Pranzo'}: {client?.lunch_stamps ?? 0}/5
            </p>
          </div>
        )}

        {role === 'client' && client && ['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && (
          <SubTabs
            tab={tab}
            setTab={setTab}
            client={client}
            restId={restId}
            tableNumber={tableNumber}
            items={items}
            orders={orders}
            loadAll={loadAll}
            t={t}
            lang={lang}
          />
        )}

        {role === 'client' && client && tab === 'chat' && (
          <ChatBox
            clientQr={client?.qr_code || ''}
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
            onSwitchRestaurant={(newId, newName) => {
              safeStorage.set('garfo_rest_id', String(newId));
              safeStorage.set('garfo_rest_name', newName);
              setRestId(String(newId));
              setRestName(newName);
              loadAll(null, newId);
            }}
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

export default function GarfoClubApp() {
  return (
    <AppErrorBoundary>
      <GarfoClubAppContent />
    </AppErrorBoundary>
  );
}


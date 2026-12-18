'use client';
import {installIcon,manifestUrl} from './installIcons.mjs';
import {accessText,sessionChanged} from './sessionGuard.mjs';
import {signupError} from './vipSignup.mjs';
import VipPrivacy from './VipPrivacy';
import {Marketing} from './Marketing';
import Recovery from './Recovery';
import {LegalLinks} from './LegalLinks';
import {labelsFor,darkBrand} from './labels.mjs';

import logoIcon from './ab82eec1-7da6-48ed-981c-d8a567b70988_2A113AC6-63F5-472D-BF59-D8FE62AA3F0C.jpeg';
import React, { useState, useEffect, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { copy, registration } from './links.mjs';
import { action, supabase } from './db';
import { MerchantPanel, BusinessNav } from './MerchantView';
import PushSettings,{activePush} from './PushSettings';
import Reservations,{BookingButton,bookingText} from './Reservations';
import NotificationInbox from './NotificationInbox';
import { ChatBox } from './MerchantExtra';
import {VipContact} from './VipContact';
import { ClientHome, SubTabs } from './ClientTabs';
import { entry, destination, entryLanguage, merchantLaunch } from './entry.mjs';
import { PartnerPortal, ClientNoQrGate } from './PartnerView';
import { InstallBanner } from './InstallBanner';
import { T } from './lang';
import VipPhone from './VipPhone';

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


function GarfoClubAppContent() {
  const [returning,setReturning]=useState(false);
  const [restaurant,setRestaurant]=useState({});
  const initialized=React.useRef(false);
  const guestPreview=React.useRef(false);
  const [staffTarget,setStaffTarget]=useState('');
  const [role, setRole] = useState(null);
  const [lang, setLang] = useState('pt');
  const [tab, setTab] = useState('home');
  const [taps, setTaps] = useState(0);

  const [restId, setRestId] = useState('');
  const [restName, setRestName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [client, setClient] = useState(null);
  const [hasValidQr, setHasValidQr] = useState(false);
  const [showVipForm, setShowVipForm] = useState(false);
  

  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regEmailConfirm, setRegEmailConfirm] = useState('');
  const [confirmPwd,setConfirmPwd]=useState('');
  const [showConfirm,setShowConfirm]=useState(false);
  const [regPwd, setRegPwd] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [regBday, setRegBday] = useState('');
  const [regSegments, setRegSegments] = useState([]);
  const [resumePickup,setResumePickup]=useState(false);
  const [loginPhone,setLoginPhone]=useState('');
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const t = {...T[lang],...registration(lang)};
  useEffect(()=>{ document.documentElement.lang=lang; },[lang]);
  const [installReady,setInstallReady]=useState(false);
  const installId=role==='client'?restaurant.id:null;
  const business=role==='merchant'||role==='partner';
  const [businessLaunch,setBusinessLaunch]=useState(false);
  const installName=business?'TheYep PRO':installId && restaurant.white?restaurant.name:'TheYep';
  useEffect(()=>{
    if(!installReady)return;
    document.title=installName;
    const existingTitle=document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const appleTitle=existingTitle||document.createElement('meta');
    const previousTitle=appleTitle.getAttribute('content');
    appleTitle.name='apple-mobile-web-app-title';
    appleTitle.content=installName;
    if(!existingTitle)document.head.appendChild(appleTitle);
    const existingIcon=document.querySelector('link[rel="apple-touch-icon"]');
    const icon=existingIcon || document.createElement('link');
    const original=icon.getAttribute('href');
    icon.rel='apple-touch-icon';
    icon.setAttribute('sizes','180x180');
    const iconUrl=installIcon(180,installId && restaurant.white && restaurant.logo?installId:null,restaurant.white?restaurant.logo:null);
    if(icon.getAttribute('href')!==iconUrl)icon.setAttribute('href',iconUrl);
    if(!existingIcon) document.head.appendChild(icon);
    const existingManifest=document.querySelector('link[rel="manifest"]');
    const manifest=existingManifest||document.createElement('link');
    const previousManifest=manifest.getAttribute('href');
    manifest.rel='manifest';
    const nextManifest=manifestUrl(installId?restaurant:{},business);
    if(manifest.getAttribute('href')!==nextManifest)manifest.setAttribute('href',nextManifest);
    if(!existingManifest)document.head.appendChild(manifest);
    return ()=>{
      if(!existingIcon) icon.remove();
      else if(original) icon.setAttribute('href',original);
      else icon.removeAttribute('href');
      if(!existingManifest)manifest.remove();
      else if(previousManifest)manifest.setAttribute('href',previousManifest);
      else manifest.removeAttribute('href');
      if(!existingTitle)appleTitle.remove();
      else if(previousTitle!==null)appleTitle.setAttribute('content',previousTitle);
      else appleTitle.removeAttribute('content');
    };
  },[business,installReady,installId,installName,restaurant.logo,restaurant.white]);
  const [locked,setLocked]=useState(false);
  const access=restaurant.id===restId?restaurant.access:null;
  useEffect(()=>{
    if(locked || !restId || !(role==='merchant'?access:role==='client' && client?.qr_code))return;
    const expected={role,rest:restId,access,qr:client?.qr_code};
    let disposed=false,busy=false;
    const refresh=async()=>{
      if(disposed || busy || document.hidden)return;
      busy=true;
      try{
        const result=await action('session');
        if(!disposed && sessionChanged(expected,result))setLocked(true);
      }finally{busy=false}
    };
    const timer=setInterval(refresh,access==='team'?10000:30000);
    window.addEventListener('pageshow',refresh);
    window.addEventListener('focus',refresh);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{
      disposed=true;
      clearInterval(timer);
      window.removeEventListener('pageshow',refresh);
      window.removeEventListener('focus',refresh);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[role,access,restId,client?.qr_code,locked]);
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
      const targetQr = customRestId ? customQr : customQr || client?.qr_code;

      if (targetRestId) {
        const { data: rData } = await supabase
          .from('restaurants')
          .select()
          .eq('id', targetRestId)
          .maybeSingle();

        if (rData) {
          setRestaurant(rData);
          setRestId(rData.id);
          setRestName(rData.name || '');
          if(!guestPreview.current){
            safeStorage.set('garfo_rest_id', String(rData.id));
            if (rData.name) safeStorage.set('garfo_rest_name', rData.name);
          }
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

        if (clData && (!targetRestId || clData.restaurant_id===targetRestId)) {
          setClient(clData);
          const { data: ordData } = await supabase
            .from('orders')
            .select()
            .eq('client_qr', clData.qr_code)
            .order('created_at', { ascending: false });

          if (Array.isArray(ordData)) setOrders(ordData.filter(o=>!o.status?.startsWith('CHAT_')));
        }
      }
    } catch (err) {
      console.error('Errore loadAll:', err);
    }
  }, [client?.qr_code, restId]);
  useEffect(() => {
    if(initialized.current) return;
    initialized.current=true;
    async function init() {
      const params=new URLSearchParams(window.location.search);
      setLang(entryLanguage(params, safeStorage.get('garfo_lang'), navigator.languages, copy));
      const pathMatch=window.location.pathname.match(/^\/r\/([^/]+)/);
      const pathRestId=pathMatch?decodeURIComponent(pathMatch[1]):'';
      const route=destination(params,pathRestId);
      if(route.screen==='signup') return setRole('partner');
      const isMerchant = safeStorage.get('garfo_is_merchant');
      const deviceRole = safeStorage.get('garfo_device_role');
      const savedRestId = safeStorage.get('garfo_rest_id') || '';
      const savedRestName = safeStorage.get('garfo_rest_name') || '';
      const {data:session}=await action('session');
      // iOS Home Screen apps have a separate storage context. Do not apply
      // the legacy shortcut heuristic on Android, where browser storage can be shared.
      const legacyIOS=navigator.standalone===true;
      const launch=merchantLaunch(route,params,{merchant:isMerchant,deviceRole,rest:savedRestId},session,legacyIOS);
      if(launch){
        setBusinessLaunch(true);
        if(launch.screen==='login')return askPin(launch.rest);
        guestPreview.current=false;
        safeStorage.set('garfo_device_role','restaurant');
        safeStorage.set('garfo_is_merchant','1');
        safeStorage.set('garfo_rest_id',launch.rest);
        window.history.replaceState(window.history.state,'','/?business=1');
        setRestId(launch.rest);
        if(savedRestId===launch.rest)setRestName(savedRestName);
        setRole('merchant');
        setTab('home');
        await loadAll(null,launch.rest);
        return;
      }

      const explicit=route.screen==='guest';
      guestPreview.current=explicit && (isMerchant==='1' || deviceRole==='restaurant' || session?.role==='merchant');
      setRole('client');
      try {
        const {rest:urlRest,qr:urlQr,table:urlTable,explicit:qrRestParam}=entry(params,pathRestId,{
          rest:savedRestId || session?.rest
        },session);
        safeStorage.remove('garfo_table');
        safeStorage.remove('garfo_table_rest');
        setTableNumber(urlTable);

        if (urlRest) {
          const { data: target, error } = await supabase.from('restaurants').select('id').eq('id', urlRest).maybeSingle();
          if (error || !target) {
            setHasValidQr(false);
            setTableNumber('');
            safeStorage.remove('garfo_table');
            if(!guestPreview.current) safeStorage.remove('garfo_rest_id');
            return;
          }
          setRestId(urlRest);
          if(!guestPreview.current) safeStorage.set('garfo_rest_id', urlRest);
          await loadAll(null, urlRest);
          if (urlTable) {
            setTab('menu');
          }
        }

        let foundClient = null;
        if (urlQr) {
          
          const { data: clData } = await supabase
            .from('clients')
            .select()
            .eq('qr_code', urlQr)
            .maybeSingle();

          if (clData && clData.restaurant_id===urlRest) {
            
            foundClient = clData;
            setClient(clData);
            const rId = qrRestParam || clData.restaurant_id || urlRest;
            if (rId) {
              setRestId(rId);
              await loadAll(clData.qr_code, rId);
            }
          }
        }

        if (urlRest && qrRestParam && params.get('vip')==='1') {
          if(foundClient)setTab('card');
          else setReturning(true);
        } else if (!foundClient && urlRest && qrRestParam) {
          setHasValidQr(true);
        }
      } catch (err) {
        console.error('Errore parsing URL:', err);
      }
    }

    init().finally(()=>setInstallReady(true));
  }, []);

  const askPin = targetRest => {
    setStaffTarget(targetRest);
    setRole('partner');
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

    if(regPwd!==confirmPwd) return setRegError(t.passwordMismatch);
    setIsRegistering(true);
    try {
      
      const newClient = {
        full_name: regName.trim(),
        phone: new FormData(e.currentTarget).get('vipPhone'),
        email: cleanEmail,
        password: regPwd,
        birth_date: regBday || null,
        segments: regSegments,
        lang,
        restaurant_id: restId,
        points: 0,
        lunch_stamps: 0,
      };

      const { data, error, status } = await supabase
        .from('clients')
        .insert([newClient])
        .select()
        .single();

      if (error || !data) {
        setRegError({status});
        setIsRegistering(false);
        return;
      }

      safeStorage.remove('garfo_qr');
      if (data.restaurant_id) safeStorage.set('garfo_rest_id', String(data.restaurant_id));
      safeStorage.remove('garfo_is_merchant');
      safeStorage.remove('garfo_device_role');
      setRegPwd('');
      setConfirmPwd('');
      setClient(data);
      setTab('card');
      setHasValidQr(false);
      setShowVipForm(false);

      await loadAll(data.qr_code, data.restaurant_id);
    } catch (err) {
      setRegError({status:0});
    } finally {
      setIsRegistering(false);
    }
  };
  if(!role || (role==="client" && !installReady))return <main aria-busy="true"><img className="original-icon" src={logoIcon.src} alt="TheYep"/></main>;
  const vipLogin = (
            <button type="button" className="btn-role vip-login" disabled={isRegistering} onClick={event=>{
              setResumePickup(event.currentTarget.dataset.pickup==='true');
              const form=event.currentTarget.form;
              setLoginPhone(form?new FormData(form).get('vipPhone')||'':'');
              setRegPwd('');setConfirmPwd('');setRegError('');
              setHasValidQr(false);setShowVipForm(false);setReturning(true);
            }}>{t.haveVip} {copy[lang][7]}</button>
  );
  const shouldShowVipRegistration =
    role === 'client' &&
    !client &&
    hasValidQr &&
    showVipForm;

  if(locked)return <main className="card-box stack" data-session-ended="">
    <p role="alert">{accessText(lang,'ended')}</p>
    <button className="btn-qr" onClick={()=>window.location.replace(
      '/?r='+encodeURIComponent(restId)+(role==='merchant'?'&staff=1':'')
    )}>{copy[lang][7]}</button>
  </main>;

  return (
    <div className={role==="merchant"?"app-shell business":"app-shell"} style={{"--brand":darkBrand(role==='partner'?null:restaurant.color)}}>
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
            {role!=='partner' && restaurant.logo ? <img alt={restName} src={restaurant.logo} className="tenant-logo"/> : <img className="original-icon" src={logoIcon.src} alt=""/>}
            <strong>{role === 'partner' ? 'TheYep PRO' : restName || 'TheYep'}</strong>
            {role === 'client' && tableNumber && (
              <span style={{ fontSize: 11, background: '#f59e0b', color: '#000', padding: '2px 6px', borderRadius: 6, fontWeight: 'bold' }}>
                {copy[lang][0]} #{tableNumber}
              </span>
            )}
          </div>

          {(role === 'merchant' || client) && (
            <button
              onClick={async () => {
                const subscription=await activePush();
                if((await action('logout',subscription?{endpoint:subscription.endpoint}:{})).error) return alert(copy[lang][8]);
                if(subscription)try{await subscription.unsubscribe()}catch{}
                for(const key of ['is_merchant','device_role','qr','rest_id','rest_name','table','table_rest','my_restaurants']) safeStorage.remove('garfo_'+key);
                window.location.replace(role==='merchant'?'/?business=1':'/');
              }}
              className="btn-role"
              style={{ padding: '4px 8px', fontSize: 11 }}
            >
              <User size={12} /> {copy[lang][11]}
            </button>
          )}
        </div>

        <div className="top-actions">
          <select aria-label={labelsFor(lang).language} value={lang} onChange={(e) => changeLang(e.target.value)}>
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      {role==='client' && <InstallBanner key={installId||'base'} lang={lang} name={installName} />}
      <main>
        {((role==='merchant' && access==='owner') || (role==='client' && client?.restaurant_id===restId)) &&
          <NotificationInbox key={'inbox-'+role+restId+(client?.qr_code||'')} role={role} rest={restId} qr={client?.qr_code} lang={lang} onNavigate={next=>{setTab(next);window.scrollTo(0,0)}}>
            <PushSettings role={role} rest={restId} qr={client?.qr_code} lang={lang} embedded/>
          </NotificationInbox>}
        {role === 'partner' && (
          <PartnerPortal loginFirst={businessLaunch} key={staffTarget} target={staffTarget}
            lang={lang}
            onLoginSuccess={(id, name) => {
              guestPreview.current=false;
              safeStorage.set('garfo_lang',lang);
              safeStorage.set('garfo_device_role', 'restaurant');
              for (const key of ['qr','table','table_rest']) safeStorage.remove('garfo_'+key);
              setTableNumber('');
              setClient(null);
              setStaffTarget('');
              setOrders([]);
              safeStorage.set('garfo_is_merchant', '1');
              safeStorage.set('garfo_rest_id', String(id));
              if (name) safeStorage.set('garfo_rest_name', name);
              setRestId(id);
              setRestName(name || '');
              window.history.replaceState(window.history.state,'','/?business=1');
              setRole('merchant');
              setTab('home');
              loadAll(null, id);
            }}
          />
        )}

        {shouldShowVipRegistration && (
          <form onSubmit={registerClient} className="card-box stack vip-registration">
            {hasValidQr && (
              <button
                type="button"
                onClick={() => setShowVipForm(false)}
                style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, fontSize: 13 }}
              >
                <ArrowLeft size={16} /> {t?.backToMenu || 'Torna al Menu'}
              </button>
            )}
            <div className="welcome-vip"><small>{t.vip}</small><h1>{t.welcomeAt} {restName}</h1></div>

            {vipLogin}
            <input
              autoComplete="name" value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder={t.fullName || 'Nome'}
              required
            />

            <VipPhone id="register-phone" lang={lang} onEdit={()=>setRegError('')}/>
            <input
              type="email"
              autoComplete="email" value={regEmail}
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
                autoComplete="new-password" minLength={8} value={regPwd}
                onChange={(e) => setRegPwd(e.target.value)}
                placeholder={t?.pwdPlaceholder || 'Password'}
                required
              />
              <button type="button" aria-label={labelsFor(lang).toggle} onClick={() => setShowRegPwd(!showRegPwd)}>
                {showRegPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="pwd-row">
              <input type={showConfirm?'text':'password'} value={confirmPwd} autoComplete="new-password"
                onChange={e=>{setConfirmPwd(e.target.value);setRegError('')}} required minLength={8} placeholder={t.passwordConfirm}/>
              <button type="button" aria-label={showConfirm?t.hidePassword:t.showPassword} onClick={()=>setShowConfirm(!showConfirm)}>
                {showConfirm?<EyeOff size={16}/>:<Eye size={16}/>}
              </button>
            </div>
            <label htmlFor="vip-bday">{t.dob}</label>
            <input id="vip-bday" autoComplete="bday"
              type="date" 
              value={regBday}
              onChange={(e) => setRegBday(e.target.value)}
            />

            <strong>{t.preferencePrompt}</strong>
            <div className="seg-row">
              {['Almoco', 'Aperitivo', 'Jantar'].map((seg) => (
                <button
                  key={seg} aria-pressed={regSegments.includes(seg)}
                  type="button"
                  onClick={() => toggleSeg(seg)}
                  className={regSegments.includes(seg) ? 'active' : ''}
                >
                  {{Almoco:t.segLunch,Aperitivo:t.segAperitivo,Jantar:t.segDinner}[seg]}
                </button>
              ))}
            </div>

            {regError && (
              <p role="alert" style={{ color: '#af3025', fontSize: 13, fontWeight: 'bold', margin: 0 }}>
                {typeof regError==='string'?regError:signupError(lang,regError.status)}
              </p>
            )}

            {regError?.status===400 && vipLogin}
            <LegalLinks lang={lang}/>
            <button type="submit" className="btn-qr" disabled={isRegistering}>
              {isRegistering ? (t?.loading || 'Attivazione...') : (t?.activateVip || 'Attiva VIP')}
            </button>

          </form>
        )}

        {role === 'client' && !client && !hasValidQr && (!tableNumber || returning) && (
          <ClientNoQrGate initialPhone={loginPhone} rest={restId} onBack={restId ? ()=>{
            setReturning(false);
            setHasValidQr(true);
          } : null} backLabel={t.backToMenu}
            lang={lang}
            onLoginClient={(cl) => {
              if (!cl) return;
              safeStorage.remove('garfo_qr');
              if (cl.restaurant_id) safeStorage.set('garfo_rest_id', String(cl.restaurant_id));
              safeStorage.remove('garfo_is_merchant');
              safeStorage.remove('garfo_device_role');
              setClient(cl);
              setTab(resumePickup?'takeaway':'card');
              loadAll(cl.qr_code, cl.restaurant_id);
            }}
            onGoPartner={() => setRole('partner')}
          />
        )}

        {role === 'client' && !client && hasValidQr && restId && !returning && !showVipForm && (
          <>
            <div
              style={{
                background: 'linear-gradient(135deg, #355245 0%, #1C2420 100%)',
                color: '#fff',
                flexWrap:'wrap',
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
              {vipLogin}
            </div>

            <BookingButton lang={lang} onClick={()=>{alert(bookingText(lang)[29]);setHasValidQr(true);setShowVipForm(true);window.scrollTo(0,0)}}/>
            <SubTabs number={restaurant.public_whatsapp} login={vipLogin}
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

        {role==='client' && client?.restaurant_id===restId && ['home','menu'].includes(tab) &&
          <BookingButton lang={lang} onClick={()=>{setTab('reservations');window.scrollTo(0,0)}}/>}
        {role==='client' && client?.restaurant_id===restId && tab==='reservations' &&
          <Reservations key={'booking-client-'+restId} rest={restId} lang={lang} onBack={()=>setTab('home')}/>}
        {role==='merchant' && access==='owner' && tab==='reservations' &&
          <Reservations key={'booking-merchant-'+restId} rest={restId} lang={lang} merchant onBack={()=>setTab('home')}/>}
        {role === 'client' && client && tab === 'home' && (
          <ClientHome premium={restaurant.premium!==false} tableNumber={tableNumber} number={restaurant.public_whatsapp} logo={restaurant.logo}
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
          <div className="card-box stack vip-pass">
            <button className="btn-role" type="button" onClick={() => setTab('home')}>
              <ArrowLeft size={18} /> {restName}
            </button>
            <h2>{t?.cardTitle || 'La tua Card'}</h2>
            {client?.qr_code ? (
              <QRCodeSVG value={String(client.qr_code)} includeMargin size={210} fgColor="#1C2420" />
            ) : null}
            <strong>{client.full_name}</strong>
            <p>
              {t?.bal || 'Saldo'}: {client?.points ?? 0} {t?.pts || 'pt'} | {t?.segLunch || 'Pranzo'}: {client?.lunch_stamps ?? 0}/5
            </p>
            <VipContact number={restaurant.public_whatsapp} lang={lang}/>
          </div>
        )}

        {role === 'client' && client && ['offers', 'bonus', 'menu', 'takeaway', 'orders', 'instawin'].includes(tab) && (
          <SubTabs number={restaurant.public_whatsapp}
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

        {role === 'merchant' && tab !== 'chat' && tab !== 'reservations' && (
          <MerchantPanel items={items} tab={tab} key={restId} restaurant={restaurant} onBrand={setRestaurant}
            restId={restId}
            restName={restName}
            onSwitchRestaurant={id=>askPin(id)}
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
        {['home','card'].includes(tab) && role==='client' && client &&
          <>
            <Marketing key={client.id} client={client} setClient={setClient} lang={lang}/>
            <VipPrivacy key={'data-'+client.id} client={client} venue={restName} lang={lang}
              onDeleted={message=>{
                for(const key of ['qr','table','table_rest','rest_id','rest_name'])safeStorage.remove('garfo_'+key);
                setClient(null);setOrders([]);
                alert(message);
                window.location.replace('/r/'+encodeURIComponent(client.restaurant_id));
              }}/>
          </>}
        {tab==='home' && ((role==='merchant' && restaurant.id===restId && restaurant.access==='owner') || (role==='client' && client)) &&
          <Recovery key={role+restId} lang={lang} role={role} issue/>}
      </main>
      {role==='merchant' && tab==='home' && <div className="business-install"><InstallBanner name={installName} lang={lang}/></div>}
      {role==='merchant' && <BusinessNav owner={restaurant.id===restId && restaurant.access==='owner'} lang={lang} tab={tab} setTab={setTab}/>}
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



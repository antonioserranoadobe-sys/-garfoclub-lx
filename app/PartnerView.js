'use client';
import {accessText} from './sessionGuard.mjs';
import {supabase} from './db';
import {teamText} from './TeamAccess';
import Recovery from './Recovery';
import {labelsFor} from './labels.mjs';
import React, { useState } from 'react';
import { Store, Smartphone, LogIn, QrCode, Eye, EyeOff } from 'lucide-react';
import { SetupRestaurant } from './SetupRest';

const PT_TEXT = {
  en: {
    heroTitle: 'TheYep PRO — For Restaurants',
    heroSub: 'Digital VIP Card, QR Code for tables, daily menus and automatic loyalty.',
    heroTip: 'Save to Home Screen to manage with 1 tap.', tabNew: 'New Restaurant',
    tabLogin: 'I have an account', loginTitle: 'Restaurant Login',
    loginPlaceholder: 'WhatsApp or Restaurant Name', entering: 'Entering...',
    enterBtn: 'Enter Dashboard', errNotFound: 'Restaurant not found or wrong password.',
    gateTitle: 'Exclusive VIP Card',
    gateSub: 'To activate your free VIP Card, scan the QR Code inside a partner restaurant.',
    gateHaveCard: 'Already have a VIP Card? Sign in:', gateBtn: 'Access My Card',
    gateErr: 'Wrong WhatsApp number or password!', gateOwner: 'Restaurant owner? Access here'
  },
  pt: {
    heroTitle: 'TheYep PRO — Para Restaurantes',
    heroSub: 'Cartão VIP digital, QR Code para mesas, menus diários e fidelização automática.',
    heroTip: 'Guarda no ecrã inicial para gerir tudo com 1 toque.', tabNew: 'Novo Restaurante',
    tabLogin: 'Já tenho conta', loginTitle: 'Entrar no Painel',
    loginPlaceholder: 'WhatsApp ou Nome do Restaurante', entering: 'A entrar...',
    enterBtn: 'Entrar no Painel', errNotFound: 'Restaurante não encontrado ou password incorreta.',
    gateTitle: 'Cartão VIP Exclusivo',
    gateSub: 'Para ativar o teu Cartão VIP gratuito, lê com a câmara o QR Code num restaurante parceiro.',
    gateHaveCard: 'Já tens Cartão VIP? Entra com os teus dados:', gateBtn: 'Aceder ao Meu Cartão',
    gateErr: 'Número WhatsApp ou password incorretos!', gateOwner: 'És proprietário de um restaurante? Acede aqui'
  },
  it: {
    heroTitle: 'TheYep PRO — Per Ristoranti',
    heroSub: 'Carta VIP digitale, QR Code per tavoli, menu del giorno e fidelizzazione automatica.',
    heroTip: 'Salva sulla schermata Home per gestire tutto con 1 tocco.', tabNew: 'Nuovo Ristorante',
    tabLogin: 'Ho già un account', loginTitle: 'Accedi al Pannello',
    loginPlaceholder: 'WhatsApp o Nome Ristorante', entering: 'Accesso...',
    enterBtn: 'Entra nel Pannello', errNotFound: 'Ristorante non trovato o password errata.',
    gateTitle: 'La tua Carta VIP',
    gateSub: 'Per attivare la tua Carta VIP gratuita, scansiona il QR Code in un ristorante partner.',
    gateHaveCard: 'Hai già una Carta VIP?', gateBtn: 'Accedi alla carta',
    gateErr: 'Numero WhatsApp o password errati!', gateOwner: 'Sei il titolare di un ristorante? Accedi qui'
  },
  es: {
    heroTitle: 'TheYep PRO — Para Restaurantes',
    heroSub: 'Tarjeta VIP digital, QR Code para mesas, menús diarios y fidelización automática.',
    heroTip: 'Guarda en la pantalla de inicio para gestionar con 1 toque.', tabNew: 'Nuevo Restaurante',
    tabLogin: 'Ya tengo cuenta', loginTitle: 'Entrar al Panel',
    loginPlaceholder: 'WhatsApp o Nombre del Restaurante', entering: 'Entrando...',
    enterBtn: 'Entrar al Panel', errNotFound: 'Restaurante no encontrado o contraseña incorrecta.',
    gateTitle: 'Tarjeta VIP Exclusiva',
    gateSub: 'Para activar tu Tarjeta VIP gratis, escanea el código QR en un restaurante asociado.',
    gateHaveCard: '¿Ya tienes Tarjeta VIP? Inicia sesión:', gateBtn: 'Acceder a Mi Tarjeta',
    gateErr: '¡Número WhatsApp o contraseña incorrectos!', gateOwner: '¿Eres dueño de un restaurante? Accede aquí'
  },
  fr: {
    heroTitle: 'TheYep PRO — Pour Restaurants',
    heroSub: 'Carte VIP digitale, QR Code pour tables, menus du jour et fidélisation automatique.',
    heroTip: "Enregistrez sur l'écran d'accueil pour gérer en 1 clic.", tabNew: 'Nouveau Restaurant',
    tabLogin: "J'ai déjà un compte", loginTitle: 'Connexion Restaurant',
    loginPlaceholder: 'WhatsApp ou Nom du Restaurant', entering: 'Connexion...',
    enterBtn: 'Accéder au Tableau de Bord', errNotFound: 'Restaurant introuvable ou mot de passe incorrect.',
    gateTitle: 'Carte VIP Exclusive',
    gateSub: 'Pour activer votre Carte VIP gratuite, scannez le QR Code dans un restaurant partenaire.',
    gateHaveCard: 'Déjà une Carte VIP ? Connectez-vous :', gateBtn: 'Accéder à Ma Carte',
    gateErr: 'Numéro WhatsApp ou mot de passe incorrect !', gateOwner: "Propriétaire d'un restaurant ? Accédez ici"
  },
  de: {
    heroTitle: 'TheYep PRO — Für Restaurants',
    heroSub: 'Digitale VIP-Karte, Tisch-QR-Code, Tagesmenüs und automatische Kundenbindung.',
    heroTip: 'Zum Startbildschirm hinzufügen für 1-Klick-Verwaltung.', tabNew: 'Neues Restaurant',
    tabLogin: 'Ich habe ein Konto', loginTitle: 'Restaurant-Login',
    loginPlaceholder: 'WhatsApp oder Restaurantname', entering: 'Anmeldung...',
    enterBtn: 'Zum Dashboard', errNotFound: 'Restaurant nicht gefunden oder falsches Passwort.',
    gateTitle: 'Exklusive VIP-Karte',
    gateSub: 'Scanne den QR-Code in einem Partnerrestaurant, um deine kostenlose VIP-Karte zu aktivieren.',
    gateHaveCard: 'Schon eine VIP-Karte? Anmelden:', gateBtn: 'Meine Karte öffnen',
    gateErr: 'WhatsApp-Nummer oder Passwort falsch!', gateOwner: 'Restaurantbesitzer? Hier anmelden'
  },
  pl: {
    heroTitle: 'TheYep PRO — Dla Restauracji',
    heroSub: 'Cyfrowa Karta VIP, kod QR na stoliki, menu dnia i automatyczna lojalność.',
    heroTip: 'Dodaj do ekranu głównego, aby zarządzać jednym dotknięciem.', tabNew: 'Nowa Restauracja',
    tabLogin: 'Mam już konto', loginTitle: 'Logowanie Restauracji',
    loginPlaceholder: 'WhatsApp lub Nazwa Restauracji', entering: 'Logowanie...',
    enterBtn: 'Wejdź do Panelu', errNotFound: 'Nie znaleziono restauracji lub błędne hasło.',
    gateTitle: 'Ekskluzywna Karta VIP',
    gateSub: 'Aby aktywować darmową Kartę VIP, zeskanuj kod QR w restauracji partnerskiej.',
    gateHaveCard: 'Masz już Kartę VIP? Zaloguj się:', gateBtn: 'Otwórz Moją Kartę',
    gateErr: 'Nieprawidłowy numer WhatsApp lub hasło!', gateOwner: 'Właściciel restauracji? Zaloguj się tutaj'
  }
};
export function PartnerPortal({ loginFirst=false, target='', lang = 'en', onLoginSuccess }) {
  const [tab, setTab] = useState(target||loginFirst?'login':'register');
  const [contact, setContact] = useState('');
  const [venueName,setVenueName]=useState('');
  React.useEffect(()=>{
    if(!target)return;
    let active=true;
    // Use only the venue returned for this ID, never the legacy URL name.
    supabase.from('restaurants').select('name').eq('id',target).maybeSingle().then(({data})=>{
      if(active && data?.id===target)setVenueName(data.name);
    });
    return ()=>{active=false};
  },[target]);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const t = PT_TEXT[lang] || PT_TEXT.en;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'partner_login', remember:new FormData(e.currentTarget).has('remember'), contact:target || contact, pin, target }),
      });
      if(!res.ok){setPin('');setLoading(false);return alert(accessText(lang,res.status,t.errNotFound))}
      const { data: found, error } = await res.json();
      setLoading(false);
      if (error) {setPin('');return alert(t.errNotFound);}
      if (!found) return alert(t.errNotFound);
      localStorage.setItem('garfo_rest_id', found.id);
      localStorage.setItem('garfo_rest_name', found.name);
      onLoginSuccess(found.id, found.name);
    } catch (err) {
      setLoading(false);
      alert(accessText(lang,503));
    }
  };

  return (
    <div className="stack">
      {tab==='register' && <div className="card-box" style={{ background: '#1C2420', color: '#fff' }}>
        <strong style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Store size={20} color="#E3CBB3" /> {t.heroTitle}
        </strong>
        <p style={{ fontSize: 12, color: '#D0D7D4', marginTop: 6 }}>{t.heroSub}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: '#E3CBB3' }}>
          <Smartphone size={14} /> {t.heroTip}
        </div>
      </div>}
      {!target && <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => setTab('register')}
          style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: tab === 'register' ? '#355245' : '#E6ECE8', color: tab === 'register' ? '#fff' : '#1C2420' }}
        >
          {t.tabNew}
        </button>
        <button
          type="button"
          onClick={() => setTab('login')}
          style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: tab === 'login' ? '#355245' : '#E6ECE8', color: tab === 'login' ? '#fff' : '#1C2420' }}
        >
          {t.tabLogin}
        </button>
      </div>}
      {tab === 'register' ? (
        <SetupRestaurant lang={lang} onComplete={onLoginSuccess} />
      ) : (
        <form onSubmit={handleLogin} className="card-box stack">
          {target && <input type="hidden" name="username" autoComplete="username" value={target}/>}
          <h2 style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}>
            <LogIn size={18} color="#C06C52" /> {t.loginTitle}
          </h2>
          {target ? (
            <div aria-live="polite" style={{display:'flex',alignItems:'center',gap:10,color:'#355245'}}>
              <Store size={22} aria-hidden="true" style={{flexShrink:0}}/>
              <strong style={{fontSize:22,overflowWrap:'anywhere'}}>{venueName || 'TheYep'}</strong>
            </div>
          ) : <input
            type="text"
            placeholder={t.loginPlaceholder}
            name="username" autoComplete="username" value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
          />}
          <div style={{ position: 'relative' }}>
            <input
              type={showPin ? 'text' : 'password'}
              placeholder={target ? teamText(lang)[0]+' / '+labelsFor(lang).password : labelsFor(lang).password}
              name="loginPassword" autoComplete="current-password" value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={{ paddingRight: 38, marginTop: 0 }}
              required
            />
            <button
              type="button"
              aria-label={labelsFor(lang).toggle} onClick={() => setShowPin(!showPin)}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'transparent', color: '#4A5550' }}
            >
              {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {target && pin.startsWith("TY-") ? <small>{teamText(lang)[0]} · 8 h</small> : <Stay lang={lang}/>} 
          <button
            type="submit"
            disabled={loading}
            className="btn-qr"
            style={{ width: '100%', padding: 14, justifyContent: 'center' }}
          >
            {loading ? t.entering : t.enterBtn}
          </button>
        </form>
      )}
      {tab==='login' && <Recovery lang={lang} role="merchant" target={target}/>}
    </div>
  );
}

import VipPhone from './VipPhone';
export function ClientNoQrGate({ initialPhone, rest, onBack, backLabel, lang = 'en', onLoginClient, onGoPartner }) {

  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const t = PT_TEXT[lang] || PT_TEXT.en;

  const [checking,setChecking]=useState(false);
  const handleCheck = async (e) => {
    e.preventDefault();
    if(checking)return;
    setChecking(true);
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'client_login', remember:new FormData(e.currentTarget).has('remember'), rest, phone:new FormData(e.currentTarget).get('vipPhone'), password }),
      });
      if(!res.ok){setPassword('');return alert(accessText(lang,res.status,t.gateErr))}
      const { data: found } = await res.json();
      if (!found) return alert(t.gateErr);
      onLoginClient(found);
    } catch {
      alert(accessText(lang,503));
    } finally {setChecking(false)}
  };

  return (
    <div className="stack access">
      {onBack ? <button className="btn-role" onClick={onBack}>← {backLabel}</button> : <section className="access-hero">
        <QrCode size={32} aria-hidden="true"/>
        <h1>{t.gateTitle}</h1>
        <p>{t.gateSub}</p>
      </section>}
      <form onSubmit={handleCheck} className="card-box stack">
        <strong>{t.gateHaveCard}</strong>
        <label htmlFor="mobile">{labelsFor(lang).phone} · WhatsApp</label>
        <VipPhone initialPhone={initialPhone} id="mobile" lang={lang}/>
        <div style={{ position: 'relative' }}>
          <input
            type={showPwd ? 'text' : 'password'}
            placeholder={labelsFor(lang).password}
            name="loginPassword" autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: 38, marginTop: 0 }}
            required
          />
          <button
            type="button"
            aria-label={labelsFor(lang).toggle} onClick={() => setShowPwd(!showPwd)}
            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'transparent', color: '#4A5550' }}
          >
            {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <Stay lang={lang}/>
        <button type="submit" disabled={checking} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}>
          {t.gateBtn}
        </button>
      </form>
      <Recovery lang={lang} role="client" target={rest}/>
      {!onBack && <button
        type="button"
        onClick={onGoPartner}
        style={{ fontSize: 12, color: '#4A5550', textDecoration: 'underline', background: 'transparent', textAlign: 'center' }}
      >
        {t.gateOwner}
      </button>}
    </div>
  );
}

import {words as catalogueText} from './Catalogue';
function Stay({lang}){return <label className="alcohol-check"><input name="remember" type="checkbox"/>{catalogueText(lang)[17]}</label>}

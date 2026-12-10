'use client';

import React, { useState, useEffect } from 'react';
import {
  QrCode,
  LogOut,
  ShieldCheck,
  UserPlus,
  LogIn,
  Globe,
  Store,
  Lock,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from './db';
import { ClientHome, SubTabs } from './ClientTabs';
import { ChatBox } from './MerchantExtra';

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'pt', label: 'PT' },
  { code: 'it', label: 'IT' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'de', label: 'DE' },
  { code: 'pl', label: 'PL' },
];

const TRANSLATIONS = {
  en: {
    welcome: 'VIP Loyalty Club',
    sub: 'Earn points, unlock rewards & order faster',
    login: 'Client Login',
    register: 'Register VIP Card',
    cashierAccess: 'Cashier / Staff Login',
    name: 'Full Name',
    email: 'Email Address',
    password: 'Password',
    pwdRule: 'Min. 10 chars with uppercase, lowercase, number & symbol.',
    pwdInvalid: 'Password must be at least 10 characters with A-Z, a-z, 0-9 and a symbol.',
    enter: 'Sign In',
    createCard: 'Create VIP Card',
    logout: 'Exit',
    pts: 'PTS',
    showQr: 'Show QR',
    offers: 'Offers',
    myCard: 'My Card',
    bonus: 'Rewards',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    myOrders: 'My Orders',
    back: 'Back',
    pending: 'Pending',
    activeCash: 'Active at Cashier',
    scanInstruction: 'Show this QR code at the cashier to earn or redeem points.',
    staffPin: 'Staff Password / PIN',
    staffLoginBtn: 'Open Cashier Panel',
    wrongCreds: 'Invalid credentials.',
    emailExists: 'Email already registered.',
  },
  pt: {
    welcome: 'Clube VIP Fidelidade',
    sub: 'Acumule pontos, desbloqueie prémios e peça mais rápido',
    login: 'Entrar Cliente',
    register: 'Registar Cartão VIP',
    cashierAccess: 'Acesso Caixa / Equipa',
    name: 'Nome Completo',
    email: 'Email',
    password: 'Palavra-passe',
    pwdRule: 'Mín. 10 caracteres com maiúscula, minúscula, número e símbolo.',
    pwdInvalid: 'A palavra-passe deve ter pelo menos 10 caracteres com A-Z, a-z, 0-9 e um símbolo.',
    enter: 'Entrar',
    createCard: 'Criar Cartão VIP',
    logout: 'Sair',
    pts: 'PTS',
    showQr: 'Mostrar QR',
    offers: 'Ofertas',
    myCard: 'Cartão',
    bonus: 'Prémios',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    myOrders: 'Os Meus Pedidos',
    back: 'Voltar',
    pending: 'Pendente',
    activeCash: 'Ativo no Caixa',
    scanInstruction: 'Mostre este código QR no caixa para acumular ou usar pontos.',
    staffPin: 'Senha da Caixa',
    staffLoginBtn: 'Abrir Painel Caixa',
    wrongCreds: 'Credenciais inválidas.',
    emailExists: 'Email já registado.',
  },
  it: {
    welcome: 'Club VIP Fedeltà',
    sub: 'Accumula punti, sblocca premi e ordina velocemente',
    login: 'Accesso Cliente',
    register: 'Registra Tessera VIP',
    cashierAccess: 'Accesso Cassa / Staff',
    name: 'Nome e Cognome',
    email: 'Email',
    password: 'Password',
    pwdRule: 'Min. 10 caratteri con maiuscola, minuscola, numero e simbolo.',
    pwdInvalid: 'La password deve avere almeno 10 caratteri con A-Z, a-z, 0-9 e un simbolo.',
    enter: 'Accedi',
    createCard: 'Crea Tessera VIP',
    logout: 'Esci',
    pts: 'PT',
    showQr: 'Mostra QR',
    offers: 'Offerte',
    myCard: 'Tessera',
    bonus: 'Premi',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    myOrders: 'I Miei Ordini',
    back: 'Indietro',
    pending: 'In Attesa',
    activeCash: 'Attivo in Cassa',
    scanInstruction: 'Mostra questo QR code in cassa per accumulare o riscattare punti.',
    staffPin: 'Password Cassa',
    staffLoginBtn: 'Apri Pannello Cassa',
    wrongCreds: 'Credenziali non valide.',
    emailExists: 'Email già registrata.',
  },
  es: {
    welcome: 'Club VIP Fidelidad',
    sub: 'Acumula puntos, desbloquea premios y pide más rápido',
    login: 'Acceso Cliente',
    register: 'Registrar Tarjeta VIP',
    cashierAccess: 'Acceso Caja / Staff',
    name: 'Nombre Completo',
    email: 'Correo Electrónico',
    password: 'Contraseña',
    pwdRule: 'Mín. 10 caracteres con mayúscula, minúscula, número y símbolo.',
    pwdInvalid: 'La contraseña debe tener al menos 10 caracteres con A-Z, a-z, 0-9 y un símbolo.',
    enter: 'Entrar',
    createCard: 'Crear Tarjeta VIP',
    logout: 'Salir',
    pts: 'PTS',
    showQr: 'Mostrar QR',
    offers: 'Ofertas',
    myCard: 'Tarjeta',
    bonus: 'Premios',
    menu: 'Menú',
    instaWin: 'InstaWin',
    chat: 'Chat',
    myOrders: 'Mis Pedidos',
    back: 'Volver',
    pending: 'Pendiente',
    activeCash: 'Activo en Caja',
    scanInstruction: 'Muestra este código QR en caja para sumar o canjear puntos.',
    staffPin: 'Contraseña de Caja',
    staffLoginBtn: 'Abrir Panel Caja',
    wrongCreds: 'Credenciales inválidas.',
    emailExists: 'Correo ya registrado.',
  },
  fr: {
    welcome: 'Club VIP Fidélité',
    sub: 'Cumulez des points, débloquez des cadeaux et commandez vite',
    login: 'Connexion Client',
    register: 'Créer Carte VIP',
    cashierAccess: 'Accès Caisse / Staff',
    name: 'Nom Complet',
    email: 'Adresse Email',
    password: 'Mot de passe',
    pwdRule: 'Min. 10 caractères avec majuscule, minuscule, chiffre et symbole.',
    pwdInvalid: 'Le mot de passe doit contenir au moins 10 caractères avec A-Z, a-z, 0-9 et un symbole.',
    enter: 'Se connecter',
    createCard: 'Créer Carte VIP',
    logout: 'Quitter',
    pts: 'PTS',
    showQr: 'Afficher QR',
    offers: 'Offres',
    myCard: 'Carte',
    bonus: 'Cadeaux',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    myOrders: 'Mes Commandes',
    back: 'Retour',
    pending: 'En attente',
    activeCash: 'Actif en Caisse',
    scanInstruction: 'Présentez ce QR code en caisse pour gagner ou utiliser vos points.',
    staffPin: 'Mot de passe Caisse',
    staffLoginBtn: 'Ouvrir Espace Caisse',
    wrongCreds: 'Identifiants invalides.',
    emailExists: 'Email déjà enregistré.',
  },
  de: {
    welcome: 'VIP Treue-Club',
    sub: 'Punkte sammeln, Prämien sichern & schneller bestellen',
    login: 'Kunden-Login',
    register: 'VIP-Karte registrieren',
    cashierAccess: 'Kasse / Personal Login',
    name: 'Vollständiger Name',
    email: 'E-Mail-Adresse',
    password: 'Passwort',
    pwdRule: 'Min. 10 Zeichen mit Groß-, Kleinbuchstaben, Zahl & Symbol.',
    pwdInvalid: 'Das Passwort muss mindestens 10 Zeichen lang sein (A-Z, a-z, 0-9 und Symbol).',
    enter: 'Anmelden',
    createCard: 'VIP-Karte erstellen',
    logout: 'Abmelden',
    pts: 'PKT',
    showQr: 'QR zeigen',
    offers: 'Angebote',
    myCard: 'Karte',
    bonus: 'Prämien',
    menu: 'Menü',
    instaWin: 'InstaWin',
    chat: 'Chat',
    myOrders: 'Meine Bestellungen',
    back: 'Zurück',
    pending: 'Ausstehend',
    activeCash: 'An der Kasse aktiv',
    scanInstruction: 'Zeige diesen QR-Code an der Kasse vor, um Punkte zu sammeln oder einzulösen.',
    staffPin: 'Kassen-Passwort',
    staffLoginBtn: 'Kassenbereich öffnen',
    wrongCreds: 'Ungültige Zugangsdaten.',
    emailExists: 'E-Mail bereits registriert.',
  },
  pl: {
    welcome: 'Klub Lojalnościowy VIP',
    sub: 'Zbieraj punkty, odbieraj nagrody i zamawiaj szybciej',
    login: 'Logowanie Klienta',
    register: 'Zarejestruj Kartę VIP',
    cashierAccess: 'Logowanie Kasa / Personel',
    name: 'Imię i Nazwisko',
    email: 'Adres Email',
    password: 'Hasło',
    pwdRule: 'Min. 10 znaków: wielka i mała litera, cyfra oraz symbol.',
    pwdInvalid: 'Hasło musi mieć min. 10 znaków, w tym A-Z, a-z, 0-9 i symbol.',
    enter: 'Zaloguj się',
    createCard: 'Utwórz Kartę VIP',
    logout: 'Wyjdź',
    pts: 'PKT',
    showQr: 'Pokaż QR',
    offers: 'Oferty',
    myCard: 'Karta',
    bonus: 'Nagrody',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Czat',
    myOrders: 'Moje Zamówienia',
    back: 'Wróć',
    pending: 'Oczekujące',
    activeCash: 'Aktywne przy kasie',
    scanInstruction: 'Pokaż ten kod QR przy kasie, aby zbierać lub wymieniać punkty.',
    staffPin: 'Hasło Kasy',
    staffLoginBtn: 'Otwórz Panel Kasy',
    wrongCreds: 'Nieprawidłowe dane logowania.',
    emailExists: 'Email jest już zarejestrowany.',
  },
};
function isStrongPassword(pwd) {
  if (!pwd || pwd.length < 10) return false;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasDigit = /[0-9]/.test(pwd);
  const hasSymbol = /[^A-Za-z0-9]/.test(pwd);
  return hasUpper && hasLower && hasDigit && hasSymbol;
}

export default function HomePage() {
  const [lang, setLang] = useState('en');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [restId, setRestId] = useState(null);
  const [restName, setRestName] = useState('');
  const [client, setClient] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState('home');

  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [staffPass, setStaffPass] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('vip_lang');
    if (savedLang && TRANSLATIONS[savedLang]) {
      setLang(savedLang);
    }

    const params = new URLSearchParams(window.location.search);
    const rParam = params.get('r') || localStorage.getItem('vip_rest_id');

    const initRestaurant = async () => {
      if (rParam) {
        const { data } = await supabase
          .from('restaurants')
          .select('*')
          .eq('id', rParam)
          .single();
        if (data) {
          setRestId(data.id);
          setRestName(data.name || '');
          localStorage.setItem('vip_rest_id', data.id);
          return;
        }
      }
      const { data: firstRest } = await supabase
        .from('restaurants')
        .select('*')
        .limit(1)
        .single();
      if (firstRest) {
        setRestId(firstRest.id);
        setRestName(firstRest.name || '');
        localStorage.setItem('vip_rest_id', firstRest.id);
      }
    };

    initRestaurant();
  }, []);

  const changeLang = (code) => {
    setLang(code);
    localStorage.setItem('vip_lang', code);
  };

  const loadAll = async (activeClient = client, activeRestId = restId) => {
    if (!activeRestId) return;
    const { data: menuData } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', activeRestId)
      .order('id', { ascending: false });
    if (menuData) setItems(menuData);

    if (activeClient) {
      const { data: freshClient } = await supabase
        .from('clients')
        .select('*')
        .eq('id', activeClient.id)
        .single();
      if (freshClient) setClient(freshClient);

      const { data: ordData } = await supabase
        .from('orders')
        .select('*')
        .eq('restaurant_id', activeRestId)
        .eq('client_qr', activeClient.qr_code)
        .order('created_at', { ascending: false });
      if (ordData) setOrders(ordData);
    }
  };

  useEffect(() => {
    if (!restId) return;
    const savedClientId = localStorage.getItem(`vip_client_${restId}`);
    if (savedClientId) {
      supabase
        .from('clients')
        .select('*')
        .eq('id', savedClientId)
        .single()
        .then(({ data }) => {
          if (data) {
            setClient(data);
            loadAll(data, restId);
          }
        });
    } else {
      loadAll(null, restId);
    }
  }, [restId]);
  const handleClientLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!restId || !email.trim() || !password) return;
    setLoading(true);

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('restaurant_id', restId)
      .eq('email', email.trim().toLowerCase())
      .eq('password', password)
      .single();

    setLoading(false);
    if (error || !data) {
      setErrorMsg(t.wrongCreds);
      return;
    }

    setClient(data);
    localStorage.setItem(`vip_client_${restId}`, data.id);
    await loadAll(data, restId);
  };

  const handleClientRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!restId || !name.trim() || !email.trim()) return;

    if (!isStrongPassword(password)) {
      setErrorMsg(t.pwdInvalid);
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    const { data: existing } = await supabase
      .from('clients')
      .select('id')
      .eq('restaurant_id', restId)
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existing) {
      setLoading(false);
      setErrorMsg(t.emailExists);
      return;
    }

    const randomQr = 'VIP-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data: created, error } = await supabase
      .from('clients')
      .insert([
        {
          restaurant_id: restId,
          name: name.trim(),
          email: cleanEmail,
          password,
          qr_code: randomQr,
          points: 10,
        },
      ])
      .select()
      .single();

    setLoading(false);
    if (error || !created) {
      setErrorMsg(t.wrongCreds);
      return;
    }

    setClient(created);
    localStorage.setItem(`vip_client_${restId}`, created.id);
    await loadAll(created, restId);
  };

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!restId || !staffPass) return;
    setLoading(true);

    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify_staff',
          restaurant_id: restId,
          password: staffPass,i
        }),
      });
      const result = await res.json();
      setLoading(false);

      if (res.ok && result.ok) {
        sessionStorage.setItem(`staff_auth_${restId}`, 'true');
        window.location.href = `/merchant?r=${restId}`;
      } else {
        setErrorMsg(t.wrongCreds);
      }
    } catch {
      setLoading(false);
      setErrorMsg(t.wrongCreds);
    }
  };

  const handleLogout = () => {
    if (restId) localStorage.removeItem(`vip_client_${restId}`);
    setClient(null);
    setTab('home');
  };
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-md px-4 py-4">
        <header className="mb-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-zinc-950 font-black">
              <Store className="h-5 w-5" />
            </div>
            <span className="truncate text-sm font-extrabold text-white">
              {restName || t.welcome}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-xl bg-zinc-900 border border-zinc-800 px-2 py-1">
              <Globe className="h-3.5 w-3.5 text-amber-400" />
              <select
                value={lang}
                onChange={(e) => changeLang(e.target.value)}
                className="bg-transparent text-xs font-bold text-zinc-200 focus:outline-none"
              >
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code} className="bg-zinc-900">
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {client && (
              <button
                onClick={handleLogout}
                title={t.logout}
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-2 text-zinc-400 hover:text-rose-400 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </header>

        {!client ? (
          <div className="space-y-5">
            <div className="rounded-2xl bg-gradient-to-br from-zinc-900 to-amber-950/40 border border-amber-500/20 p-5 text-center">
              <h1 className="text-xl font-extrabold text-white">{t.welcome}</h1>
              <p className="mt-1 text-xs text-zinc-400">{t.sub}</p>

              <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-zinc-950 p-1 border border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMsg('');
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    authMode === 'login'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {t.login}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMsg('');
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    authMode === 'register'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {t.register}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('staff');
                    setErrorMsg('');
                  }}
                  className={`rounded-lg py-2 text-xs font-bold transition ${
                    authMode === 'staff'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Staff
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs font-semibold text-rose-300">
                {errorMsg}
              </div>
            )}

            {authMode === 'login' && (
              <form
                onSubmit={handleClientLogin}
                className="space-y-3 rounded-2xl bg-zinc-900 border border-zinc-800 p-5"
              >
                <input
                  type="email"
                  required
                  placeholder={t.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="password"
                  required
                  placeholder={t.password}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-extrabold text-zinc-950 hover:bg-amber-400 transition"
                >
                  <LogIn className="h-4 w-4" />
                  {t.enter}
                </button>
              </form>
            )}
            {authMode === 'register' && (
              <form
                onSubmit={handleClientRegister}
                className="space-y-3 rounded-2xl bg-zinc-900 border border-zinc-800 p-5"
              >
                <input
                  type="text"
                  required
                  placeholder={t.name}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="email"
                  required
                  placeholder={t.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="password"
                  required
                  placeholder={t.password}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white"
                />
                <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{t.pwdRule}</span>
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500 transition"
                >
                  <UserPlus className="h-4 w-4" />
                  {t.createCard}
                </button>
              </form>
            )}

            {authMode === 'staff' && (
              <form
                onSubmit={handleStaffLogin}
                className="space-y-3 rounded-2xl bg-zinc-900 border border-zinc-800 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-amber-400">
                  <Lock className="h-4 w-4" />
                  <span>{t.cashierAccess}</span>
                </div>
                <input
                  type="password"
                  required
                  placeholder={t.staffPin}
                  value={staffPass}
                  onChange={(e) => setStaffPass(e.target.value)}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-amber-500 py-3 text-sm font-extrabold text-zinc-950 hover:bg-amber-400 transition"
                >
                  {t.staffLoginBtn}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div>
            {tab === 'home' && (
              <ClientHome
                client={client}
                restName={restName}
                restId={restId}
                items={items}
                setTab={setTab}
                loadAll={() => loadAll(client, restId)}
                t={t}
                lang={lang}
              />
            )}

            {tab === 'card' && (
              <div className="space-y-4">
                <button
                  onClick={() => setTab('home')}
                  className="flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm font-semibold text-zinc-200"
                >
                  <ArrowLeft className="h-4 w-4 text-amber-400" />
                  <span>{t.back}</span>
                </button>
                <div className="rounded-2xl bg-white p-6 text-center text-zinc-950 shadow-xl space-y-4">
                  <h2 className="text-lg font-extrabold">{client.name}</h2>
                  <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-4 border-zinc-900 bg-zinc-50 p-3">
                    <img
                      src={`https://qrserver.com{encodeURIComponent(
                        client.qr_code
                      )}`}
                      alt={client.qr_code}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-base font-black tracking-widest">
                      {client.qr_code}
                    </p>
                    <p className="text-sm font-bold text-amber-600">
                      {client.points} {t.pts}
                    </p>
                  </div>
                  <p className="text-xs text-zinc-600">{t.scanInstruction}</p>
                </div>
              </div>
            )}

            {tab === 'chat' && (
              <ChatBox
                clientQr={client.qr_code}
                restId={restId}
                isMerchant={false}
                onBack={() => setTab('home')}
                lang={lang}
              />
            )}

            {['offers', 'bonus', 'menu', 'orders', 'instawin'].includes(tab) && (
              <SubTabs
                tab={tab}
                setTab={setTab}
                client={client}
                items={items}
                orders={orders}
                loadAll={() => loadAll(client, restId)}
                t={t}
                lang={lang}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}

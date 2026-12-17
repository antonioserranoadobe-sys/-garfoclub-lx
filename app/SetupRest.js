'use client';
import SubscriptionCheckout from './SubscriptionCheckout';
import {trialCopy,trialEnd,planLabels} from './plans.mjs';
import {partnerPlan} from './entry.mjs';
import {LegalLinks} from './LegalLinks';
import {labelsFor} from './labels.mjs';
import React, { useState } from 'react';
import { Store, CheckCircle2, Sparkles, ExternalLink, Eye, EyeOff, Mail } from 'lucide-react';
import { copy } from './links.mjs';
import { supabase } from './db';

const PARTNER_PREFIXES = [
  { code: '351', label: '🇵🇹 +351' },
  { code: '39', label: '🇮🇹 +39' },
  { code: '34', label: '🇪🇸 +34' },
  { code: '33', label: '🇫🇷 +33' },
  { code: '49', label: '🇩🇪 +49' },
  { code: '48', label: '🇵🇱 +48' },
  { code: '44', label: '🇬🇧 +44' },
];

const SETUP_TEXT = {
  en: {
    trialBanner: '{days} days free:', trialSub: 'Create your QR Code, menu and VIP card now!',
    title: 'Create Restaurant Account',
    planBasic: 'TheYep PRO', planWl: 'White Label (Own Logo)',
    namePh: 'Restaurant Name (e.g. Tasca da Alfama)',
    emailPh: 'Owner Email (for confirmation & trial alerts)',
    waPh: 'WhatsApp (e.g. 912345678)',
    pinPh: 'Password (min. 10 chars: A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Repeat Password',
    pinMismatch: 'Passwords do not match!',
    pinErr: 'Password must be at least 10 characters and include 1 uppercase letter, 1 lowercase letter, 1 number and 1 special symbol!',
    loadingBtn: 'Activating...', startBtn: 'Start Free Trial',
    successTitle: 'Account Created Successfully!',
    emailSentNotice: 'We sent a welcome & confirmation email with your {days}-day free trial details to:',
    wlReady: 'Your White Label App is ready. Open your exclusive link and install your custom icon:',
    proReady: 'Your TheYep PRO dashboard is ready:',
    openWl: 'Open White Label App', openProLink: 'Open Restaurant Link', goDash: 'Go to Management Dashboard'
  },
  pt: {
    trialBanner: '{days} dias grátis:', trialSub: 'Cria o teu QR Code, menu e cartão VIP agora!',
    title: 'Criar Conta do Restaurante',
    planBasic: 'TheYep PRO', planWl: 'White Label (Logo Próprio)',
    namePh: 'Nome do Restaurante (ex. Tasca da Alfama)',
    emailPh: 'Email do Proprietário (confirmação e avisos)',
    waPh: 'WhatsApp (ex. 912345678)',
    pinPh: 'Password (mín. 10 car.: A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Repetir Password',
    pinMismatch: 'As passwords não coincidem!',
    pinErr: 'A password deve ter pelo menos 10 caracteres, com 1 maiúscula, 1 minúscula, 1 número e 1 símbolo especial!',
    loadingBtn: 'A ativar...', startBtn: 'Começar Teste Grátis',
    successTitle: 'Conta Criada com Sucesso!',
    emailSentNotice: 'Enviámos um email de confirmação e boas-vindas (teste grátis de {days} dias) para:',
    wlReady: 'A tua App White Label está pronta. Abre o teu link exclusivo e instala o ícone personalizado:',
    proReady: 'O teu painel TheYep PRO está pronto:',
    openWl: 'Abrir App White Label', openProLink: 'Abrir Link do Restaurante', goDash: 'Ir para o Painel de Gestão'
  },
  it: {
    trialBanner: '{days} giorni gratis:', trialSub: 'Crea subito il tuo QR Code, menu e carta VIP!',
    title: 'Crea Account Ristorante',
    planBasic: 'TheYep PRO', planWl: 'White Label (Logo Proprio)',
    namePh: 'Nome Ristorante (es. Trattoria da Mario)',
    emailPh: 'Email Titolare (per conferma e avvisi scadenza)',
    waPh: 'WhatsApp (es. 3331234567)',
    pinPh: 'Password (min. 10 car.: A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Ripeti Password',
    pinMismatch: 'Le due password non coincidono!',
    pinErr: 'La password deve avere almeno 10 caratteri e includere 1 maiuscola, 1 minuscola, 1 numero e 1 simbolo speciale!',
    loadingBtn: 'Attivazione...', startBtn: 'Inizia Prova Gratuita',
    successTitle: 'Account Creato con Successo!',
    emailSentNotice: 'Abbiamo inviato una mail di conferma e riepilogo funzioni (prova gratuita {days} giorni) a:',
    wlReady: 'La tua App White Label è pronta. Apri il tuo link esclusivo e installa l’icona personalizzata:',
    proReady: 'Il tuo pannello TheYep PRO è pronto:',
    openWl: 'Apri App White Label', openProLink: 'Apri Link Locale', goDash: 'Vai al Pannello di Gestione'
  },
  es: {
    trialBanner: '{days} días gratis:', trialSub: '¡Crea tu código QR, menú y tarjeta VIP ahora!',
    title: 'Crear Cuenta de Restaurante',
    planBasic: 'TheYep PRO', planWl: 'White Label (Logo Propio)',
    namePh: 'Nombre del Restaurante (ej. Tasca da Alfama)',
    emailPh: 'Email del Propietario (confirmación y avisos)',
    waPh: 'WhatsApp (ej. 612345678)',
    pinPh: 'Contraseña (mín. 10 car.: A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Repetir Contraseña',
    pinMismatch: '¡Las contraseñas no coinciden!',
    pinErr: '¡La contraseña debe tener al menos 10 caracteres e incluir 1 mayúscula, 1 minúscula, 1 número y 1 símbolo especial!',
    loadingBtn: 'Activando...', startBtn: 'Empezar Prueba Gratis',
    successTitle: '¡Cuenta Creada con Éxito!',
    emailSentNotice: 'Hemos enviado un correo de confirmación y bienvenida (prueba de {days} días) a:',
    wlReady: 'Tu App White Label está lista. Abre tu enlace exclusivo e instala el icono personalizado:',
    proReady: 'Tu panel TheYep PRO está listo:',
    openWl: 'Abrir App White Label', openProLink: 'Abrir Enlace Restaurante', goDash: 'Ir al Panel de Gestión'
  },
  fr: {
    trialBanner: '{days} jours gratuits :', trialSub: 'Créez votre QR Code, menu et carte VIP maintenant !',
    title: 'Créer un Compte Restaurant',
    planBasic: 'TheYep PRO', planWl: 'White Label (Votre Logo)',
    namePh: 'Nom du Restaurant (ex. Le Petit Bistrot)',
    emailPh: 'Email du Propriétaire (confirmation et rappels)',
    waPh: 'WhatsApp (ex. 612345678)',
    pinPh: 'Mot de passe (min. 10 car. : A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Répéter le mot de passe',
    pinMismatch: 'Les mots de passe ne correspondent pas !',
    pinErr: 'Le mot de passe doit contenir au moins 10 caractères, dont 1 majuscule, 1 minuscule, 1 chiffre et 1 symbole spécial !',
    loadingBtn: 'Activation...', startBtn: "Commencer l'Essai Gratuit",
    successTitle: 'Compte Créé avec Succès !',
    emailSentNotice: 'Nous avons envoyé un email de confirmation (essai gratuit de {days} jours) à :',
    wlReady: 'Votre App White Label est prête. Ouvrez votre lien exclusif et installez votre icône :',
    proReady: 'Votre tableau de bord TheYep PRO est prêt :',
    openWl: 'Ouvrir App White Label', openProLink: 'Ouvrir Lien Restaurant', goDash: 'Aller au Tableau de Bord'
  },
  de: {
    trialBanner: '{days} Tage gratis:', trialSub: 'Erstelle jetzt deinen QR-Code, Speisekarte und VIP-Karte!',
    title: 'Restaurant-Konto erstellen',
    planBasic: 'TheYep PRO', planWl: 'White Label (Eigenes Logo)',
    namePh: 'Restaurantname (z. B. Gasthaus Adler)',
    emailPh: 'E-Mail des Inhabers (Bestätigung & Hinweise)',
    waPh: 'WhatsApp (z. B. 1711234567)',
    pinPh: 'Passwort (mind. 10 Zeichen: A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Passwort wiederholen',
    pinMismatch: 'Passwörter stimmen nicht überein!',
    pinErr: 'Das Passwort muss mindestens 10 Zeichen lang sein und 1 Großbuchstaben, 1 Kleinbuchstaben, 1 Zahl sowie 1 Sonderzeichen enthalten!',
    loadingBtn: 'Wird aktiviert...', startBtn: 'Kostenlos testen',
    successTitle: 'Konto erfolgreich erstellt!',
    emailSentNotice: 'Wir haben eine Bestätigungs-E-Mail ({days} Tage kostenlos) gesendet an:',
    wlReady: 'Deine White-Label-App ist bereit. Öffne deinen Link und installiere dein eigenes Icon:',
    proReady: 'Dein TheYep PRO Dashboard ist bereit:',
    openWl: 'White-Label-App öffnen', openProLink: 'Restaurant-Link öffnen', goDash: 'Zum Verwaltungs-Dashboard'
  },
  pl: {
    trialBanner: '{days} dni za darmo:', trialSub: 'Stwórz swój kod QR, menu i kartę VIP już teraz!',
    title: 'Utwórz Konto Restauracji',
    planBasic: 'TheYep PRO', planWl: 'White Label (Własne Logo)',
    namePh: 'Nazwa Restauracji (np. Bistro Warszawa)',
    emailPh: 'E-mail Właściciela (potwierdzenie i przypomnienia)',
    waPh: 'WhatsApp (np. 501234567)',
    pinPh: 'Hasło (min. 10 znaków: A-Z, a-z, 0-9, !@#)',
    pinConfirmPh: 'Powtórz hasło',
    pinMismatch: 'Hasła nie są identyczne!',
    pinErr: 'Hasło musi mieć co najmniej 10 znaków oraz zawierać 1 wielką literę, 1 małą literę, 1 cyfrę i 1 znak specjalny!',
    loadingBtn: 'Aktywacja...', startBtn: 'Rozpocznij Darmowy Okres Próbny',
    successTitle: 'Konto Utworzone Pomyślnie!',
    emailSentNotice: 'Wysłaliśmy e-mail z potwierdzeniem ({days} dni za darmo) na adres:',
    wlReady: 'Twoja aplikacja White Label jest gotowa. Otwórz swój link i zainstaluj własną ikonę:',
    proReady: 'Twój panel TheYep PRO jest gotowy:',
    openWl: 'Otwórz Aplikację White Label', openProLink: 'Otwórz Link Restauracji', goDash: 'Przejdź do Panelu Zarządzania'
  }
};
const isStrongPassword = (pwd) => {
  const s = (pwd || '').trim();
  return (
    s.length >= 10 &&
    /[A-Z]/.test(s) &&
    /[a-z]/.test(s) &&
    /[0-9]/.test(s) &&
    /[^A-Za-z0-9]/.test(s)
  );
};

export function SetupRestaurant({ lang = 'en', onComplete }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [prefix, setPrefix] = useState('351');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [plan, setPlan] = useState(() => partnerPlan(typeof window==='undefined'?'':window.location.search));
  const [createdId, setCreatedId] = useState('');
  const [sent,setSent]=useState(false);
  const [billingTest,setBillingTest]=useState(false);
  const [trialEndDate, setTrialEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const t = trialCopy(SETUP_TEXT[lang] || SETUP_TEXT.en,plan);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(pin)) return alert(t.pinErr);
    if (pin.trim() !== pinConfirm.trim()) return alert(t.pinMismatch);

    setLoading(true);
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(100 + Math.random() * 900);
    const id = plan === 'whitelabel' ? `wl-${slug}` : slug;
    const cleanPhone = '+' + prefix + contact.replace(/[^0-9]/g, '').replace(/^0+/, '');
    const cleanEmail = email.trim().toLowerCase();


    const { data,error } = await supabase.from('restaurants').insert([
      {
        id,
        name: name.trim(),
        owner_contact: cleanPhone,
        owner_email: cleanEmail,
        staff_pin: pin.trim(),
        lang,plan,
      },
    ]);

    setLoading(false);
    if(error || !data?.[0]) return alert(copy[lang][8]);
    setBillingTest(data[0].billingTest===true);
    setSent(data[0].emailSent);
    localStorage.setItem('garfo_device_role', 'restaurant');
    localStorage.setItem('garfo_rest_id', id);
    localStorage.setItem('garfo_rest_name', name.trim());


    try {
      const prevList = JSON.parse(localStorage.getItem('garfo_my_restaurants') || '[]');
      const updatedList = [...prevList.filter((x) => x.id !== id), { id, name: name.trim() }];
      localStorage.setItem('garfo_my_restaurants', JSON.stringify(updatedList));
    } catch {}

    setTrialEndDate(new Date(trialEnd({...data[0],plan})).toLocaleDateString(lang));
    setCreatedId(id);
  };

  if (createdId) {
    const appUrl =
      plan === 'whitelabel'
        ? `/r/${createdId}?name=${encodeURIComponent(name.trim())}`
        : `/?r=${encodeURIComponent(createdId)}&name=${encodeURIComponent(name.trim())}&staff=1`;

    return (
      <div className="card-box stack" style={{ textAlign: 'center' }}>
        <CheckCircle2 size={36} color="#355245" style={{ margin: '0 auto' }} />
        <h2 style={{ fontSize: 18 }}>{t.successTitle}</h2>

        <div style={{ background: '#F6F7F4', padding: 10, borderRadius: 10, fontSize: 12, color: '#1C2420' }}>
          <Mail size={15} color="#355245" style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {sent?t.emailSentNotice:""} <strong>{email}</strong>
          {trialEndDate && (
            <div style={{ marginTop: 4, color: '#C06C52', fontWeight: 700 }}>
              {copy[lang][5]} {trialEndDate}
            </div>
          )}
        </div>

        {billingTest && <SubscriptionCheckout rest={createdId} lang={lang}
          plans={{[plan]:plan==='whitelabel'?'White Label':'TheYep PRO'}}/>}
        <p style={{ fontSize: 13, color: '#555' }}>
          {plan === 'whitelabel' ? t.wlReady : t.proReady}
        </p>

        {plan === 'whitelabel' && (
          <a
            href={appUrl}
            className="btn-qr"
            style={{ justifyContent: 'center', padding: 14, textDecoration: 'none' }}
          >
            <ExternalLink size={16} /> {t.openWl} ({name.trim()})
          </a>
        )}

        <button
          onClick={() => onComplete(createdId, name.trim())}
          className="btn-dark"
          style={{ width: '100%', padding: 14, justifyContent: 'center' }}
        >
          {t.goDash}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleCreate} className="card-box stack">
      <div style={{ background: '#EFE6DD', padding: '10px 12px', borderRadius: 10, fontSize: 12, color: '#1C2420', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Sparkles size={18} color="#C06C52" />
        <span><strong>{t.trialBanner}</strong> {t.trialSub}<br/><small>{planLabels(lang)[1]}</small></span>
      </div>
      <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Store size={20} color="#C06C52" /> {t.title}
      </h2>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          aria-pressed={plan==='pro'}
          onClick={() => setPlan('pro')}
          style={{ flex: 1, padding: 10, borderRadius: 10, border: plan === 'pro' ? '2px solid #355245' : '1px solid #ddd', background: plan === 'pro' ? '#EBF2EE' : '#fff', fontSize: 12, fontWeight: 700 }}
        >
          {t.planBasic}
        </button>
        <button
          type="button"
          aria-pressed={plan==='whitelabel'}
          onClick={() => setPlan('whitelabel')}
          style={{ flex: 1, padding: 10, borderRadius: 10, border: plan === 'whitelabel' ? '2px solid #C06C52' : '1px solid #ddd', background: plan === 'whitelabel' ? '#EFE6DD' : '#fff', fontSize: 12, fontWeight: 700 }}
        >
          {t.planWl}
        </button>
      </div>
      <input type="text" placeholder={t.namePh} value={name} onChange={(e) => setName(e.target.value)} required />
      <input type="email" placeholder={t.emailPh} value={email} onChange={(e) => setEmail(e.target.value)} required />
      <div style={{ display: 'flex', gap: 6 }}>
        <select value={prefix} onChange={(e) => setPrefix(e.target.value)} style={{ width: 105, marginTop: 0 }}>
          {PARTNER_PREFIXES.map((p) => (
            <option key={p.code} value={p.code}>
              {p.label}
            </option>
          ))}
        </select>
        <input type="tel" placeholder={t.waPh} value={contact} onChange={(e) => setContact(e.target.value)} style={{ flex: 1, marginTop: 0 }} required />
      </div>
      <div style={{ position: 'relative' }}>
        <input
          type={showPin ? 'text' : 'password'}
          placeholder={t.pinPh}
          value={pin}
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
      <div style={{ position: 'relative' }}>
        <input
          type={showPin ? 'text' : 'password'}
          placeholder={t.pinConfirmPh}
          value={pinConfirm}
          onChange={(e) => setPinConfirm(e.target.value)}
          style={{ paddingRight: 38, marginTop: 0 }}
          required
        />
      </div>
      <LegalLinks lang={lang}/>
      <button type="submit" disabled={loading} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>
        <CheckCircle2 size={16} /> {loading ? t.loadingBtn : t.startBtn}
      </button>
    </form>
  );
}

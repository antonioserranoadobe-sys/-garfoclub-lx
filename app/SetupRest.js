'use client';
import React, { useState } from 'react';
import { Store, CheckCircle2, Sparkles, ExternalLink } from 'lucide-react';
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
    trialBanner: '14 days free:', trialSub: 'Create your QR Code, menu and VIP card now!',
    title: 'Create Restaurant Account',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Own Logo)',
    namePh: 'Restaurant Name (e.g. Tasca da Alfama)',
    waPh: 'WhatsApp (e.g. 912345678)',
    pinPh: 'Create your Access PIN (min. 4 digits)',
    pinErr: 'Choose a PIN with at least 4 characters!',
    loadingBtn: 'Activating...', startBtn: 'Start Free Trial',
    successTitle: 'Account Created Successfully!',
    wlReady: 'Your White Label App is ready. Open your exclusive link and install your custom icon:',
    proReady: 'Your TheYep PRO dashboard is ready:',
    openWl: 'Open White Label App', goDash: 'Go to Management Dashboard'
  },
  pt: {
    trialBanner: '14 dias grátis:', trialSub: 'Cria o teu QR Code, menu e cartão VIP agora!',
    title: 'Criar Conta do Restaurante',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Logo Próprio)',
    namePh: 'Nome do Restaurante (ex. Tasca da Alfama)',
    waPh: 'WhatsApp (ex. 912345678)',
    pinPh: 'Cria o teu PIN de Acesso (mín. 4 dígitos)',
    pinErr: 'Escolhe um PIN com pelo menos 4 caracteres!',
    loadingBtn: 'A ativar...', startBtn: 'Começar Teste Grátis',
    successTitle: 'Conta Criada com Sucesso!',
    wlReady: 'A tua App White Label está pronta. Abre o teu link exclusivo e instala o ícone personalizado:',
    proReady: 'O teu painel TheYep PRO está pronto:',
    openWl: 'Abrir App White Label', goDash: 'Ir para o Painel de Gestão'
  },
  it: {
    trialBanner: '14 giorni gratis:', trialSub: 'Crea subito il tuo QR Code, menu e carta VIP!',
    title: 'Crea Account Ristorante',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Logo Proprio)',
    namePh: 'Nome Ristorante (es. Trattoria da Mario)',
    waPh: 'WhatsApp (es. 3331234567)',
    pinPh: 'Crea il tuo PIN di Accesso (min. 4 cifre)',
    pinErr: 'Scegli un PIN con almeno 4 caratteri!',
    loadingBtn: 'Attivazione...', startBtn: 'Inizia Prova Gratuita',
    successTitle: 'Account Creato con Successo!',
    wlReady: 'La tua App White Label è pronta. Apri il tuo link esclusivo e installa l’icona personalizzata:',
    proReady: 'Il tuo pannello TheYep PRO è pronto:',
    openWl: 'Apri App White Label', goDash: 'Vai al Pannello di Gestione'
  },
  es: {
    trialBanner: '14 días gratis:', trialSub: '¡Crea tu código QR, menú y tarjeta VIP ahora!',
    title: 'Crear Cuenta de Restaurante',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Logo Propio)',
    namePh: 'Nombre del Restaurante (ej. Tasca da Alfama)',
    waPh: 'WhatsApp (ej. 612345678)',
    pinPh: 'Crea tu PIN de Acceso (mín. 4 dígitos)',
    pinErr: '¡Elige un PIN con al menos 4 caracteres!',
    loadingBtn: 'Activando...', startBtn: 'Empezar Prueba Gratis',
    successTitle: '¡Cuenta Creada con Éxito!',
    wlReady: 'Tu App White Label está lista. Abre tu enlace exclusivo e instala el icono personalizado:',
    proReady: 'Tu panel TheYep PRO está listo:',
    openWl: 'Abrir App White Label', goDash: 'Ir al Panel de Gestión'
  },
  fr: {
    trialBanner: '14 jours gratuits :', trialSub: 'Créez votre QR Code, menu et carte VIP maintenant !',
    title: 'Créer un Compte Restaurant',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Votre Logo)',
    namePh: 'Nom du Restaurant (ex. Le Petit Bistrot)',
    waPh: 'WhatsApp (ex. 612345678)',
    pinPh: "Créez votre code PIN d'accès (min. 4 chiffres)",
    pinErr: 'Choisissez un PIN avec au moins 4 caractères !',
    loadingBtn: 'Activation...', startBtn: "Commencer l'Essai Gratuit",
    successTitle: 'Compte Créé avec Succès !',
    wlReady: 'Votre App White Label est prête. Ouvrez votre lien exclusif et installez votre icône :',
    proReady: 'Votre tableau de bord TheYep PRO est prêt :',
    openWl: 'Ouvrir App White Label', goDash: 'Aller au Tableau de Bord'
  },
  de: {
    trialBanner: '14 Tage gratis:', trialSub: 'Erstelle jetzt deinen QR-Code, Speisekarte und VIP-Karte!',
    title: 'Restaurant-Konto erstellen',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Eigenes Logo)',
    namePh: 'Restaurantname (z. B. Gasthaus Adler)',
    waPh: 'WhatsApp (z. B. 1711234567)',
    pinPh: 'Zugangs-PIN erstellen (mind. 4 Zeichen)',
    pinErr: 'Wähle eine PIN mit mindestens 4 Zeichen!',
    loadingBtn: 'Wird aktiviert...', startBtn: 'Kostenlos testen',
    successTitle: 'Konto erfolgreich erstellt!',
    wlReady: 'Deine White-Label-App ist bereit. Öffne deinen Link und installiere dein eigenes Icon:',
    proReady: 'Dein TheYep PRO Dashboard ist bereit:',
    openWl: 'White-Label-App öffnen', goDash: 'Zum Verwaltungs-Dashboard'
  },
  pl: {
    trialBanner: '14 dni za darmo:', trialSub: 'Stwórz swój kod QR, menu i kartę VIP już teraz!',
    title: 'Utwórz Konto Restauracji',
    planBasic: 'TheYep PRO (Basic)', planWl: 'White Label (Własne Logo)',
    namePh: 'Nazwa Restauracji (np. Bistro Warszawa)',
    waPh: 'WhatsApp (np. 501234567)',
    pinPh: 'Utwórz swój PIN dostępu (min. 4 znaki)',
    pinErr: 'Wybierz PIN składający się z co najmniej 4 znaków!',
    loadingBtn: 'Aktywacja...', startBtn: 'Rozpocznij Darmowy Okres Próbny',
    successTitle: 'Konto Utworzone Pomyślnie!',
    wlReady: 'Twoja aplikacja White Label jest gotowa. Otwórz swój link i zainstaluj własną ikonę:',
    proReady: 'Twój panel TheYep PRO jest gotowy:',
    openWl: 'Otwórz Aplikację White Label', goDash: 'Przejdź do Panelu Zarządzania'
  }
};
export function SetupRestaurant({ lang = 'en', onComplete }) {
  const [name, setName] = useState('');
  const [prefix, setPrefix] = useState('351');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [plan, setPlan] = useState('pro');
  const [createdId, setCreatedId] = useState('');
  const [loading, setLoading] = useState(false);
  const t = SETUP_TEXT[lang] || SETUP_TEXT.en;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (pin.trim().length < 4) return alert(t.pinErr);
    setLoading(true);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const id = plan === 'whitelabel' ? `wl-${slug}` : slug;
    const cleanPhone = '+' + prefix + contact.replace(/[^0-9]/g, '').replace(/^0+/, '');
    const { error } = await supabase.from('restaurants').insert([{
      id, name: name.trim(), owner_contact: cleanPhone, staff_pin: pin.trim()
    }]);
    setLoading(false);
    if (error) return alert('Error: ' + error.message);
    localStorage.setItem('garfo_rest_id', id);
    localStorage.setItem('garfo_rest_name', name.trim());
    setCreatedId(id);
  };

  if (createdId) {
    const wlUrl = `/r/${createdId}?name=${encodeURIComponent(name.trim())}`;
    return (
      <div className="card-box stack" style={{ textAlign: 'center' }}>
        <CheckCircle2 size={36} color="#355245" style={{ margin: '0 auto' }} />
        <h2 style={{ fontSize: 18 }}>{t.successTitle}</h2>
        <p style={{ fontSize: 13, color: '#555' }}>
          {plan === 'whitelabel' ? t.wlReady : t.proReady}
        </p>
        {plan === 'whitelabel' && (
          <a href={wlUrl} className="btn-qr" style={{ justifyContent: 'center', padding: 14, textDecoration: 'none' }}>
            <ExternalLink size={16} /> {t.openWl} ({name.trim()})
          </a>
        )}
        <button onClick={() => onComplete(createdId, name.trim())} style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc', background: '#fff' }}>
          {t.goDash}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleCreate} className="card-box stack">
      <div style={{ background: '#EFE6DD', padding: '10px 12px', borderRadius: 10, fontSize: 12, color: '#1C2420', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Sparkles size={18} color="#C06C52" />
        <span><strong>{t.trialBanner}</strong> {t.trialSub}</span>
      </div>
      <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Store size={20} color="#C06C52"/> {t.title}
      </h2>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setPlan('pro')} style={{ flex: 1, padding: 10, borderRadius: 10, border: plan === 'pro' ? '2px solid #355245' : '1px solid #ddd', background: plan === 'pro' ? '#EBF2EE' : '#fff', fontSize: 12, fontWeight: 700 }}>
          {t.planBasic}
        </button>
        <button type="button" onClick={() => setPlan('whitelabel')} style={{ flex: 1, padding: 10, borderRadius: 10, border: plan === 'whitelabel' ? '2px solid #C06C52' : '1px solid #ddd', background: plan === 'whitelabel' ? '#EFE6DD' : '#fff', fontSize: 12, fontWeight: 700 }}>
          {t.planWl}
        </button>
      </div>
      <input type="text" placeholder={t.namePh} value={name} onChange={e => setName(e.target.value)} required />
      <div style={{ display: 'flex', gap: 6 }}>
        <select value={prefix} onChange={e => setPrefix(e.target.value)} style={{ width: 105, marginTop: 0 }}>
          {PARTNER_PREFIXES.map(p => <option key={p.code} value={p.code}>{p.label}</option>)}
        </select>
        <input type="tel" placeholder={t.waPh} value={contact} onChange={e => setContact(e.target.value)} style={{ flex: 1, marginTop: 0 }} required />
      </div>
      <input type="text" placeholder={t.pinPh} value={pin} onChange={e => setPin(e.target.value)} required />
      <button type="submit" disabled={loading} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>
        <CheckCircle2 size={16}/> {loading ? t.loadingBtn : t.startBtn}
      </button>
    </form>
  );
}

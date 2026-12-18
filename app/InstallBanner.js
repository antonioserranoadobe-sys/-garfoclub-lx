'use client';
import React, { useState, useEffect } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';

const BANNER_TXT = {
  en: { btn: 'Install App on Phone', title: 'Install TheYep', sub: 'Add the app to your Home Screen in 2 taps:', s1: 'Tap Share [↑] in browser bar', s2: 'Select "Add to Home Screen"' },
  pt: { btn: 'Instalar App no Telemóvel', title: 'Instalar TheYep', sub: 'Adiciona a app ao Ecrã Principal em 2 toques:', s1: 'Toca em Partilhar [↑] na barra do navegador', s2: 'Escolhe "Adicionar ao Ecrã Principal"' },
  it: { btn: 'Salva App sulla Schermata Home', title: 'Installa TheYep', sub: 'Aggiungi l\'app alla schermata Home in 2 tocchi:', s1: 'Tocca Condividi [↑] nella barra del browser', s2: 'Seleziona "Aggiungi alla schermata Home"' },
  es: { btn: 'Instalar App en el Móvil', title: 'Instalar TheYep', sub: 'Añade la app a tu Pantalla de Inicio en 2 toques:', s1: 'Toca Compartir [↑] en la barra del navegador', s2: 'Selecciona "Añadir a pantalla de inicio"' },
  fr: { btn: 'Installer l\'App sur le Téléphone', title: 'Installer TheYep', sub: 'Ajoutez l\'app à votre écran d\'accueil en 2 gestes :', s1: 'Appuyez sur Partager [↑] dans la barre du navigateur', s2: 'Choisissez « Sur l\'écran d\'accueil »' },
  de: { btn: 'App auf dem Handy installieren', title: 'TheYep installieren', sub: 'Füge die App in 2 Schritten zum Startbildschirm hinzu:', s1: 'Tippe auf Teilen [↑] in der Browserleiste', s2: 'Wähle „Zum Home-Bildschirm“' },
  pl: { btn: 'Zainstaluj Aplikację na Telefonie', title: 'Zainstaluj TheYep', sub: 'Dodaj aplikację do ekranu głównego w 2 krokach:', s1: 'Dotknij Udostępnij [↑] na pasku przeglądarki', s2: 'Wybierz „Dodaj do ekranu głównego”' },
};

export function InstallBanner({ lang = 'en', name='TheYep', installHref='' }) {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const t = BANNER_TXT[lang] || BANNER_TXT.en;

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) return;
    const ios=/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    setVisible(ios);

    const handler = (e) => {
      e.preventDefault();
      setVisible(true);
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!visible) return null;

  const handleInstallClick = async () => {
    if(installHref){window.location.assign(installHref);return;}
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setVisible(false);
    } else {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <div style={{ background: '#EFE6DD', padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E3CBB3', gap: 8 }}>
        <button type="button" onClick={handleInstallClick} className="btn-qr" style={{ flex: 1, padding: '8px 12px', fontSize: 12, justifyContent: 'center' }}>
          <Download size={15} /> {t.btn}
        </button>
        <button type="button" onClick={() => setVisible(false)} style={{ fontWeight: 800, padding: '4px 8px', background: 'transparent', color: '#4A5550' }}>✕</button>
      </div>

      {showIosGuide && (
        <div onClick={() => setShowIosGuide(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(28,36,32,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, zIndex: 999 }}>
          <div onClick={e => e.stopPropagation()} className="card-box stack" style={{ width: '100%', maxWidth: 360, background: '#fff', padding: 20 }}>
            <div className="row-between">
              <strong style={{ fontSize: 16 }}>{t.title.replace('TheYep',()=>name)}</strong>
              <button onClick={() => setShowIosGuide(false)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><X size={16}/></button>
            </div>
            <p style={{ fontSize: 13, color: '#4A5550' }}>{t.sub}</p>
            <div style={{ background: '#F6F7F4', padding: 12, borderRadius: 12, fontSize: 13 }} className="stack">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Share size={18} color="#C06C52"/> <span>1. {t.s1}</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><PlusSquare size={18} color="#355245"/> <span>2. {t.s2}</span></div>
            </div>
            <button onClick={() => setShowIosGuide(false)} className="btn-dark" style={{ width: '100%', padding: 12 }}>OK</button>
          </div>
        </div>
      )}
    </>
  );
}

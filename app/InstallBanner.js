'use client';
import React, { useState, useEffect } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';

export function InstallBanner({ lang = 'pt' }) {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const en = lang === 'en';

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (!isStandalone) setVisible(true);

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!visible) return null;

  const handleInstallClick = async () => {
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
          <Download size={15} /> {en ? 'Install App on Phone' : 'Instalar App no Telemóvel'}
        </button>
        <button type="button" onClick={() => setVisible(false)} style={{ fontWeight: 800, padding: '4px 8px', background: 'transparent', color: '#4A5550' }}>✕</button>
      </div>

      {showIosGuide && (
        <div onClick={() => setShowIosGuide(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(28,36,32,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, zIndex: 999 }}>
          <div onClick={e => e.stopPropagation()} className="card-box stack" style={{ width: '100%', maxWidth: 360, background: '#fff', padding: 20 }}>
            <div className="row-between">
              <strong style={{ fontSize: 16 }}>{en ? 'Install GarfoClub LX' : 'Instalar GarfoClub LX'}</strong>
              <button onClick={() => setShowIosGuide(false)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><X size={16}/></button>
            </div>
            <p style={{ fontSize: 13, color: '#4A5550' }}>{en ? 'Add the app to your Home Screen in 2 taps:' : 'Adiciona a app ao Ecrã Principal em 2 toques:'}</p>
            <div style={{ background: '#F6F7F4', padding: 12, borderRadius: 12, fontSize: 13 }} className="stack">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Share size={18} color="#C06C52"/> <span>1. {en ? 'Tap Share [↑] in browser bar' : 'Toca em Partilhar [↑] na barra do navegador'}</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><PlusSquare size={18} color="#355245"/> <span>2. {en ? 'Select "Add to Home Screen"' : 'Escolhe "Adicionar ao Ecrã Principal"'}</span></div>
            </div>
            <button onClick={() => setShowIosGuide(false)} className="btn-dark" style={{ width: '100%', padding: 12 }}>OK</button>
          </div>
        </div>
      )}
    </>
  );
}

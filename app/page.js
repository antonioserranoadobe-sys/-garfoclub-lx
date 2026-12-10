'use client';

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from './db';
import { MerchantPanel } from './MerchantView';
import { ChatBox } from './MerchantExtra';
import { ClientHome, SubTabs } from './ClientTabs';
import { PartnerPortal, ClientNoQrGate } from './PartnerView';
import { InstallBanner } from './InstallBanner';
import { T } from './lang';
import { CLIENT_PREFIXES } from './prefixes';

export default function GarfoClubPage() {
  // Ruolo attivo: 'client' | 'merchant' | 'partner'
  const [role, setRole] = useState('client');
  const [lang, setLang] = useState('pt');
  const [loading, setLoading] = useState(true);

  // Dati Ristorante / Merchant
  const [restId, setRestId] = useState('');
  const [restName, setRestName] = useState('');
  const [qrCode, setQrCode] = useState('');

  // Dati Cliente e Navigazione
  const [clientTab, setClientTab] = useState('home');
  const [clientSubTab, setClientSubTab] = useState('overview');
  const [clientId, setClientId] = useState('');
  const [clientPrefix, setClientPrefix] = useState(CLIENT_PREFIXES?.[0] || '+351');
  const [restaurantData, setRestaurantData] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const t = T?.[lang] || T?.pt || T?.it || {};

  // Ripristino stato al caricamento dell'app
  useEffect(() => {
    async function initApp() {
      try {
        const savedLang = localStorage.getItem('garfo_lang');
        if (savedLang) setLang(savedLang);

        const deviceRole = localStorage.getItem('garfo_device_role');
        const isMerchant = localStorage.getItem('garfo_is_merchant');
        const savedRestId = localStorage.getItem('garfo_rest_id') || '';
        const savedRestName = localStorage.getItem('garfo_rest_name') || '';
        const savedQr = localStorage.getItem('garfo_qr') || '';
        const savedClientId = localStorage.getItem('garfo_client_id') || '';

        if (savedClientId) setClientId(savedClientId);

        // Priorità 1: Ristoratore loggato
        if (isMerchant === '1' && savedRestId) {
          setRestId(savedRestId);
          setRestName(savedRestName);
          setQrCode(savedQr);
          setRole('merchant');
          setLoading(false);
          return;
        }

        // Priorità 2: Dispositivo registrato come ristorante ma sloggato -> resta su PartnerPortal
        if (deviceRole === 'restaurant') {
          setRole('partner');
          setLoading(false);
          return;
        }

        // Priorità 3: Controllo QR da URL (?qr=... o ?r=...) oppure da localStorage
        const params = new URLSearchParams(window.location.search);
        const urlQr = params.get('qr') || params.get('r') || savedQr;

        if (urlQr) {
          setQrCode(urlQr);
          localStorage.setItem('garfo_qr', urlQr);
          await loadRestaurantByQr(urlQr);
          setRole('client');
        } else {
          setRole('client');
        }
      } catch (err) {
        console.error('Errore inizializzazione GarfoClub:', err);
      } finally {
        setLoading(false);
      }
    }

    initApp();
  }, []);
  // Caricamento dati ristorante tramite wrapper ./db
  const loadRestaurantByQr = async (qrValue) => {
    if (!qrValue) return null;
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select()
        .eq('qr_code', qrValue)
        .maybeSingle();

      if (!error && data) {
        setRestaurantData(data);
        setRestId(data.id);
        setRestName(data.name || '');
        return data;
      }
    } catch (err) {
      console.error('Errore fetch ristorante:', err);
    }
    return null;
  };

  // Callback quando il ristoratore effettua il login (via PartnerPortal o /api/db action 'partner_login')
  const handlePartnerLoginSuccess = (authPayload) => {
    const id = authPayload?.restId || authPayload?.id || authPayload?.restaurant?.id || '';
    const name = authPayload?.restName || authPayload?.name || authPayload?.restaurant?.name || '';
    const qr = authPayload?.qr || authPayload?.qr_code || authPayload?.restaurant?.qr_code || '';

    // Salvataggio memoria permanente dispositivo + sessione merchant
    localStorage.setItem('garfo_device_role', 'restaurant');
    localStorage.setItem('garfo_is_merchant', '1');
    if (id) localStorage.setItem('garfo_rest_id', String(id));
    if (name) localStorage.setItem('garfo_rest_name', name);
    if (qr) localStorage.setItem('garfo_qr', qr);

    setRestId(String(id));
    setRestName(name);
    setQrCode(qr);
    setRole('merchant');
  };

  // Regola fondamentale: Logout Ristoratore ("Esci")
  const handleMerchantLogout = () => {
    // Rimuove solo i dati della sessione corrente
    localStorage.removeItem('garfo_is_merchant');
    localStorage.removeItem('garfo_qr');
    localStorage.removeItem('garfo_rest_id');
    localStorage.removeItem('garfo_rest_name');

    setRestId('');
    setRestName('');
    setQrCode('');
    setRestaurantData(null);

    // Se il dispositivo è marcato come 'restaurant', resta sulla schermata ristoratore (PartnerPortal)
    if (localStorage.getItem('garfo_device_role') === 'restaurant') {
      setRole('partner');
    } else {
      setRole('client');
    }
  };

  // Cambio lingua con salvataggio
  const handleChangeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('garfo_lang', newLang);
  };

  // Scansionamento / impostazione manuale QR lato cliente
  const handleScanQr = async (newQr) => {
    if (!newQr) return;
    localStorage.setItem('garfo_qr', newQr);
    setQrCode(newQr);
    await loadRestaurantByQr(newQr);
    setRole('client');
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white">
        <span className="text-sm tracking-widest uppercase animate-pulse">GarfoClub...</span>
      </div>
    );
  }

  const shareUrl =
    typeof window !== 'undefined' && qrCode
      ? `${window.location.origin}/?qr=${encodeURIComponent(qrCode)}`
      : '';

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col max-w-md mx-auto relative">
      {/* Banner installazione PWA */}
      <InstallBanner lang={lang} t={t} />

      {/* VISTA 1: PANNELLO RISTORATORE AUTENTICATO */}
      {role === 'merchant' && (
        <div className="flex-1 flex flex-col">
          <MerchantPanel
            supabase={supabase}
            restId={restId}
            restName={restName}
            qrCode={qrCode}
            lang={lang}
            setLang={handleChangeLang}
            t={t}
            onLogout={handleMerchantLogout}
            onOpenQrModal={() => setShowQrModal(true)}
            ChatBoxComponent={ChatBox}
          />

          {/* Modale QR Code Tavolo / Locale */}
          {showQrModal && qrCode && (
            <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
              <div className="bg-white text-neutral-900 rounded-2xl p-6 max-w-xs w-full flex flex-col items-center space-y-4">
                <h3 className="font-bold text-lg text-center">{restName || 'GarfoClub QR'}</h3>
                <QRCodeSVG value={shareUrl} size={200} level="H" includeMargin />
                <p className="text-xs text-neutral-500 break-all text-center">{shareUrl}</p>
                <button
                  onClick={() => setShowQrModal(false)}
                  className="w-full py-2.5 rounded-xl bg-neutral-900 text-white font-semibold text-sm"
                >
                  {t?.close || 'Chiudi'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VISTA 2: PORTALE ACCESSO / REGISTRAZIONE RISTORATORE */}
      {role === 'partner' && (
        <div className="flex-1 flex flex-col">
          <PartnerPortal
            supabase={supabase}
            lang={lang}
            setLang={handleChangeLang}
            t={t}
            onLoginSuccess={handlePartnerLoginSuccess}
            onBackToClient={() => {
              // Permette eventuale ritorno manuale alla vista cliente solo se esplicitamente richiesto
              localStorage.removeItem('garfo_device_role');
              setRole('client');
            }}
          />
        </div>
      )}

      {/* VISTA 3: CLIENTE */}
      {role === 'client' && (
        <div className="flex-1 flex flex-col">
          {!qrCode ? (
            <ClientNoQrGate
              lang={lang}
              setLang={handleChangeLang}
              t={t}
              onScanQr={handleScanQr}
              onOpenPartner={() => setRole('partner')}
            />
          ) : (
            <>
              <SubTabs
                activeTab={clientTab}
                setActiveTab={setClientTab}
                subTab={clientSubTab}
                setSubTab={setClientSubTab}
                lang={lang}
                t={t}
              />

              <ClientHome
                supabase={supabase}
                qrCode={qrCode}
                restId={restId}
                restName={restName}
                restaurantData={restaurantData}
                clientId={clientId}
                setClientId={(id) => {
                  setClientId(id);
                  if (id) localStorage.setItem('garfo_client_id', id);
                }}
                clientPrefix={clientPrefix}
                setClientPrefix={setClientPrefix}
                prefixes={CLIENT_PREFIXES}
                activeTab={clientTab}
                setActiveTab={setClientTab}
                subTab={clientSubTab}
                setSubTab={setClientSubTab}
                lang={lang}
                setLang={handleChangeLang}
                t={t}
                ChatBoxComponent={ChatBox}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}

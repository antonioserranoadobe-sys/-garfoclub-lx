'use client';

import React, { useState, useEffect, useCallback } from 'react';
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
  const [tab, setTab] = useState('home');
  const [loading, setLoading] = useState(true);

  // Dati Ristorante e Cliente
  const [restId, setRestId] = useState('');
  const [restName, setRestName] = useState('');
  const [client, setClient] = useState(null);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);

  // Stato QR & Chat Ristoratore
  const [showQrModal, setShowQrModal] = useState(false);
  const [merchantChatClientQr, setMerchantChatClientQr] = useState('');

  const t = T?.[lang] || T?.pt || T?.it || {};

  // Caricamento dati principali (ristorante, cliente, menu/items, ordini) tramite wrapper ./db
  const loadAll = useCallback(async (customClient = null, customRestId = null) => {
    const activeClient = customClient || client;
    const activeRestId = customRestId || restId || activeClient?.restaurant_id;

    try {
      let currentRestId = activeRestId;

      // Se abbiamo un cliente con qr_code ma non ancora i suoi dati completi o restId
      if (activeClient?.qr_code && !currentRestId) {
        const { data: clData } = await supabase
          .from('clients')
          .select()
          .eq('qr_code', activeClient.qr_code)
          .maybeSingle();

        if (clData) {
          setClient(clData);
          currentRestId = clData.restaurant_id;
          setRestId(clData.restaurant_id);
        }
      }

      if (currentRestId) {
        // 1. Dati ristorante
        const { data: rData } = await supabase
          .from('restaurants')
          .select()
          .eq('id', currentRestId)
          .maybeSingle();

        if (rData) {
          setRestId(rData.id);
          setRestName(rData.name || '');
          localStorage.setItem('garfo_rest_id', String(rData.id));
          if (rData.name) localStorage.setItem('garfo_rest_name', rData.name);
        }

        // 2. Articoli / Premi / Menu del ristorante
        const { data: itemsData } = await supabase
          .from('items')
          .select()
          .eq('restaurant_id', currentRestId)
          .order('created_at', { ascending: false });

        if (itemsData) setItems(itemsData);

        // 3. Ordini / Movimenti del cliente o del ristorante
        if (activeClient?.id) {
          const { data: ordersData } = await supabase
            .from('orders')
            .select()
            .eq('client_id', activeClient.id)
            .order('created_at', { ascending: false });

          if (ordersData) setOrders(ordersData);
        } else {
          const { data: restOrdersData } = await supabase
            .from('orders')
            .select()
            .eq('restaurant_id', currentRestId)
            .order('created_at', { ascending: false });

          if (restOrdersData) setOrders(restOrdersData);
        }
      }
    } catch (err) {
      console.error('Errore loadAll GarfoClub:', err);
    }
  }, [client, restId]);
  useEffect(() => {
    async function init() {
      try {
        const savedLang = localStorage.getItem('garfo_lang');
        if (savedLang && T?.[savedLang]) setLang(savedLang);

        const deviceRole = localStorage.getItem('garfo_device_role');
        const isMerchant = localStorage.getItem('garfo_is_merchant');
        const savedRestId = localStorage.getItem('garfo_rest_id') || '';
        const savedRestName = localStorage.getItem('garfo_rest_name') || '';
        const savedQr = localStorage.getItem('garfo_qr') || '';

        // 1. Sessione Ristoratore già attiva
        if (isMerchant === '1' && savedRestId) {
          setRestId(savedRestId);
          setRestName(savedRestName);
          setRole('merchant');
          setTab('merchant');
          await loadAll(null, savedRestId);
          setLoading(false);
          return;
        }

        // 2. Dispositivo registrato come ristorante ma sloggato ("Esci" premuto in precedenza)
        // Resta fisso sulla schermata ristoratore (PartnerPortal) anche chiudendo/riaprendo l'app
        if (deviceRole === 'restaurant') {
          setRole('partner');
          setLoading(false);
          return;
        }

        // 3. Controllo parametro URL (?qr=... o ?c=...) o QR salvato in localStorage
        const params = new URLSearchParams(window.location.search);
        const urlQr = params.get('qr') || params.get('c') || savedQr;

        if (urlQr) {
          const isValidPrefix =
            !CLIENT_PREFIXES?.length ||
            CLIENT_PREFIXES.some((prefix) => urlQr.startsWith(prefix)) ||
            urlQr.length > 0;

          if (isValidPrefix) {
            const { data: clData } = await supabase
              .from('clients')
              .select()
              .eq('qr_code', urlQr)
              .maybeSingle();

            if (clData) {
              localStorage.setItem('garfo_qr', clData.qr_code);
              setClient(clData);
              setRestId(clData.restaurant_id);
              setRole('client');
              setTab('home');
              await loadAll(clData, clData.restaurant_id);
              setLoading(false);
              return;
            }
          }
        }

        // Nessuna sessione: mostra vista cliente (che aprirà ClientNoQrGate)
        setRole('client');
      } catch (err) {
        console.error('Errore init GarfoClub:', err);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [loadAll]);

  // Callback accesso ristoratore riuscito (da PartnerPortal / /api/db partner_login)
  const handleMerchantLoginSuccess = async (id, name) => {
    const cleanId = String(id || '');
    const cleanName = name || '';

    // Segna permanentemente questo dispositivo come ristorante + attiva sessione merchant
    localStorage.setItem('garfo_device_role', 'restaurant');
    localStorage.setItem('garfo_is_merchant', '1');
    localStorage.setItem('garfo_rest_id', cleanId);
    localStorage.setItem('garfo_rest_name', cleanName);

    setRestId(cleanId);
    setRestName(cleanName);
    setRole('merchant');
    setTab('merchant');
    await loadAll(null, cleanId);
  };

  // Callback logout ristoratore ("Esci")
  const handleMerchantLogout = () => {
    localStorage.removeItem('garfo_is_merchant');
    localStorage.removeItem('garfo_qr');
    localStorage.removeItem('garfo_rest_id');
    localStorage.removeItem('garfo_rest_name');

    setRestId('');
    setRestName('');
    setItems([]);
    setOrders([]);
    setMerchantChatClientQr('');

    // Se garfo_device_role === 'restaurant' NON torna alla vista cliente ma resta su PartnerPortal
    if (localStorage.getItem('garfo_device_role') === 'restaurant') {
      setRole('partner');
    } else {
      setRole('client');
    }
  };

  // Callback login cliente da ClientNoQrGate
  const handleClientLogin = async (cl) => {
    if (!cl) return;
    if (cl.qr_code) localStorage.setItem('garfo_qr', cl.qr_code);
    setClient(cl);
    if (cl.restaurant_id) setRestId(cl.restaurant_id);
    setRole('client');
    setTab('home');
    await loadAll(cl, cl.restaurant_id);
  };

  // Cambio lingua
  const handleSelectLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('garfo_lang', newLang);
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white">
        <span className="text-sm font-semibold tracking-widest uppercase animate-pulse">
          GarfoClub...
        </span>
      </div>
    );
  }

  const clientQrLink =
    typeof window !== 'undefined' && client?.qr_code
      ? `${window.location.origin}/?qr=${encodeURIComponent(client.qr_code)}`
      : client?.qr_code || '';

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col max-w-md mx-auto relative shadow-2xl">
      {/* Banner PWA */}
      <InstallBanner lang={lang} t={t} />

      {/* Header Rapido Lingua + Azioni Contestuali */}
      <header className="px-4 py-2.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-black text-amber-500 tracking-tight text-lg">GarfoClub</span>
          {restName && role !== 'partner' && (
            <span className="text-xs text-neutral-400 truncate max-w-[130px]">• {restName}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Selettore lingua */}
          <select
            value={lang}
            onChange={(e) => handleSelectLang(e.target.value)}
            className="bg-neutral-800 text-xs text-white rounded-lg px-2 py-1 border border-neutral-700"
          >
            {Object.keys(T || { pt: {}, it: {}, en: {} }).map((code) => (
              <option key={code} value={code}>
                {code.toUpperCase()}
              </option>
            ))}
          </select>

          {/* Pulsante QR rapido per cliente loggato */}
          {role === 'client' && client?.qr_code && (
            <button
              onClick={() => setShowQrModal(true)}
              className="bg-amber-500 text-neutral-950 text-xs font-bold px-2.5 py-1 rounded-lg"
            >
              QR
            </button>
          )}

          {/* Pulsante Esci per ristoratore */}
          {role === 'merchant' && (
            <button
              onClick={handleMerchantLogout}
              className="bg-red-600/90 hover:bg-red-600 text-white text-xs font-semibold px-2.5 py-1 rounded-lg"
            >
              {t?.logout || 'Esci'}
            </button>
          )}
        </div>
      </header>

      {/* 1. SCHERMATA ACCESSO RISTORATORE (PartnerPortal) */}
      {role === 'partner' && (
        <div className="flex-1 flex flex-col">
          <PartnerPortal
            lang={lang}
            onGoClient={() => {
              // Se il dispositivo è locked su 'restaurant', impedisce ritorno accidentale;
              // rimuovere la riga sotto solo se si vuole consentire lo sblocco manuale
              if (localStorage.getItem('garfo_device_role') === 'restaurant') {
                localStorage.removeItem('garfo_device_role');
              }
              setRole('client');
            }}
            onLoginSuccess={(id, name) => handleMerchantLoginSuccess(id, name)}
          />
        </div>
      )}

      {/* 2. PANNELLO RISTORATORE AUTENTICATO (MerchantPanel + ChatBox) */}
      {role === 'merchant' && (
        <div className="flex-1 flex flex-col">
          {tab === 'chat' ? (
            <ChatBox
              clientQr={merchantChatClientQr || client?.qr_code || ''}
              restId={restId}
              isMerchant={true}
              onBack={() => setTab('merchant')}
              lang={lang}
            />
          ) : (
            <MerchantPanel
              restId={restId}
              restName={restName}
              reloadItems={() => loadAll(null, restId)}
              setTab={(nextTab, targetClientQr) => {
                if (targetClientQr) setMerchantChatClientQr(targetClientQr);
                setTab(nextTab);
              }}
              lang={lang}
            />
          )}
        </div>
      )}

      {/* 3. AREA CLIENTE (ClientNoQrGate oppure ClientHome + SubTabs + ChatBox) */}
      {role === 'client' && (
        <div className="flex-1 flex flex-col">
          {!client ? (
            <ClientNoQrGate
              lang={lang}
              onLoginClient={(cl) => handleClientLogin(cl)}
              onGoPartner={() => setRole('partner')}
            />
          ) : (
            <>
              {tab === 'chat' ? (
                <ChatBox
                  clientQr={client.qr_code}
                  restId={restId}
                  isMerchant={false}
                  onBack={() => setTab('home')}
                  lang={lang}
                />
              ) : (
                <>
                  {tab === 'home' && (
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

                  <SubTabs
                    tab={tab}
                    setTab={setTab}
                    client={client}
                    restId={restId}
                    items={items}
                    orders={orders}
                    loadAll={loadAll}
                    t={t}
                    lang={lang}
                  />
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Modale QR Code Cliente */}
      {showQrModal && client?.qr_code && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white text-neutral-900 rounded-2xl p-6 max-w-xs w-full flex flex-col items-center space-y-4">
            <h3 className="font-bold text-lg text-center">{client.name || client.qr_code}</h3>
            <QRCodeSVG value={clientQrLink} size={200} level="H" includeMargin />
            <p className="text-xs font-mono text-neutral-600">{client.qr_code}</p>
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
  );
}



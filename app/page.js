'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { QRCodeSVG } from 'qrcode.react';

// Inizializzazione client Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Chiavi per memoria permanente ristoratore (sopravvive al logout)
const MERCHANT_STORAGE_KEY = 'garfoclub_merchant_persistent_profile';

export default function GarfoClubApp() {
  // Stati Autenticazione e Ruolo
  const [session, setSession] = useState(null);
  const [userRole, setUserRole] = useState('client'); // 'client' | 'merchant' | 'partner'
  const [loading, setLoading] = useState(true);

  // Stati Navigazione e QR
  const [activeSubTab, setActiveSubTab] = useState('home');
  const [scannedTableId, setScannedTableId] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(true);

  // Stato Ristoratore con Memoria Permanente al Logout
  const [merchantProfile, setMerchantProfile] = useState({
    restaurantId: '',
    restaurantName: '',
    lastActiveTable: '1',
    savedSettings: {},
  });

  // 1. Recupero memoria permanente del ristoratore al mount
  useEffect(() => {
    try {
      const savedMerchant = localStorage.getItem(MERCHANT_STORAGE_KEY);
      if (savedMerchant) {
        setMerchantProfile(JSON.parse(savedMerchant));
      }
    } catch (err) {
      console.error('Errore lettura localStorage ristoratore:', err);
    }

    // Controllo parametri URL per eventuale QR scansionato (es. ?table=5)
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table');
    if (tableParam) {
      setScannedTableId(tableParam);
    }

    // Controllo sessione attiva Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user?.user_metadata?.role) {
        setUserRole(session.user.user_metadata.role);
      }
      setLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      if (currentSession?.user?.user_metadata?.role) {
        setUserRole(currentSession.user.user_metadata.role);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // 2. Aggiornamento sincronizzato memoria permanente ristoratore
  const updateMerchantMemory = (newData) => {
    setMerchantProfile((prev) => {
      const updated = { ...prev, ...newData };
      try {
        localStorage.setItem(MERCHANT_STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Errore salvataggio localStorage ristoratore:', err);
      }
      return updated;
    });
  };
  // Logout che preserva la memoria permanente del ristoratore
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    // Nota: NON rimuoviamo MERCHANT_STORAGE_KEY da localStorage
    // Così al prossimo accesso il ristoratore ritrova configurazioni e ID locale
  };

  // --- COMPONENTI MODULARI GARFOCLUB ---

  const InstallBanner = ({ onClose }) => (
    <div className="bg-amber-600 text-white px-4 py-2 flex justify-between items-center text-sm shadow">
      <span>📲 Installa <strong>GarfoClub</strong> sulla schermata Home per accesso rapido!</span>
      <button onClick={onClose} className="ml-4 font-bold underline">Chiudi</button>
    </div>
  );

  const SubTabs = ({ currentTab, onSelectTab, role }) => {
    const tabs = role === 'merchant'
      ? ['dashboard', 'qr-generator', 'chat']
      : ['home', 'chat', 'partner'];

    return (
      <div className="flex border-b border-gray-200 bg-white sticky top-0 z-10">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onSelectTab(tab)}
            className={`flex-1 py-3 text-center font-medium uppercase text-xs tracking-wider ${
              currentTab === tab
                ? 'border-b-2 border-amber-600 text-amber-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.replace('-', ' ')}
          </button>
        ))}
      </div>
    );
  };

  const ClientNoQrGate = ({ onSimulateScan }) => (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300 my-6">
      <h2 className="text-xl font-bold text-gray-800 mb-2">Nessun Tavolo Rilevato</h2>
      <p className="text-gray-600 text-sm mb-4">
        Inquadra il QR Code GarfoClub sul tavolo del ristorante per sbloccare il menu e la chat.
      </p>
      <button
        onClick={() => onSimulateScan('TAVOLO-01')}
        className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow hover:bg-amber-700"
      >
        Simula Scansione QR (Demo)
      </button>
    </div>
  );

  const ClientHome = ({ tableId }) => (
    <div className="p-4 space-y-4">
      <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
        <span className="text-xs font-bold uppercase text-amber-700">Connesso al tavolo</span>
        <h2 className="text-2xl font-extrabold text-gray-900">{tableId}</h2>
        <p className="text-sm text-gray-600 mt-1">Benvenuto su GarfoClub! Esplora le offerte o scrivi allo staff.</p>
      </div>
    </div>
  );

  const ChatBox = ({ tableId, role }) => {
    const [messages, setMessages] = useState([
      { id: 1, sender: 'staff', text: 'Ciao! Come possiamo aiutarti al tavolo?' },
    ]);
    const [input, setInput] = useState('');

    const sendMessage = (e) => {
      e.preventDefault();
      if (!input.trim()) return;
      setMessages([...messages, { id: Date.now(), sender: role, text: input }]);
      setInput('');
    };

    return (
      <div className="p-4 flex flex-col h-80 bg-white rounded-lg border border-gray-200">
        <div className="text-xs text-gray-400 mb-2">Chat live — Tavolo: {tableId || 'Generale'}</div>
        <div className="flex-1 overflow-y-auto space-y-2 mb-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`p-2 rounded-lg text-sm max-w-[80%] ${
                m.sender === role ? 'bg-amber-600 text-white ml-auto' : 'bg-gray-100 text-gray-800'
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Scrivi un messaggio..."
            className="flex-1 border rounded-lg px-3 py-2 text-sm"
          />
          <button type="submit" className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
            Invia
          </button>
        </form>
      </div>
    );
  };

  const MerchantPanel = ({ profile, onSaveMemory, onLogout }) => {
    const [tableNumber, setTableNumber] = useState(profile.lastActiveTable || '1');
    const qrUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/?table=${tableNumber}`
      : `https://garfoclub.app{tableNumber}`;

    return (
      <div className="p-4 space-y-6">
        <div className="flex justify-between items-center bg-gray-900 text-white p-4 rounded-xl">
          <div>
            <p className="text-xs text-gray-400">Area Ristoratore (Memoria Attiva)</p>
            <h2 className="text-lg font-bold">{profile.restaurantName || 'Il Mio Ristorante'}</h2>
          </div>
          <button
            onClick={onLogout}
            className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-2 rounded-lg font-semibold"
          >
            Logout (Mantieni Dati)
          </button>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Nome Locale (Salvato in memoria permanente):
            <input
              type="text"
              value={profile.restaurantName}
              onChange={(e) => onSaveMemory({ restaurantName: e.target.value })}
              placeholder="Es. Trattoria Da Mario"
              className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Genera QR Code per Tavolo N°:
            <input
              type="text"
              value={tableNumber}
              onChange={(e) => {
                setTableNumber(e.target.value);
                onSaveMemory({ lastActiveTable: e.target.value });
              }}
              className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </label>

          <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
            <QRCodeSVG value={qrUrl} size={160} level="H" includeMargin />
            <span className="text-xs text-gray-500 mt-2 break-all">{qrUrl}</span>
          </div>
        </div>
      </div>
    );
  };

  const PartnerPortal = () => (
    <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
      <h2 className="text-lg font-bold text-gray-900">Partner Portal GarfoClub</h2>
      <p className="text-sm text-gray-600">
        Gestisci affiliazioni, fornitori convenzionati e campagne promozionali sul network GarfoClub.
      </p>
    </div>
  );
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium">Caricamento GarfoClub...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900 flex flex-col max-w-md mx-auto shadow-xl">
      {/* Banner Installazione PWA */}
      {showInstallBanner && <InstallBanner onClose={() => setShowInstallBanner(false)} />}

      {/* Header + Selettore Rapido Ruolo */}
      <header className="bg-white px-4 py-3 border-b border-gray-200 flex justify-between items-center">
        <h1 className="text-xl font-black tracking-tight text-amber-600">GarfoClub</h1>
        <div className="flex gap-1">
          {['client', 'merchant', 'partner'].map((roleOption) => (
            <button
              key={roleOption}
              onClick={() => {
                setUserRole(roleOption);
                setActiveSubTab(roleOption === 'merchant' ? 'dashboard' : roleOption === 'partner' ? 'partner' : 'home');
              }}
              className={`px-2 py-1 rounded text-xs font-semibold capitalize ${
                userRole === roleOption ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {roleOption}
            </button>
          ))}
        </div>
      </header>

      {/* Navigazione SubTabs */}
      <SubTabs currentTab={activeSubTab} onSelectTab={setActiveSubTab} role={userRole} />

      {/* Corpo Centrale Dinamico */}
      <div className="flex-1 overflow-y-auto">
        {userRole === 'merchant' && (
          <>
            {activeSubTab === 'chat' ? (
              <div className="p-4">
                <ChatBox tableId={merchantProfile.lastActiveTable} role="merchant" />
              </div>
            ) : (
              <MerchantPanel
                profile={merchantProfile}
                onSaveMemory={updateMerchantMemory}
                onLogout={handleLogout}
              />
            )}
          </>
        )}

        {userRole === 'partner' && (
          <div className="p-4">
            <PartnerPortal />
          </div>
        )}

        {userRole === 'client' && (
          <div className="p-4">
            {!scannedTableId ? (
              <ClientNoQrGate onSimulateScan={(id) => setScannedTableId(id)} />
            ) : (
              <>
                {activeSubTab === 'home' && <ClientHome tableId={scannedTableId} />}
                {activeSubTab === 'chat' && <ChatBox tableId={scannedTableId} role="client" />}
                {activeSubTab === 'partner' && <PartnerPortal />}
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

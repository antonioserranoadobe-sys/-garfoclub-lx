'use client';
import React, { useState, useEffect } from 'react';
import { Store, Camera, MessageCircle, QrCode, Copy, HelpCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from './db';
import { QrScanner } from './Scanner';
import { MerchantForms, ChatBox } from './MerchantExtra';

export { ChatBox };
const SUPPORT_WA = '351920304228';

const openWa = (rawPhone, text) => {
  let num = (rawPhone || '').replace(/[^0-9]/g, '');
  if (num.startsWith('00')) num = num.slice(2);
  if (num.length === 9 && (num.startsWith('9') || num.startsWith('2'))) num = '351' + num;
  const proto = typeof window !== 'undefined' ? window.location.protocol : 'https:';
  window.open(`${proto}https://wa.me{num}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};

export function MerchantPanel({ restId, restName, reloadItems, setTab }) {
  const [clients, setClients] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [showTableQr, setShowTableQr] = useState(true);
  const [activeClient, setActiveClient] = useState(null);
  const [euro, setEuro] = useState('15');
  const [segFilter, setSegFilter] = useState('ALL');
  const [waText, setWaText] = useState(`Olá! Temos uma oferta especial no ${restName} para ti!`);

  const loadClients = async () => {
    const { data } = await supabase.from('clients').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (data) setClients(data);
  };
  useEffect(() => { loadClients(); }, [restId]);

  const handleScanCode = (code) => {
    setScanOpen(false);
    const found = clients.find(c => c.qr_code === code.trim());
    if (found) setActiveClient(found);
    else alert('Cliente não encontrado: ' + code);
  };

  const addPoints = async () => {
    if (!activeClient) return;
    const pts = Math.round(parseFloat(euro) || 0);
    const newPts = activeClient.points + pts;
    await supabase.from('clients').update({ points: newPts, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    setActiveClient({ ...activeClient, points: newPts }); loadClients();
    alert(`+${pts} pontos adicionados a ${activeClient.full_name}!`);
  };

  const addLunchStamp = async () => {
    if (!activeClient) return;
    const next = activeClient.lunch_stamps >= 5 ? 0 : activeClient.lunch_stamps + 1;
    await supabase.from('clients').update({ lunch_stamps: next, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    setActiveClient({ ...activeClient, lunch_stamps: next }); loadClients();
    alert(next === 0 ? '6º Almoço Grátis resgatado!' : `Carimbo almoço (${next}/5)!`);
  };

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const isWL = (restId || '').startsWith('wl-');
  const tableUrl = isWL ? `${baseUrl}/r/${encodeURIComponent(restId)}?name=${encodeURIComponent(restName)}` : `${baseUrl}/?r=${encodeURIComponent(restId)}&name=${encodeURIComponent(restName)}`;
  const staffUrl = `${baseUrl}/?r=${encodeURIComponent(restId)}&name=${encodeURIComponent(restName)}&staff=1`;
  const supportMsg = `Olá! Registei o restaurante "${restName}" no TheYep PRO e quero agendar os 15 min de formação.`;
  const todayMD = new Date().toISOString().slice(5, 10);
  const filtered = clients.filter(c => segFilter === 'BDAY' ? (c.birth_date && c.birth_date.slice(5, 10) === todayMD) : segFilter === 'ALL' ? true : (c.segments || []).includes(segFilter));

  return (
    <div className="stack">
      <div className="vip-card row-between" style={{ padding: 16 }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Store size={18}/> {restName}</strong>
        <button onClick={() => setShowTableQr(!showTableQr)} className="btn-qr"><QrCode size={14}/> {showTableQr ? 'Ocultar QR' : 'Ver QR'}</button>
      </div>
      <div className="card-box row-between" style={{ background: '#EFE6DD', border: '1px solid #E3CBB3', gap: 8 }}>
        <span style={{ fontSize: 12 }}><HelpCircle size={14} color="#C06C52" style={{ verticalAlign: 'middle' }}/> <strong>Formação 15 min:</strong> Ajuda na configuração?</span>
        <button type="button" onClick={() => openWa(SUPPORT_WA, supportMsg)} style={{ background: '#25D366', color: '#fff', padding: '7px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>WhatsApp</button>
      </div>
      {showTableQr && (
        <div className="stack">
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center', border: '2px dashed #C06C52' }}>
            <strong>1. QR Code Mesas & Redes Sociais {isWL ? '(White Label)' : '(TheYep)'}</strong>
            <div style={{ padding: 12, background: '#fff', borderRadius: 12 }}><QRCodeSVG value={tableUrl} size={160} fgColor="#1C2420" /></div>
            <button type="button" onClick={() => { navigator.clipboard.writeText(tableUrl); alert('Link copiado!'); }} className="btn-dark" style={{ fontSize: 12 }}><Copy size={13}/> Copiar Link Cliente</button>
          </div>
          <div className="vip-card stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <strong style={{ color: '#F6F7F4' }}>2. Passe QR Caixa — {restName}</strong>
            <div style={{ padding: 12, background: '#fff', borderRadius: 12 }}><QRCodeSVG value={staffUrl} size={160} fgColor="#355245" /></div>
            <span style={{ fontSize: 11, color: '#D5E2DC' }}>Guarda para abrir a caixa com PIN</span>
          </div>
        </div>
      )}
      <div className="card-box stack">
        <button onClick={() => setScanOpen(!scanOpen)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}><Camera size={16}/> {scanOpen ? 'Fechar Câmara' : 'Ler QR do Cliente'}</button>
        {scanOpen && <QrScanner onScan={handleScanCode} />}
        <select onChange={e => setActiveClient(clients.find(c => c.id === e.target.value))} value={activeClient?.id || ''}>
          <option value="">-- Selecionar cliente ({clients.length}) --</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.qr_code})</option>)}
        </select>
        {activeClient && (
          <div className="c-sage-light" style={{ padding: 12, borderRadius: 12 }}>
            <strong>{activeClient.full_name}</strong> — Pontos: <strong>{activeClient.points}</strong> | Almoços: <strong>{activeClient.lunch_stamps}/5</strong>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <input type="number" value={euro} onChange={e => setEuro(e.target.value)} style={{ width: 65, marginTop: 0 }} />
              <button onClick={addPoints} className="btn-dark">+ Pontos</button>
              <button onClick={addLunchStamp} className="btn-qr">+ Almoço</button>
            </div>
          </div>
        )}
      </div>
      <MerchantForms restId={restId} reloadItems={reloadItems} />
      <div className="card-box stack">
        <strong>WhatsApp Aniversários & Segmentos ({filtered.length})</strong>
        <select value={segFilter} onChange={e => setSegFilter(e.target.value)}>
          <option value="ALL">Todos os Clientes</option><option value="BDAY">🎂 Aniversários Hoje</option>
          <option value="Almoco">🥗 Almoço</option><option value="Aperitivo">🍷 Aperitivo</option><option value="Jantar">🍽️ Jantar</option>
        </select>
        <input type="text" value={waText} onChange={e => setWaText(e.target.value)} />
        {filtered.map(c => (
          <div key={c.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8 }}>
            <span style={{ fontSize: 13 }}><strong>{c.full_name}</strong> ({(c.segments||[]).join(', ')})</span>
            <button type="button" onClick={() => openWa(c.phone, waText)} style={{ background: '#25D366', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700 }}>WhatsApp</button>
          </div>
        ))}
      </div>
      <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> Abrir Chat</button>
    </div>
  );
}

'use client';
import React, { useState, useEffect } from 'react';
import { Store, Camera, Award, MessageCircle, Send, ArrowLeft, Utensils, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from './db';
import { QrScanner } from './Scanner';

export function MerchantPanel({ restId, restName, reloadItems, setTab }) {
  const [clients, setClients] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [showTableQr, setShowTableQr] = useState(false);
  const [activeClient, setActiveClient] = useState(null);
  const [euro, setEuro] = useState('15');
  const [segFilter, setSegFilter] = useState('ALL');
  const [waText, setWaText] = useState(`Olá! Temos uma oferta especial no ${restName} para ti!`);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [cat, setCat] = useState('offer');
  const [lPrice, setLPrice] = useState('11.90');
  const [lStart, setLStart] = useState('Sopa do dia, Salada mista');
  const [lMain, setLMain] = useState('Bacalhau à Brás, Frango Grelhado');
  const [lDrink, setLDrink] = useState('Água + Café');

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
    alert(next === 0 ? '6º Almoço Grátis resgatado! Cartão reiniciado.' : `Carimbo almoço adicionado (${next}/5)!`);
  };

  const saveLunchMenu = async (e) => {
    e.preventDefault();
    await supabase.from('items').delete().eq('category', 'lunch_today');
    await supabase.from('items').insert([{ restaurant_id: restId, title: 'Menu Almoço Executivo', description: `${lStart} | ${lMain} | ${lDrink}`, price: parseFloat(lPrice) || 11.90, category: 'lunch_today' }]);
    reloadItems(); alert('Menu Executivo atualizado!');
  };

  const addItem = async (e) => {
    e.preventDefault();
    await supabase.from('items').insert([{ restaurant_id: restId, title, description: desc, price: parseFloat(val) || 0, category: cat, points_required: parseInt(val) || 30 }]);
    setTitle(''); setDesc(''); setVal(''); reloadItems(); alert('Publicado!');
  };

  const tableUrl = `https://vercel.app{encodeURIComponent(restId)}&name=${encodeURIComponent(restName)}`;
  const todayMD = new Date().toISOString().slice(5, 10);
  const filtered = clients.filter(c => segFilter === 'BDAY' ? (c.birth_date && c.birth_date.slice(5, 10) === todayMD) : segFilter === 'ALL' ? true : (c.segments || []).includes(segFilter));

  return (
    <div className="stack">
      <div className="vip-card row-between" style={{ padding: 16 }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Store size={18}/> {restName}</strong>
        <button onClick={() => setShowTableQr(!showTableQr)} className="btn-qr"><QrCode size={14}/> QR Mesa</button>
      </div>

      {showTableQr && (
        <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center', border: '2px dashed #C06C52' }}>
          <strong>QR Code da Mesa — {restName}</strong>
          <p style={{ fontSize: 12, color: '#4A5550' }}>Faz print deste QR para imprimir e colocar nas mesas:</p>
          <div style={{ padding: 14, background: '#fff', borderRadius: 12 }}><QRCodeSVG value={tableUrl} size={180} fgColor="#1C2420" /></div>
          <span style={{ fontSize: 10, wordBreak: 'break-all', color: '#4A5550' }}>{tableUrl}</span>
        </div>
      )}

      <div className="card-box stack">
        <button onClick={() => setScanOpen(!scanOpen)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}><Camera size={16}/> {scanOpen ? 'Fechar Câmara' : 'Ler QR do Cliente'}</button>
        {scanOpen && <QrScanner onScan={handleScanCode} />}
        <select onChange={e => setActiveClient(clients.find(c => c.id === e.target.value))} value={activeClient?.id || ''}>
          <option value="">-- Ou selecionar cliente ({clients.length}) --</option>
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

      <form onSubmit={saveLunchMenu} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> Formula Menu Executivo Hoje</strong>
        <input type="number" step="0.01" placeholder="Preço €" value={lPrice} onChange={e => setLPrice(e.target.value)} />
        <input type="text" placeholder="Entradas" value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder="Pratos principais" value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder="Bebida & Café" value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <button type="submit" className="btn-dark">Atualizar Menu Almoço</button>
      </form>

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
            <a href={`https://wa.me{c.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(waText)}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>WhatsApp</a>
          </div>
        ))}
      </div>

      <form onSubmit={addItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> Nova Oferta / Prato / Bónus</strong>
        <select value={cat} onChange={e => setCat(e.target.value)}><option value="offer">Oferta</option><option value="menu">Prato Ementa</option><option value="bonus">Vale Desconto</option></select>
        <input type="text" placeholder="Título" value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder="Descrição" value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder="Valor € ou Pontos" value={val} onChange={e => setVal(e.target.value)} />}
        <button type="submit" className="btn-dark">Publicar</button>
      </form>
      <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> Abrir Chat</button>
    </div>
  );
}

export function ChatBox({ messages, onSend, role, onBack }) {
  const [msg, setMsg] = useState('');
  return (
    <div className="card-box stack" style={{ height: '70vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><button onClick={onBack} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><strong>Chat Direto</strong></div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map(m => <div key={m.id} style={{ alignSelf: m.is_merchant === (role === 'merchant') ? 'flex-end' : 'flex-start', background: m.is_merchant === (role === 'merchant') ? '#355245' : '#EFE6DD', color: m.is_merchant === (role === 'merchant') ? '#fff' : '#1C2420', padding: '8px 12px', borderRadius: 14, fontSize: 13 }}>{m.content}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Mensagem..." style={{ marginTop: 0 }} />

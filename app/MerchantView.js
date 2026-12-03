'use client';
import React, { useState, useEffect } from 'react';
import { Store, Camera, Award, MessageCircle, Send, ArrowLeft, Utensils } from 'lucide-react';
import { supabase } from './db';
import { QrScanner } from './Scanner';

export function MerchantPanel({ reloadItems, setTab }) {
  const [clients, setClients] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [activeClient, setActiveClient] = useState(null);
  const [euro, setEuro] = useState('15');
  const [segFilter, setSegFilter] = useState('ALL');
  const [waText, setWaText] = useState('Olá! Temos uma oferta especial no GarfoClub LX para ti!');

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [cat, setCat] = useState('offer');

  const [lPrice, setLPrice] = useState('11.90');
  const [lStart, setLStart] = useState('Sopa do dia, Salada mista');
  const [lMain, setLMain] = useState('Bacalhau à Brás, Frango Grelhado');
  const [lDrink, setLDrink] = useState('Água + Café');

  const loadClients = async () => {
    const { data } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
    if (data) setClients(data);
  };

  useEffect(() => { loadClients(); }, []);

  const handleScanCode = (code) => {
    setScanOpen(false);
    const found = clients.find(c => c.qr_code === code.trim());
    if (found) setActiveClient(found);
    else alert('Cliente non trovato: ' + code);
  };

  const addPoints = async () => {
    if (!activeClient) return;
    const pts = Math.round(parseFloat(euro) || 0);
    const newPts = activeClient.points + pts;
    await supabase.from('clients').update({ points: newPts, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    setActiveClient({ ...activeClient, points: newPts });
    loadClients();
    alert(`+${pts} punti aggiunti a ${activeClient.full_name}!`);
  };

  const addLunchStamp = async () => {
    if (!activeClient) return;
    const next = activeClient.lunch_stamps >= 5 ? 0 : activeClient.lunch_stamps + 1;
    await supabase.from('clients').update({ lunch_stamps: next, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    setActiveClient({ ...activeClient, lunch_stamps: next });
    loadClients();
    alert(next === 0 ? '6º Pranzo Gratis riscattato! Tessera azzerata.' : `Timbro pranzo aggiunto (${next}/5)!`);
  };

  const saveLunchMenu = async (e) => {
    e.preventDefault();
    await supabase.from('items').delete().eq('category', 'lunch_today');
    await supabase.from('items').insert([{ title: 'Menu Almoço Executivo', description: `${lStart} | ${lMain} | ${lDrink}`, price: parseFloat(lPrice) || 11.90, category: 'lunch_today' }]);
    reloadItems();
    alert('Menu Executivo aggiornato per tutti i clienti!');
  };

  const addItem = async (e) => {
    e.preventDefault();
    await supabase.from('items').insert([{ title, description: desc, price: parseFloat(val) || 0, category: cat, points_required: parseInt(val) || 30 }]);
    setTitle(''); setDesc(''); setVal('');
    reloadItems();
    alert('Pubblicato!');
  };

  const todayMD = new Date().toISOString().slice(5, 10);
  const filtered = clients.filter(c => {
    if (segFilter === 'BDAY') return c.birth_date && c.birth_date.slice(5, 10) === todayMD;
    if (segFilter === 'ALL') return true;
    return (c.segments || []).includes(segFilter);
  });

  return (
    <div className="stack">
      <div className="vip-card" style={{ padding: 16 }}><strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Store size={18}/> Pannello Ristoratore LX</strong></div>

      <div className="card-box stack">
        <button onClick={() => setScanOpen(!scanOpen)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}><Camera size={16}/> {scanOpen ? 'Chiudi Fotocamera' : 'Scansiona QR Cliente'}</button>
        {scanOpen && <QrScanner onScan={handleScanCode} />}
        <select onChange={e => setActiveClient(clients.find(c => c.id === e.target.value))} value={activeClient?.id || ''}>
          <option value="">-- Oppure seleziona cliente --</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.qr_code})</option>)}
        </select>
        {activeClient && (
          <div className="c-sage-light" style={{ padding: 12, borderRadius: 12 }}>
            <strong>{activeClient.full_name}</strong> — Punti: <strong>{activeClient.points}</strong> | Pranzi: <strong>{activeClient.lunch_stamps}/5</strong>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <input type="number" value={euro} onChange={e => setEuro(e.target.value)} style={{ width: 70, marginTop: 0 }} />
              <button onClick={addPoints} className="btn-dark">+ Punti (1€=1pt)</button>
              <button onClick={addLunchStamp} className="btn-qr">+ Timbro Pranzo</button>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={saveLunchMenu} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> Formula Menu Executivo Oggi</strong>
        <input type="number" step="0.01" placeholder="Prezzo €" value={lPrice} onChange={e => setLPrice(e.target.value)} />
        <input type="text" placeholder="Antipasti (es. Zuppa, Insalata)" value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder="Piatti principali (es. Bacalhau, Pollo)" value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder="Incluso (es. Acqua + Caffè)" value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <button type="submit" className="btn-dark">Aggiorna Menu Pranzo</button>
      </form>

      <div className="card-box stack">
        <strong>WhatsApp Compleanni & Segmenti ({filtered.length})</strong>
        <select value={segFilter} onChange={e => setSegFilter(e.target.value)}>
          <option value="ALL">Tutti i Clienti</option>
          <option value="BDAY">🎂 Compleanni di Oggi</option>
          <option value="Almoco">🥗 Clienti Pranzo</option>
          <option value="Aperitivo">🍷 Clienti Aperitivo</option>
          <option value="Jantar">🍽️ Clienti Cena</option>
        </select>
        <input type="text" value={waText} onChange={e => setWaText(e.target.value)} placeholder="Messaggio WhatsApp..." />
        {filtered.map(c => (
          <div key={c.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8 }}>
            <span style={{ fontSize: 13 }}><strong>{c.full_name}</strong> ({(c.segments||[]).join(', ')})</span>
            <a href={`https://wa.me{c.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(waText)}`} target="_blank" style={{ background: '#25D366', color: '#fff', padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>WhatsApp</a>
          </div>
        ))}
      </div>

      <form onSubmit={addItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> Nuova Offerta / Piatto / Bonus</strong>
        <select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="offer">Nuova Offerta</option><option value="menu">Nuovo Piatto Listino</option><option value="bonus">Nuovo Buono Sconto</option>
        </select>
        <input type="text" placeholder="Titolo" value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder="Descrizione" value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder={cat === 'menu' ? "Prezzo €" : "Punti richiesti"} value={val} onChange={e => setVal(e.target.value)} />}
        <button type="submit" className="btn-dark">Pubblica</button>
      </form>
      <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> Apri Chat</button>
    </div>
  );
}

export function ChatBox({ messages, onSend, role, onBack }) {
  const [msg, setMsg] = useState('');
  return (
    <div className="card-box stack" style={{ height: '70vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><button onClick={onBack} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><strong>Chat Diretta</strong></div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map(m => <div key={m.id} style={{ alignSelf: m.is_merchant === (role === 'merchant') ? 'flex-end' : 'flex-start', background: m.is_merchant === (role === 'merchant') ? '#355245' : '#EFE6DD', color: m.is_merchant === (role === 'merchant') ? '#fff' : '#1C2420', padding: '8px 12px', borderRadius: 14, fontSize: 13 }}>{m.content}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Messaggio..." style={{ marginTop: 0 }} />
        <button onClick={() => { if(msg.trim()){ onSend(msg); setMsg(''); } }} className="btn-qr"><Send size={16}/></button>
      </div>
    </div>
  );
}

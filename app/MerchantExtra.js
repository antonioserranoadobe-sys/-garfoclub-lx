'use client';
import React, { useState } from 'react';
import { Award, Send, ArrowLeft, Utensils } from 'lucide-react';
import { supabase } from './db';

export function MerchantForms({ restId, reloadItems }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [cat, setCat] = useState('offer');
  const [lPrice, setLPrice] = useState('11.90');
  const [lStart, setLStart] = useState('Sopa do dia, Salada mista');
  const [lMain, setLMain] = useState('Bacalhau à Brás, Frango Grelhado');
  const [lDrink, setLDrink] = useState('Água + Café');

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

  return (
    <div className="stack">
      <form onSubmit={saveLunchMenu} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> Formula Menu Executivo Hoje</strong>
        <input type="number" step="0.01" placeholder="Preço €" value={lPrice} onChange={e => setLPrice(e.target.value)} />
        <input type="text" placeholder="Entradas" value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder="Pratos principais" value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder="Bebida & Café" value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <button type="submit" className="btn-dark">Atualizar Menu Almoço</button>
      </form>
      <form onSubmit={addItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> Nova Oferta / Prato / Bónus</strong>
        <select value={cat} onChange={e => setCat(e.target.value)}><option value="offer">Oferta</option><option value="menu">Prato Ementa</option><option value="bonus">Vale Desconto</option></select>
        <input type="text" placeholder="Título" value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder="Descrição" value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder="Valor € ou Pontos" value={val} onChange={e => setVal(e.target.value)} />}
        <button type="submit" className="btn-dark">Publicar</button>
      </form>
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
        <button onClick={() => { if(msg.trim()){ onSend(msg); setMsg(''); } }} className="btn-qr"><Send size={16}/></button>
      </div>
    </div>
  );
}

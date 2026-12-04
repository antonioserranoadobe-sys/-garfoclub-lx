'use client';
import React, { useState, useEffect } from 'react';
import { Award, Send, ArrowLeft, Utensils, Trash2, Edit2, Eye } from 'lucide-react';
import { supabase } from './db';

export function MerchantForms({ restId, reloadItems }) {
  const [myItems, setMyItems] = useState([]);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [cat, setCat] = useState('aperitivo');
  const [lPrice, setLPrice] = useState('11.90');
  const [lStart, setLStart] = useState('Sopa do dia, Salada mista');
  const [lMain, setLMain] = useState('Bacalhau à Brás, Frango Grelhado, Bitoque');
  const [lDrink, setLDrink] = useState('Água + Café');

  const loadMyItems = async () => {
    if (!restId) return;
    const { data } = await supabase.from('items').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (data) setMyItems(data);
  };
  useEffect(() => { loadMyItems(); }, [restId]);

  const saveLunchMenu = async (e) => {
    e.preventDefault();
    const oldLunch = myItems.filter(i => i.category === 'lunch_today');
    for (const item of oldLunch) await supabase.from('items').delete().eq('id', item.id);
    await supabase.from('items').insert([{ restaurant_id: restId, title: 'Menu Almoço Executivo', description: `${lStart} | ${lMain} | ${lDrink}`, price: parseFloat(lPrice) || 11.90, category: 'lunch_today' }]);
    loadMyItems(); reloadItems(); alert('Menu Executivo guardado e publicado!');
  };

  const saveItem = async (e) => {
    e.preventDefault();
    if (editId) await supabase.from('items').delete().eq('id', editId);
    await supabase.from('items').insert([{ restaurant_id: restId, title, description: desc, price: parseFloat(val) || 0, category: cat, points_required: parseInt(val) || 30 }]);
    setEditId(null); setTitle(''); setDesc(''); setVal(''); loadMyItems(); reloadItems(); alert('Guardado!');
  };

  const startEdit = (it) => {
    setEditId(it.id); setCat(it.category); setTitle(it.title); setDesc(it.description || ''); setVal(String(it.price || it.points_required || ''));
  };

  const removeItem = async (id) => {
    await supabase.from('items').delete().eq('id', id);
    loadMyItems(); reloadItems();
  };

  return (
    <div className="stack">
      <form onSubmit={saveLunchMenu} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> 1. Menu Executivo (Almoço)</strong>
        <input type="number" step="0.01" placeholder="Preço €" value={lPrice} onChange={e => setLPrice(e.target.value)} />
        <input type="text" placeholder="Entradas" value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder="Pratos principais" value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder="Bebida & Café" value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <div style={{ background: '#F6F7F4', padding: 10, borderRadius: 10, fontSize: 12, border: '1px dashed #5C7F70' }}>
          <strong style={{ color: '#355245' }}><Eye size={13} style={{ verticalAlign: 'middle' }}/> Pré-visualização:</strong> Menu Executivo — <strong>{lPrice}€</strong>
          <div style={{ color: '#4A5550', fontSize: 11 }}>{lStart} • {lMain} • {lDrink}</div>
        </div>
        <button type="submit" className="btn-dark">Guardar & Publicar Almoço</button>
      </form>

      <form onSubmit={saveItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> {editId ? 'Editar Item' : '2. Adicionar Aperitivo / Jantar / Oferta'}</strong>
        <select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="aperitivo">🍷 Aperitivo</option>
          <option value="dinner">🍽️ Menu Jantar (Cena)</option>
          <option value="menu">📖 Prato Ementa Geral</option>
          <option value="offer">🏷️ Oferta Especial</option>
          <option value="bonus">🎁 Vale / Prémio Pontos</option>
        </select>
        <input type="text" placeholder="Nome (ex. Menu Jantar / Tábua Aperitivo / Prato)" value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder="Descrição (pratos incluídos, ingredientes...)" value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder={cat === 'bonus' ? 'Pontos necessários (ex. 50)' : 'Preço € (ex. 18.50)'} value={val} onChange={e => setVal(e.target.value)} />}
        {title && (
          <div style={{ background: '#F6F7F4', padding: 10, borderRadius: 10, fontSize: 12, border: '1px dashed #C06C52' }}>
            <strong style={{ color: '#C06C52' }}><Eye size={13} style={{ verticalAlign: 'middle' }}/> Pré-visualização:</strong> <strong>{title}</strong> {val ? `(${val}${cat === 'bonus' ? ' pts' : '€'})` : ''}<div style={{ color: '#4A5550', fontSize: 11 }}>{desc}</div>
          </div>
        )}
        <button type="submit" className="btn-dark">{editId ? 'Guardar Alterações' : 'Guardar & Publicar'}</button>
      </form>

      {myItems.length > 0 && (
        <div className="card-box stack">
          <strong>Publicados no Restaurante ({myItems.length})</strong>
          {myItems.map(it => (
            <div key={it.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8, gap: 8 }}>
              <div style={{ fontSize: 12 }}><strong>{it.title}</strong> [{it.category}] {it.price > 0 ? `— ${it.price}€` : ''}<div style={{ color: '#4A5550', fontSize: 11 }}>{it.description}</div></div>
              <div style={{ display: 'flex', gap: 6 }}>
                {it.category !== 'lunch_today' && <button type="button" onClick={() => startEdit(it)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 6 }}><Edit2 size={14}/></button>}
                <button type="button" onClick={() => removeItem(it.id)} style={{ padding: 6, background: '#FDE8E8', color: '#B91C1C', borderRadius: 6 }}><Trash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChatBox({ messages, onSend, role, onBack }) {
  const [msg, setMsg] = useState('');
  return (
    <div className="card-box stack" style={{ height: '70vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><button onClick={onBack} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><strong>Chat Direto</strong></div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {(messages || []).map(m => <div key={m.id} style={{ alignSelf: m.is_merchant === (role === 'merchant') ? 'flex-end' : 'flex-start', background: m.is_merchant === (role === 'merchant') ? '#355245' : '#EFE6DD', color: m.is_merchant === (role === 'merchant') ? '#fff' : '#1C2420', padding: '8px 12px', borderRadius: 14, fontSize: 13 }}>{m.content}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Mensagem..." style={{ marginTop: 0 }} />
        <button onClick={() => { if(msg.trim()){ onSend(msg); setMsg(''); } }} className="btn-qr"><Send size={16}/></button>
      </div>
    </div>
  );
}

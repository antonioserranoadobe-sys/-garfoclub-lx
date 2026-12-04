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
  const [cat, setCat] = useState('entradas');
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
        <input type="text" placeholder="Entradas (separadas por vírgula)" value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder="Pratos principais (separados por vírgula)" value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder="Bebida & Café" value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <button type="submit" className="btn-dark">Guardar & Publicar Almoço</button>
      </form>

      <form onSubmit={saveItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> {editId ? 'Editar Item' : '2. Adicionar Prato / Bebida / Oferta'}</strong>
        <select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="entradas">🥗 Entradas (Antipasti)</option>
          <option value="primi">🍝 Primeiros Pratos</option>
          <option value="secondi">🥩 Pratos Principais (Secondi)</option>
          <option value="contorni">🥔 Acompanhamentos (Contorni)</option>
          <option value="dessert">🍰 Sobremesas (Dessert)</option>
          <option value="aperitivo">🍸 Cocktails & Aperitivos</option>
          <option value="vino_bianco">🥂 Vinho Branco</option>
          <option value="vino_rosso">🍷 Vinho Tinto</option>
          <option value="dinner">🌙 Menu Jantar Completo</option>
          <option value="offer">🏷️ Oferta Especial</option>
          <option value="bonus">🎁 Vale / Prémio Pontos</option>
        </select>
        <input type="text" placeholder="Nome do prato ou bebida" value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder="Descrição (ingredientes, casta do vinho...)" value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder={cat === 'bonus' ? 'Pontos necessários (ex. 50)' : 'Preço € (ex. 14.50)'} value={val} onChange={e => setVal(e.target.value)} />}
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

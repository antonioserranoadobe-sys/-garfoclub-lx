'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Award, Send, ArrowLeft, Utensils, Trash2, Edit2, Eye } from 'lucide-react';
import { supabase } from './db';

const CAT_GROUPS = [
  { key: 'lunch_today', label: '🍽️ Menu Executivo (Almoço)' },
  { key: 'aperitivo', label: '🍸 Aperitivi & Cocktails' },
  { key: 'entradas', label: '🥗 Antipasti / Starters' },
  { key: 'primi', label: '🍝 Primi Piatti' },
  { key: 'secondi', label: '🥩 Secondi Piatti' },
  { key: 'contorni', label: '🥔 Contorni' },
  { key: 'dessert', label: '🍰 Dessert' },
  { key: 'vino_bianco', label: '🥂 Vini Bianchi' },
  { key: 'vino_rosso', label: '🍷 Vini Rossi' },
  { key: 'bibite', label: '🥤 Bibite & Acqua' },
  { key: 'dinner', label: '🌙 Menu Cena' },
  { key: 'offer', label: '🏷️ Oferta Especial' },
  { key: 'bonus', label: '🎁 Vale / Prémio Pontos' },
  { key: 'menu', label: '📖 Outros Pratos' }
];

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
  const editFormRef = useRef(null);

  const loadMyItems = async () => {
    if (!restId) return;
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('restaurant_id', restId)
      .order('created_at', { ascending: false });

    if (error) return;
    if (data) {
      setMyItems(data);
      const savedLunch = data.find(i => i.category === 'lunch_today');
      if (savedLunch) {
        if (savedLunch.price !== undefined && savedLunch.price !== null) setLPrice(String(savedLunch.price));
        if (savedLunch.description) {
          const parts = savedLunch.description.split('|').map(s => s.trim());
          if (parts[0]) setLStart(parts[0]);
          if (parts[1]) setLMain(parts[1]);
          if (parts[2]) setLDrink(parts[2]);
        }
      }
    }
  };
  useEffect(() => { loadMyItems(); }, [restId]);

  const saveLunchMenu = async (e) => {
    e.preventDefault();
    if (!restId) return alert('Erro: restaurante não identificado.');
    await supabase.from('items').delete().eq('restaurant_id', restId).eq('category', 'lunch_today');
    const { error } = await supabase.from('items').insert([{
      restaurant_id: restId,
      title: 'Menu Almoço Executivo',
      description: `${lStart} | ${lMain} | ${lDrink}`,
      price: parseFloat(lPrice) || 11.90,
      category: 'lunch_today'
    }]);
    if (error) return alert('Erro: ' + error.message);
    await loadMyItems();
    if (reloadItems) reloadItems();
    alert('Menu Executivo guardado e publicado!');
  };

  const saveItem = async (e) => {
    e.preventDefault();
    if (editId) await supabase.from('items').delete().eq('id', editId);
    await supabase.from('items').insert([{ restaurant_id: restId, title, description: desc, price: parseFloat(val) || 0, category: cat, points_required: parseInt(val) || 30 }]);
    setEditId(null); setTitle(''); setDesc(''); setVal(''); loadMyItems(); reloadItems(); alert('Guardado!');
  };

  const startEdit = (it) => {
    setEditId(it.id); setCat(it.category); setTitle(it.title); setDesc(it.description || '');
    setVal(String(it.price || it.points_required || ''));
    if (editFormRef.current) editFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const removeItem = async (id) => {
    await supabase.from('items').delete().eq('id', id);
    loadMyItems(); reloadItems();
  };

  const knownKeys = CAT_GROUPS.map(g => g.key);
  const uncategorizedItems = myItems.filter(it => !knownKeys.includes(it.category));
  return (
    <div className="stack">
      <form onSubmit={saveLunchMenu} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> 1. Menu Executivo (Almoço)</strong>
        <input type="number" step="0.01" placeholder="Preço €" value={lPrice} onChange={e => setLPrice(e.target.value)} />
        <input type="text" placeholder="Antipasti / Starters" value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder="Pratos principais" value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder="Bebida & Café" value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <button type="submit" className="btn-dark">Guardar & Publicar Almoço</button>
      </form>

      <form ref={editFormRef} onSubmit={saveItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> {editId ? 'Editar Item' : '2. Adicionar Prato / Bebida / Oferta'}</strong>
        <select value={cat} onChange={e => setCat(e.target.value)}>
          <option value="aperitivo">🍸 Aperitivi & Cocktails</option>
          <option value="entradas">🥗 Antipasti / Starters</option>
          <option value="primi">🍝 Primi Piatti</option>
          <option value="secondi">🥩 Secondi Piatti</option>
          <option value="contorni">🥔 Contorni</option>
          <option value="dessert">🍰 Dessert</option>
          <option value="vino_bianco">🥂 Vini Bianchi</option>
          <option value="vino_rosso">🍷 Vini Rossi</option>
          <option value="bibite">🥤 Bibite & Acqua</option>
          <option value="dinner">🌙 Menu Cena</option>
          <option value="offer">🏷️ Oferta Especial</option>
          <option value="bonus">🎁 Vale / Prémio Pontos</option>
        </select>
        <input type="text" placeholder="Nome" value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder="Descrição" value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder="Preço € ou Pontos" value={val} onChange={e => setVal(e.target.value)} />}
        {title && <div style={{ background: '#F6F7F4', padding: 10, borderRadius: 10, fontSize: 12, border: '1px dashed #C06C52' }}><Eye size={13} style={{ verticalAlign: 'middle' }}/> <strong>{title}</strong> {val ? `(${val})` : ''}</div>}
        <button type="submit" className="btn-dark">{editId ? 'Guardar Alterações' : 'Guardar & Publicar'}</button>
      </form>

      {myItems.length > 0 && (
        <div className="card-box stack">
          <strong>Publicados ({myItems.length})</strong>
          {CAT_GROUPS.filter(g => myItems.some(it => it.category === g.key)).map(g => (
            <div key={g.key} className="stack" style={{ marginTop: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#355245', background: '#EBF2EE', padding: '5px 8px', borderRadius: 6 }}>{g.label}</div>
              {myItems.filter(it => it.category === g.key).map(it => (
                <div key={it.id} className="row-between" style={{ borderBottom: '1px solid #eee', paddingBottom: 6, gap: 8 }}>
                  <div style={{ fontSize: 12 }}><strong>{it.title}</strong> {it.price > 0 ? `— ${it.price}€` : ''}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {it.category !== 'lunch_today' && <button type="button" onClick={() => startEdit(it)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 6 }}><Edit2 size={14}/></button>}
                    <button type="button" onClick={() => removeItem(it.id)} style={{ padding: 6, background: '#FDE8E8', color: '#B91C1C', borderRadius: 6 }}><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
          ))}
          {uncategorizedItems.length > 0 && (
            <div className="stack" style={{ marginTop: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#355245', background: '#EBF2EE', padding: '5px 8px', borderRadius: 6 }}>📌 Outros</div>
              {uncategorizedItems.map(it => (
                <div key={it.id} className="row-between" style={{ borderBottom: '1px solid #eee', paddingBottom: 6, gap: 8 }}>
                  <div style={{ fontSize: 12 }}><strong>{it.title}</strong> [{it.category}] {it.price > 0 ? `— ${it.price}€` : ''}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => startEdit(it)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 6 }}><Edit2 size={14}/></button>
                    <button type="button" onClick={() => removeItem(it.id)} style={{ padding: 6, background: '#FDE8E8', color: '#B91C1C', borderRadius: 6 }}><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ChatBox({ clientQr, restId, isMerchant, onBack }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const loadMsgs = async () => {
    const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: true });
    if (data) setMsgs(clientQr ? data.filter(m => m.client_qr === clientQr) : data);
  };
  useEffect(() => { loadMsgs(); }, [clientQr, restId]);
  const sendMsg = async () => {
    if (!text.trim()) return;
    await supabase.from('messages').insert([{ client_qr: clientQr || 'RESTAURANTE', content: text.trim(), is_merchant: !!isMerchant }]);
    setText(''); loadMsgs();
  };
  return (
    <div className="card-box stack" style={{ height: '70vh' }}>
      <div className="row-between"><button onClick={onBack} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><strong>Chat Direto</strong><button onClick={loadMsgs} style={{ fontSize: 11, padding: '4px 8px', background: '#E6ECE8', borderRadius: 6 }}>Atualizar</button></div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {msgs.length === 0 && <p style={{ fontSize: 12, color: '#4A5550', textAlign: 'center', marginTop: 20 }}>Ainda sem mensagens. Escreve abaixo!</p>}
        {msgs.map(m => <div key={m.id} style={{ alignSelf: m.is_merchant === !!isMerchant ? 'flex-end' : 'flex-start', background: m.is_merchant === !!isMerchant ? '#355245' : '#EFE6DD', color: m.is_merchant === !!isMerchant ? '#fff' : '#1C2420', padding: '8px 12px', borderRadius: 14, fontSize: 13 }}>{m.content}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="Escrever mensagem..." style={{ marginTop: 0 }} />
        <button onClick={sendMsg} className="btn-qr"><Send size={16}/></button>
      </div>
    </div>
  );
}

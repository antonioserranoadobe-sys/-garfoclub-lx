'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Utensils, PlusCircle, Pencil, Trash2, Send, ArrowLeft } from 'lucide-react';
import { supabase } from './db';
import { FULL_CAT_KEYS, getCatLabel, formatDishTitle } from './menuConfig';

const M_UI = {
  en: { lunchH: 'Executive Lunch Menu', price: 'Price (€)', starters: 'Starters', mains: 'Main Courses', drink: 'Drink & Coffee', saveLunch: 'Publish Lunch Menu', addH: 'Add / Edit Item', editH: 'Edit Item', cat: 'Category', title: 'Title', desc: 'Description', pts: 'Points Required', save: 'Save', update: 'Update', cancel: 'Cancel', listH: 'Published Items', delAsk: 'Delete item?', chatH: 'VIP Chat', msgPh: 'Write a message...', back: 'Back' },
  pt: { lunchH: 'Menu Almoço Executivo', price: 'Preço (€)', starters: 'Entradas', mains: 'Pratos Principais', drink: 'Bebida & Café', saveLunch: 'Publicar Menu Almoço', addH: 'Adicionar / Editar Artigo', editH: 'Editar Artigo', cat: 'Categoria', title: 'Título', desc: 'Descrição', pts: 'Pontos Necessários', save: 'Guardar', update: 'Atualizar', cancel: 'Cancelar', listH: 'Artigos Publicados', delAsk: 'Eliminar artigo?', chatH: 'Chat VIP', msgPh: 'Escreva uma mensagem...', back: 'Voltar' },
  it: { lunchH: 'Menu Pranzo (Executive)', price: 'Prezzo (€)', starters: 'Antipasti', mains: 'Piatti Principali', drink: 'Bevanda & Caffè', saveLunch: 'Pubblica Menu Pranzo', addH: 'Aggiungi / Modifica Articolo', editH: 'Modifica Articolo', cat: 'Categoria', title: 'Titolo', desc: 'Descrizione', pts: 'Punti Richiesti', save: 'Salva', update: 'Aggiorna', cancel: 'Annulla', listH: 'Articoli Pubblicati', delAsk: 'Eliminare articolo?', chatH: 'Chat VIP', msgPh: 'Scrivi un messaggio...', back: 'Indietro' },
  es: { lunchH: 'Menú Ejecutivo (Almuerzo)', price: 'Precio (€)', starters: 'Entrantes', mains: 'Platos Principales', drink: 'Bebida y Café', saveLunch: 'Publicar Menú Almuerzo', addH: 'Añadir / Editar Artículo', editH: 'Editar Artículo', cat: 'Categoría', title: 'Título', desc: 'Descripción', pts: 'Puntos Requeridos', save: 'Guardar', update: 'Actualizar', cancel: 'Cancelar', listH: 'Artículos Publicados', delAsk: '¿Eliminar artículo?', chatH: 'Chat VIP', msgPh: 'Escribe un mensaje...', back: 'Volver' },
  fr: { lunchH: 'Menu Déjeuner (Exécutif)', price: 'Prix (€)', starters: 'Entrées', mains: 'Plats Principaux', drink: 'Boisson & Café', saveLunch: 'Publier Menu Déjeuner', addH: 'Ajouter / Modifier Article', editH: 'Modifier Article', cat: 'Catégorie', title: 'Titre', desc: 'Description', pts: 'Points Requis', save: 'Enregistrer', update: 'Mettre à jour', cancel: 'Annuler', listH: 'Articles Publiés', delAsk: 'Supprimer article ?', chatH: 'Chat VIP', msgPh: 'Écrivez un message...', back: 'Retour' },
  de: { lunchH: 'Mittagsmenü (Executive)', price: 'Preis (€)', starters: 'Vorspeisen', mains: 'Hauptgerichte', drink: 'Getränk & Kaffee', saveLunch: 'Mittagsmenü veröffentlichen', addH: 'Artikel hinzufügen / bearbeiten', editH: 'Artikel bearbeiten', cat: 'Kategorie', title: 'Titel', desc: 'Beschreibung', pts: 'Punkte erforderlich', save: 'Speichern', update: 'Aktualisieren', cancel: 'Abbrechen', listH: 'Veröffentlichte Artikel', delAsk: 'Artikel löschen?', chatH: 'VIP Chat', msgPh: 'Nachricht schreiben...', back: 'Zurück' },
  pl: { lunchH: 'Menu Obiadowe (Executive)', price: 'Cena (€)', starters: 'Przystawki', mains: 'Dania Główne', drink: 'Napój i Kawa', saveLunch: 'Opublikuj Menu Obiadowe', addH: 'Dodaj / Edytuj Pozycję', editH: 'Edytuj Pozycję', cat: 'Kategoria', title: 'Tytuł', desc: 'Opis', pts: 'Wymagane Punkty', save: 'Zapisz', update: 'Zaktualizuj', cancel: 'Anuluj', listH: 'Opublikowane Pozycje', delAsk: 'Usunąć pozycję?', chatH: 'Czat VIP', msgPh: 'Napisz wiadomość...', back: 'Wróć' },
};

export function MerchantForms({ restId, reloadItems, lang = 'en' }) {
  const ui = M_UI[lang] || M_UI.en;
  const [lPrice, setLPrice] = useState('');
  const [lStart, setLStart] = useState('');
  const [lMain, setLMain] = useState('');
  const [lDrink, setLDrink] = useState('');

  const catOptions = [...FULL_CAT_KEYS.filter((k) => k !== 'secondi'), 'offer', 'bonus'];
  const [editId, setEditId] = useState(null);
  const [cat, setCat] = useState(catOptions[0]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [ptsReq, setPtsReq] = useState('');
  const [items, setItems] = useState([]);

  const loadList = async () => {
    if (!restId) return;
    const { data } = await supabase.from('items').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (data) {
      setItems(data);
      const lunch = data.find((x) => x.category === 'lunch_today');
      if (lunch) {
        setLPrice(String(lunch.price || ''));
        const p = (lunch.description || '').split('|').map((s) => s.trim());
        setLStart(p[0] || '');
        setLMain(p[1] || '');
        setLDrink(p[2] || '');
      }
    }
  };

  useEffect(() => {
    loadList();
  }, [restId]);

  const saveLunch = async (e) => {
    e.preventDefault();
    if (!restId) return;
    await supabase.from('items').delete().eq('restaurant_id', restId).eq('category', 'lunch_today');
    await supabase.from('items').insert([{
      restaurant_id: restId,
      category: 'lunch_today',
      title: formatDishTitle('', 'lunch_today', lang),
      description: `${lStart} | ${lMain} | ${lDrink}`,
      price: parseFloat(lPrice) || 0,
      points_required: 0,
    }]);
    await loadList();
    if (reloadItems) await reloadItems();
  };
  const resetForm = () => {
    setEditId(null);
    setCat(catOptions[0]);
    setTitle('');
    setDesc('');
    setPrice('');
    setPtsReq('');
  };

  const saveItem = async (e) => {
    e.preventDefault();
    if (!restId || !title.trim()) return;
    const payload = {
      restaurant_id: restId,
      category: cat,
      title: title.trim(),
      description: desc.trim(),
      price: parseFloat(price) || 0,
      points_required: parseInt(ptsReq, 10) || 0,
    };
    if (editId) {
      await supabase.from('items').update(payload).eq('id', editId);
    } else {
      await supabase.from('items').insert([payload]);
    }
    resetForm();
    await loadList();
    if (reloadItems) await reloadItems();
  };

  const onEdit = (it) => {
    setEditId(it.id);
    setCat(it.category === 'secondi' ? 'secondi_carne' : it.category);
    setTitle(it.title || '');
    setDesc(it.description || '');
    setPrice(it.price ? String(it.price) : '');
    setPtsReq(it.points_required ? String(it.points_required) : '');
  };

  const onDelete = async (id) => {
    if (!window.confirm(ui.delAsk)) return;
    await supabase.from('items').delete().eq('id', id);
    await loadList();
    if (reloadItems) await reloadItems();
  };

  const allGroups = [...FULL_CAT_KEYS, 'offer', 'bonus'];
  const listItems = items.filter((i) => i.category !== 'lunch_today');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <form onSubmit={saveLunch} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 15, color: '#f59e0b' }}>
          <Utensils size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          {ui.lunchH}
        </h3>
        <input className="input-dark" type="number" step="0.01" placeholder={ui.price} value={lPrice} onChange={(e) => setLPrice(e.target.value)} required />
        <input className="input-dark" placeholder={ui.starters} value={lStart} onChange={(e) => setLStart(e.target.value)} required />
        <input className="input-dark" placeholder={ui.mains} value={lMain} onChange={(e) => setLMain(e.target.value)} required />
        <input className="input-dark" placeholder={ui.drink} value={lDrink} onChange={(e) => setLDrink(e.target.value)} required />
        <button type="submit" className="btn-gold">{ui.saveLunch}</button>
      </form>

      <form onSubmit={saveItem} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>
            <PlusCircle size={15} style={{ marginRight: 6, verticalAlign: 'middle', color: '#f59e0b' }} />
            {editId ? ui.editH : ui.addH}
          </h3>
          {editId && (
            <button type="button" className="btn-ghost" onClick={resetForm} style={{ fontSize: 11, padding: '4px 8px' }}>
              {ui.cancel}
            </button>
          )}
        </div>
        <select className="input-dark" value={cat} onChange={(e) => setCat(e.target.value)}>
          {catOptions.map((k) => (
            <option key={k} value={k}>{getCatLabel(k, lang)}</option>
          ))}
        </select>
        <input className="input-dark" placeholder={ui.title} value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea className="input-dark" rows={2} placeholder={ui.desc} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input-dark" type="number" step="0.01" placeholder={ui.price} value={price} onChange={(e) => setPrice(e.target.value)} />
          <input className="input-dark" type="number" placeholder={ui.pts} value={ptsReq} onChange={(e) => setPtsReq(e.target.value)} />
        </div>
        <button type="submit" className="btn-gold">{editId ? ui.update : ui.save}</button>
      </form>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>{ui.listH}</h3>
        {allGroups.map((k) => {
          const group = listItems.filter((i) => i.category === k);
          if (group.length === 0) return null;
          return (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <small style={{ color: '#f59e0b', fontWeight: 800 }}>{getCatLabel(k, lang)}</small>
              {group.map((it) => (
                <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#18181b', padding: 10, borderRadius: 10 }}>
                  <div>
                    <strong style={{ fontSize: 13 }}>{formatDishTitle(it.title, it.category, lang)}</strong>
                    {Number(it.price) > 0 && <span style={{ marginLeft: 8, color: '#f59e0b', fontSize: 12 }}>€{Number(it.price).toFixed(2)}</span>}
                    {Number(it.points_required) > 0 && <span style={{ marginLeft: 8, color: '#22c55e', fontSize: 12 }}>{it.points_required} PTS</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn-ghost" onClick={() => onEdit(it)} style={{ padding: 6 }}><Pencil size={14} /></button>
                    <button type="button" className="btn-ghost" onClick={() => onDelete(it.id)} style={{ padding: 6 }}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ChatBox({ clientQr, restId, isMerchant = false, onBack, lang = 'en' }) {
  const ui = M_UI[lang] || M_UI.en;
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  const loadMsgs = async () => {
    if (!restId || !clientQr) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('restaurant_id', restId)
      .eq('client_qr', clientQr)
      .order('created_at', { ascending: true });
    if (data) {
      setMsgs(data);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  useEffect(() => {
    loadMsgs();
    const t = setInterval(loadMsgs, 4000);
    return () => clearInterval(t);
  }, [restId, clientQr]);

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!text.trim() || !restId || !clientQr) return;
    const msg = text.trim();
    setText('');
    await supabase.from('messages').insert([{
      restaurant_id: restId,
      client_qr: clientQr,
      sender: isMerchant ? 'merchant' : 'client',
      message: msg,
    }]);
    await loadMsgs();
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '70vh', padding: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottom: '1px solid #3f3f46' }}>
        {onBack ? (
          <button type="button" className="btn-ghost" onClick={onBack} style={{ padding: '4px 8px', fontSize: 12 }}>
            <ArrowLeft size={14} /> {ui.back}
          </button>
        ) : <span />}
        <strong style={{ fontSize: 14 }}>{ui.chatH}</strong>
        <small style={{ color: '#a1a1aa' }}>{clientQr}</small>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 0' }}>
        {msgs.map((m) => {
          const mine = isMerchant ? m.sender === 'merchant' : m.sender === 'client';
          return (
            <div key={m.id} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', background: mine ? '#f59e0b' : '#27272a', color: mine ? '#09090b' : '#fff', padding: '8px 12px', borderRadius: 12, maxWidth: '80%', fontSize: 13 }}>
              {m.message}
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={sendMsg} style={{ display: 'flex', gap: 8 }}>
        <input className="input-dark" value={text} onChange={(e) => setText(e.target.value)} placeholder={ui.msgPh} />
        <button type="submit" className="btn-gold" style={{ padding: '0 14px' }}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

'use client';
import {euro as formatPrice} from './format.mjs';
import { copy } from './links.mjs';
import React, { useState, useEffect, useRef } from 'react';
import { Utensils, Plus, Pencil, Trash2, Send, ArrowLeft, X } from 'lucide-react';
import { supabase } from './db';

const LUNCH_TITLE = {
  en: 'Executive Lunch Menu',
  pt: 'Menu Almoço Executivo',
  it: 'Menu Pranzo (Executive)',
  es: 'Menú Ejecutivo (Almuerzo)',
  fr: 'Menu Déjeuner (Exécutif)',
  de: 'Mittagsmenü (Executive)',
  pl: 'Menu Obiadowe (Executive)',
};

import {TakeawayFields,takeawayData,groupName,terms} from './TakeawayFields';
import {fulfil} from './Services';
const CATS = {
  takeaway:Object.fromEntries(Object.entries(fulfil).map(([lang,w])=>[lang,'🛍️ '+w[0]])),
  aperitivo: { en: '🍸 Aperitifs & Cocktails', pt: '🍸 Aperitivos & Cocktails', it: '🍸 Aperitivi & Cocktail', es: '🍸 Aperitivos y Cócteles', fr: '🍸 Apéritifs & Cocktails', de: '🍸 Aperitifs & Cocktails', pl: '🍸 Aperitify i Koktajle' },
  entradas: { en: '🥗 Starters', pt: '🥗 Entradas', it: '🥗 Antipasti', es: '🥗 Entrantes', fr: '🥗 Entrées', de: '🥗 Vorspeisen', pl: '🥗 Przystawki' },
  primi: { en: '🍝 First Courses', pt: '🍝 Primeiros Pratos', it: '🍝 Primi Piatti', es: '🍝 Primeros Platos', fr: '🍝 Premiers Plats', de: '🍝 Erste Gänge', pl: '🍝 Pierwsze Dania' },
  secondi_carne: { en: '🥩 Meat Main Courses', pt: '🥩 Pratos Principais de Carne', it: '🥩 Secondi Piatti di Carne', es: '🥩 Segundos Platos de Carne', fr: '🥩 Plats Principaux de Viande', de: '🥩 Fleischgerichte', pl: '🥩 Dania Główne Mięsne' },
  secondi_pesce: { en: '🐟 Fish Main Courses', pt: '🐟 Pratos Principais de Peixe', it: '🐟 Secondi Piatti di Pesce', es: '🐟 Segundos Platos de Pescado', fr: '🐟 Plats Principaux de Poisson', de: '🐟 Fischgerichte', pl: '🐟 Dania Główne Rybne' },
  secondi_veg: { en: '🥦 Vegetarian Main Courses', pt: '🥦 Pratos Principais Vegetarianos', it: '🥦 Secondi Piatti Vegetariani', es: '🥦 Segundos Platos Vegetarianos', fr: '🥦 Plats Principaux Végétariens', de: '🥦 Vegetarische Hauptgerichte', pl: '🥦 Dania Główne Wegetariańskie' },
  piatti_unici: { en: '🍲 One-Course Meals', pt: '🍲 Pratos Únicos', it: '🍲 Piatti Unici', es: '🍲 Platos Únicos', fr: '🍲 Plats Uniques', de: '🍲 Eintopf / Tellergerichte', pl: '🍲 Dania Jednogarnkowe' },
  secondi: { en: '🍽️ Main Courses', pt: '🍽️ Pratos Principais', it: '🍽️ Secondi Piatti', es: '🍽️ Segundos Platos', fr: '🍽️ Plats Principaux', de: '🍽️ Hauptgerichte', pl: '🍽️ Dania Główne' },
  contorni: { en: '🥔 Side Dishes', pt: '🥔 Acompanhamentos', it: '🥔 Contorni', es: '🥔 Guarniciones', fr: '🥔 Accompagnements', de: '🥔 Beilagen', pl: '🥔 Dodatki' },
  dessert: { en: '🍰 Desserts', pt: '🍰 Sobremesas', it: '🍰 Dessert', es: '🍰 Postres', fr: '🍰 Desserts', de: '🍰 Desserts', pl: '🍰 Desery' },
  liquori: { en: '🥃 Liqueurs', pt: '🥃 Licores', it: '🥃 Liquori', es: '🥃 Licores', fr: '🥃 Liqueurs', de: '🥃 Liköre', pl: '🥃 Likiery' },
  amari: { en: '🌿 Bitters & Digestifs', pt: '🌿 Amargos & Digestivos', it: '🌿 Amari', es: '🌿 Amargos y Digestivos', fr: '🌿 Amers & Digestifs', de: '🌿 Bitter & Digestifs', pl: '🌿 Gorzkie i Nalewki' },
  superalcolici: { en: '🍸 Spirits', pt: '🍸 Destilados', it: '🍸 Superalcolici', es: '🍸 Destilados', fr: '🍸 Spiritueux', de: '🍸 Spirituosen', pl: '🍸 Alkohole Mocne' },
  pane_extra: { en: '🥖 Bread & Extras', pt: '🥖 Pão & Extras', it: '🥖 Pane Extra', es: '🥖 Pan Extra', fr: '🥖 Pain & Suppléments', de: '🥖 Brot & Extras', pl: '🥖 Pieczywo i Dodatki' },
  vino_bianco: { en: '🥂 White Wines', pt: '🥂 Vinhos Brancos', it: '🥂 Vini Bianchi', es: '🥂 Vinos Blancos', fr: '🥂 Vins Blancs', de: '🥂 Weißweine', pl: '🥂 Wina Białe' },
  vino_rosso: { en: '🍷 Red Wines', pt: '🍷 Vinhos Tintos', it: '🍷 Vini Rossi', es: '🍷 Vinos Tintos', fr: '🍷 Vins Rouges', de: '🍷 Rotweine', pl: '🍷 Wina Czerwone' },
  birre: { en: '🍺 Beers', pt: '🍺 Cervejas', it: '🍺 Birre', es: '🍺 Cervezas', fr: '🍺 Bières', de: '🍺 Biere', pl: '🍺 Piwa' },
  bibite: { en: '🥤 Soft Drinks & Water', pt: '🥤 Bebidas & Água', it: '🥤 Bibite & Acqua', es: '🥤 Refrescos y Agua', fr: '🥤 Boissons & Eau', de: '🥤 Softdrinks & Wasser', pl: '🥤 Napoje i Woda' },
  dinner: { en: '🌙 Dinner Menu', pt: '🌙 Menu Jantar', it: '🌙 Menu Cena', es: '🌙 Menú Cena', fr: '🌙 Menu Dîner', de: '🌙 Abendmenü', pl: '🌙 Menu Kolacyjne' },
  offer: { en: '🔥 Special Offer', pt: '🔥 Oferta Especial', it: '🔥 Offerta Speciale', es: '🔥 Oferta Especial', fr: '🔥 Offre Spéciale', de: '🔥 Sonderangebot', pl: '🔥 Oferta Specjalna' },
  bonus: { en: '🎁 Points Reward', pt: '🎁 Prémio Pontos', it: '🎁 Premio Punti', es: '🎁 Premio Puntos', fr: '🎁 Récompense Points', de: '🎁 Punkteprämie', pl: '🎁 Nagroda Punktowa' },
  menu: { en: '🍴 Other Dishes', pt: '🍴 Outros Pratos', it: '🍴 Altri Piatti', es: '🍴 Otros Platos', fr: '🍴 Autres Plats', de: '🍴 Weitere Gerichte', pl: '🍴 Inne Dania' },
};

const TXT = {
  en: { s1: '1. Executive Lunch Menu', price: 'Price (€)', starters: 'Starters', mains: 'Main Courses', drink: 'Drink & Coffee', saveLunch: 'Save & Publish Lunch', s2: '2. Add Dish / Drink / Offer', editH: 'Edit Item', cancel: 'Cancel', name: 'Name', desc: 'Description', pricePts: 'Price € or Points', savePub: 'Save & Publish', update: 'Save Changes', pub: 'Published', delAsk: 'Delete?', openChat: 'Open Chat', back: 'Back', msgPh: 'Write message...' },
  pt: { s1: '1. Menu Almoço Executivo', price: 'Preço (€)', starters: 'Entradas', mains: 'Pratos Principais', drink: 'Bebida & Café', saveLunch: 'Guardar & Publicar Almoço', s2: '2. Adicionar Prato / Bebida / Oferta', editH: 'Editar Artigo', cancel: 'Cancelar', name: 'Nome', desc: 'Descrição', pricePts: 'Preço € ou Pontos', savePub: 'Guardar & Publicar', update: 'Guardar Alterações', pub: 'Publicados', delAsk: 'Eliminar?', openChat: 'Abrir Chat', back: 'Voltar', msgPh: 'Escrever mensagem...' },
  it: { s1: '1. Menu Pranzo (Executive)', price: 'Prezzo (€)', starters: 'Antipasti', mains: 'Piatti Principali', drink: 'Bevanda & Caffè', saveLunch: 'Salva & Pubblica Pranzo', s2: '2. Aggiungi Piatto / Bevanda / Offerta', editH: 'Modifica Articolo', cancel: 'Annulla', name: 'Nome', desc: 'Descrizione', pricePts: 'Prezzo € o Punti', savePub: 'Salva & Pubblica', update: 'Salva Modifiche', pub: 'Pubblicati', delAsk: 'Eliminare?', openChat: 'Apri Chat', back: 'Indietro', msgPh: 'Scrivi messaggio...' },
  es: { s1: '1. Menú Ejecutivo (Almuerzo)', price: 'Precio (€)', starters: 'Entrantes', mains: 'Platos Principales', drink: 'Bebida y Café', saveLunch: 'Guardar y Publicar Almuerzo', s2: '2. Añadir Plato / Bebida / Oferta', editH: 'Editar Artículo', cancel: 'Cancelar', name: 'Nombre', desc: 'Descripción', pricePts: 'Precio € o Puntos', savePub: 'Guardar y Publicar', update: 'Guardar Cambios', pub: 'Publicados', delAsk: '¿Eliminar?', openChat: 'Abrir Chat', back: 'Volver', msgPh: 'Escribir mensaje...' },
  fr: { s1: '1. Menu Déjeuner (Exécutif)', price: 'Prix (€)', starters: 'Entrées', mains: 'Plats Principaux', drink: 'Boisson & Café', saveLunch: 'Enregistrer & Publier Déjeuner', s2: '2. Ajouter Plat / Boisson / Offre', editH: 'Modifier Article', cancel: 'Annuler', name: 'Nom', desc: 'Description', pricePts: 'Prix € ou Points', savePub: 'Enregistrer & Publier', update: 'Enregistrer', pub: 'Publiés', delAsk: 'Supprimer ?', openChat: 'Ouvrir Chat', back: 'Retour', msgPh: 'Écrire un message...' },
  de: { s1: '1. Mittagsmenü (Executive)', price: 'Preis (€)', starters: 'Vorspeisen', mains: 'Hauptgerichte', drink: 'Getränk & Kaffee', saveLunch: 'Mittagsmenü speichern', s2: '2. Gericht / Getränk / Angebot hinzufügen', editH: 'Artikel bearbeiten', cancel: 'Abbrechen', name: 'Name', desc: 'Beschreibung', pricePts: 'Preis € oder Punkte', savePub: 'Speichern & Veröffentlichen', update: 'Änderungen speichern', pub: 'Veröffentlicht', delAsk: 'Löschen?', openChat: 'Chat öffnen', back: 'Zurück', msgPh: 'Nachricht schreiben...' },
  pl: { s1: '1. Menu Obiadowe (Executive)', price: 'Cena (€)', starters: 'Przystawki', mains: 'Dania Główne', drink: 'Napój i Kawa', saveLunch: 'Zapisz i Opublikuj Obiad', s2: '2. Dodaj Danie / Napój / Ofertę', editH: 'Edytuj Pozycję', cancel: 'Anuluj', name: 'Nazwa', desc: 'Opis', pricePts: 'Cena € lub Punkty', savePub: 'Zapisz i Opublikuj', update: 'Zapisz Zmiany', pub: 'Opublikowane', delAsk: 'Usunąć?', openChat: 'Otwórz Czat', back: 'Wróć', msgPh: 'Napisz wiadomość...' },
};

const formatLunchTitle = (title, cat, lang) => {
  if (cat === 'lunch_today' || Object.values(LUNCH_TITLE).includes(title)) {
    return LUNCH_TITLE[lang] || LUNCH_TITLE.en;
  }
  return title;
};

export function MerchantForms({ restId, reloadItems, lang = 'en' }) {
  const ui = TXT[lang] || TXT.en;
  const [items, setItems] = useState([]);
  const [lPrice, setLPrice] = useState('');
  const [lStart, setLStart] = useState('');
  const [lMain, setLMain] = useState('');
  const [lDrink, setLDrink] = useState('');

  const selectCats = Object.keys(CATS).filter((k) => k !== 'secondi');

  const [cat, setCat] = useState('aperitivo');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');

  const [editModalItem, setEditModalItem] = useState(null);
  const [editCat, setEditCat] = useState('aperitivo');
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editVal, setEditVal] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadList = async () => {
    if (!restId) return;
    const { data } = await supabase.from('items').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (Array.isArray(data)) {
      setItems(data);
      const lunch = data.find((x) => x.category === 'lunch_today');
      if (lunch) {
        setLPrice(String(lunch.price || '').replace('.', ','));
        const p = (lunch.description || '').split('|').map((s) => s.trim());
        setLStart(p[0] || '');
        setLMain(p[1] || '');
        setLDrink(p[2] || '');
      }
    }
  };

  useEffect(() => { loadList(); }, [restId]);
  const saveLunch = async (e) => {
    e.preventDefault();
    if (!restId) return;
    const numPrice = parseFloat(String(lPrice).replace(',', '.')) || 0;
    await supabase.from('items').delete().eq('restaurant_id', restId).eq('category', 'lunch_today');
    await supabase.from('items').insert([{
      restaurant_id: restId,
      category: 'lunch_today',
      title: LUNCH_TITLE[lang] || LUNCH_TITLE.en,
      description: `${lStart} | ${lMain} | ${lDrink}`,
      price: numPrice, points_required: 0,
    }]);
    await loadList();
    if (reloadItems) await reloadItems();
  };

  const saveNewItem = async (e) => {
    e.preventDefault();
    if (!restId || !title.trim()) return;
    const numVal = parseFloat(String(val).replace(',', '.')) || 0;
    const payload = {
      restaurant_id: restId,
      category: cat,
      ...(cat==='takeaway'?takeawayData(e.currentTarget):{}),
      title: title.trim(),
      description: desc.trim(),
      price: cat === 'bonus' ? 0 : numVal,
      points_required: cat === 'bonus' ? Math.round(numVal) : 0,
    };
    const {error}=await supabase.from('items').insert([payload]);
    if(error)return alert(copy[lang][8]);
    setTitle('');
    setDesc('');
    setVal('');
    await loadList();
    if (reloadItems) await reloadItems();
  };

  const openEditModal = (it) => {
    setEditModalItem(it);
    setEditCat(it.category === 'secondi' ? 'secondi_carne' : it.category);
    setEditTitle(it.title || '');
    setEditDesc(it.description || '');
    setEditVal(it.category === 'bonus' ? String(it.points_required || '') : String(it.price || ''));
  };

  const handleSaveModalEdit = async (e) => {
    e.preventDefault();
    if (!editModalItem || !editTitle.trim()) return;
    setSavingEdit(true);
    try {
      const numVal = parseFloat(String(editVal).replace(',', '.')) || 0;
      const isLunch = editModalItem.category === 'lunch_today';
      const payload = {
        category: isLunch ? 'lunch_today' : editCat,
        ...(!isLunch&&editCat==='takeaway'?takeawayData(e.currentTarget):{}),
        title: editTitle.trim(),
        description: editDesc.trim(),
        price: !isLunch && editCat === 'bonus' ? 0 : numVal,
        points_required: !isLunch && editCat === 'bonus' ? Math.round(numVal) : 0,
      };
      const {error}=await supabase.from('items').update(payload).eq('id', editModalItem.id);
      if(error)return alert(copy[lang][8]);
      setEditModalItem(null);
      await loadList();
      if (reloadItems) await reloadItems();
    } finally {
      setSavingEdit(false);
    }
  };

  const delItem = async (id) => {
    if (!confirm(ui.delAsk)) return;
    await supabase.from('items').delete().eq('id', id);
    await loadList();
    if (reloadItems) await reloadItems();
  };

  const lunchItem = items.find((x) => x.category === 'lunch_today');

  return (
    <div className="stack">
      <form onSubmit={saveLunch} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52" /> {ui.s1}</strong>
        <input type="text" placeholder={ui.price} value={lPrice} onChange={(e) => setLPrice(e.target.value)} required />
        <input type="text" placeholder={ui.starters} value={lStart} onChange={(e) => setLStart(e.target.value)} required />
        <input type="text" placeholder={ui.mains} value={lMain} onChange={(e) => setLMain(e.target.value)} required />
        <input type="text" placeholder={ui.drink} value={lDrink} onChange={(e) => setLDrink(e.target.value)} required />
        <button type="submit" className="btn-dark" style={{ width: '100%' }}>{ui.saveLunch}</button>
      </form>

      <form onSubmit={saveNewItem} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} color="#C06C52" /> {ui.s2}</strong>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          {selectCats.map((k) => <option key={k} value={k}>{CATS[k][lang] || CATS[k].en}</option>)}
        </select>
        {cat==='takeaway' && <TakeawayFields items={items} lang={lang}/>}
        <input type="text" placeholder={ui.name} value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="text" placeholder={ui.desc} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <input type="text" placeholder={ui.pricePts} value={val} onChange={(e) => setVal(e.target.value)} />
        <button type="submit" className="btn-dark" style={{ width: '100%' }}>{ui.savePub}</button>
      </form>

      <div className="card-box stack">
        <strong style={{ fontSize: 16 }}>{ui.pub} ({items.length})</strong>

        {lunchItem && (
          <div className="stack" style={{ gap: 6 }}>
            <div className="c-sage-light" style={{ padding: '6px 10px', borderRadius: 8, fontSize: 13, fontWeight: 700 }}>
              🍽️ {LUNCH_TITLE[lang] || LUNCH_TITLE.en}
            </div>
            <div className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid #eee' }}>
              <span style={{ fontSize: 13 }}><strong>{formatLunchTitle(lunchItem.title, 'lunch_today', lang)}</strong> — {formatPrice(lunchItem.price,lang)}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={() => openEditModal(lunchItem)} style={{ background: '#E0F2FE', color: '#0284C7', padding: 6, borderRadius: 8 }}><Pencil size={14} /></button>
                <button type="button" onClick={() => delItem(lunchItem.id)} style={{ background: '#FEE2E2', color: '#DC2626', padding: 6, borderRadius: 8 }}><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        )}

        {Object.keys(CATS).map((k) => {
          const group = items.filter((i) => i.category === k);
          if(k==='takeaway')group.sort((a,b)=>groupName(a.takeaway_group,lang).localeCompare(groupName(b.takeaway_group,lang)));
          if (group.length === 0) return null;
          return (
            <details key={k} className="menu-group">
              <summary>{CATS[k][lang] || CATS[k].en} <b>{group.length}</b></summary>
              {group.map((it) => (
                <div key={it.id} className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid #eee' }}>
                  <span style={{ fontSize: 13 }}>
                    {k==='takeaway' && <div>{groupName(it.takeaway_group,lang)}{it.alcoholic?' · '+terms[lang][2]:''}</div>}
                    <strong>{formatLunchTitle(it.title, it.category, lang)}</strong> — {it.category === 'bonus' ? `${it.points_required} pts` : formatPrice(it.price,lang)}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" onClick={() => openEditModal(it)} style={{ background: '#E0F2FE', color: '#0284C7', padding: 6, borderRadius: 8 }}><Pencil size={14} /></button>
                    <button type="button" onClick={() => delItem(it.id)} style={{ background: '#FEE2E2', color: '#DC2626', padding: 6, borderRadius: 8 }}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </details>
          );
        })}
      </div>

      {editModalItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.68)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 999,
          }}
        >
          <form
            onSubmit={handleSaveModalEdit}
            className="card-box stack"
            style={{ width: '100%', maxWidth: 400, maxHeight:'90dvh', overflowY:'auto', background: '#fff', boxShadow: '0 16px 40px rgba(0,0,0,0.35)' }}
          >
            <div className="row-between">
              <strong style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 6, color: '#1C2420' }}>
                <Pencil size={16} color="#0284C7" /> {ui.editH}
              </strong>
              <button
                type="button"
                onClick={() => setEditModalItem(null)}
                style={{ background: '#F3F4F6', padding: 6, borderRadius: 8, color: '#1C2420' }}
              >
                <X size={16} />
              </button>
            </div>

            {editModalItem.category !== 'lunch_today' && (
              <select value={editCat} onChange={(e) => setEditCat(e.target.value)} style={{ fontSize: 16 }}>
                {selectCats.map((k) => (
                  <option key={k} value={k}>
                    {CATS[k][lang] || CATS[k].en}
                  </option>
                ))}
              </select>
            )}

            {editModalItem.category!=='lunch_today' && editCat==='takeaway' && <TakeawayFields items={items} item={editModalItem} lang={lang}/>}
            <input
              type="text"
              placeholder={ui.name}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              style={{ fontSize: 16 }}
              required
            />
            <input
              type="text"
              placeholder={ui.desc}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              style={{ fontSize: 16 }}
            />
            <input
              type="text"
              placeholder={ui.pricePts}
              value={editVal}
              onChange={(e) => setEditVal(e.target.value)}
              style={{ fontSize: 16 }}
            />

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setEditModalItem(null)}
                style={{ flex: 1, padding: 12, borderRadius: 10, background: '#E5E7EB', color: '#1C2420', fontWeight: 700 }}
              >
                {ui.cancel}
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="btn-qr"
                style={{ flex: 2, padding: 12, justifyContent: 'center' }}
              >
                {ui.update}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
export function ChatBox({ clientQr, restId, restName = '', isMerchant = false, onBack, lang = 'en' }) {
  const ui = TXT[lang] || TXT.en;
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [activeQr, setActiveQr] = useState(clientQr || '');
  const [chatClients, setChatClients] = useState([]);
  const [resolvedRestName, setResolvedRestName] = useState(restName || '');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (clientQr) setActiveQr(clientQr);
  }, [clientQr]);

  useEffect(() => {
    if (restName) {
      setResolvedRestName(restName);
      return;
    }
    if (!isMerchant && restId) {
      supabase
        .from('restaurants')
        .select()
        .eq('id', restId)
        .maybeSingle()
        .then(({ data }) => {
          if (data?.name) setResolvedRestName(data.name);
        });
    }
  }, [isMerchant, restId, restName]);

  useEffect(() => {
    if (!isMerchant || !restId) return;
    (async () => {
      const { data: clList } = await supabase
        .from('clients')
        .select()
        .eq('restaurant_id', restId)
        .order('created_at', { ascending: false });

      if (Array.isArray(clList) && clList.length > 0) {
        setChatClients(clList);
        if (!activeQr) setActiveQr(clList[0].qr_code);
      }
    })();
  }, [isMerchant, restId, activeQr]);

  const loadMsgs = async () => {
    if (!restId || !activeQr) return;
    const { data } = await supabase
      .from('orders')
      .select()
      .eq('restaurant_id', restId)
      .order('created_at', { ascending: true });

    if (Array.isArray(data)) {
      const chatRows = data
        .filter((r) => r.client_qr === activeQr && (r.status === 'CHAT_CLIENT' || r.status === 'CHAT_MERCHANT'))
        .map((r) => ({
          id: r.id,
          sender: r.status === 'CHAT_MERCHANT' ? 'merchant' : 'client',
          message: r.item_title,
        }));

      setMsgs(chatRows);
      if (chatRows.length > prevCountRef.current) {
        prevCountRef.current = chatRows.length;
        setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  };

  useEffect(() => {
    if (!activeQr) return;
    loadMsgs();
    const timer = setInterval(loadMsgs, 4000);
    return () => clearInterval(timer);
  }, [restId, activeQr]);

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!text.trim() || !restId || !activeQr || sending) return;
    const msg = text.trim();
    setText('');
    setSending(true);

    const statusTag = isMerchant ? 'CHAT_MERCHANT' : 'CHAT_CLIENT';
    setMsgs((prev) => [...prev, { id: 'tmp-' + Date.now(), sender: isMerchant ? 'merchant' : 'client', message: msg }]);

    const {error}=await supabase
      .from('orders')
      .insert([{
        restaurant_id: restId,
        client_qr: activeQr,
        item_title: msg,
        price: 0,
        status: statusTag,
      }])
      .select()
      .single();

    setSending(false);
    if(error) {
      setText(msg);
      setMsgs(prev=>prev.filter(m=>!String(m.id).startsWith('tmp-')));
      alert(copy[lang][8]);
    }
    await loadMsgs();
  };

  const activeClientObj = chatClients.find((c) => c.qr_code === activeQr);
  const headerTitle = isMerchant
    ? (activeClientObj?.full_name || 'Chat')
    : (resolvedRestName ? `Chat — ${resolvedRestName}` : 'Chat');

  return (
    <div className="card-box stack" style={{ minHeight: 300, maxHeight: '65dvh', display: 'flex', flexDirection: 'column' }}>
      <div className="row-between" style={{ borderBottom: '1px solid #eee', paddingBottom: 8, gap: 8 }}>
        <button type="button" onClick={() => onBack && onBack()} style={{ fontSize: 12, fontWeight: 700 }}>
          <ArrowLeft size={14} style={{ verticalAlign: 'middle' }} /> {ui.back}
        </button>
        {isMerchant && chatClients.length > 1 ? (
          <select value={activeQr} onChange={(e) => { prevCountRef.current = 0; setActiveQr(e.target.value); }} style={{ fontSize: 12, padding: '4px 8px', borderRadius: 8 }}>
            {chatClients.map((c) => (
              <option key={c.qr_code} value={c.qr_code}>
                {c.full_name || c.qr_code}
              </option>
            ))}
          </select>
        ) : (
          <strong style={{ fontSize: 14 }}>{headerTitle}</strong>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, padding: '8px 0' }}>
        {msgs.map((m) => {
          const isMine = (isMerchant && m.sender === 'merchant') || (!isMerchant && m.sender === 'client');
          return (
            <div
              key={m.id}
              style={{
                alignSelf: isMine ? 'flex-end' : 'flex-start',
                background: isMine ? '#1C2420' : '#F3F4F6',
                color: isMine ? '#fff' : '#1C2420',
                padding: '8px 12px',
                borderRadius: 12,
                maxWidth: '80%',
                fontSize: 14,
              }}
            >
              {m.message}
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={sendMsg} style={{ display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid #eee' }}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={ui.msgPh}
          style={{ flex: 1, fontSize: 16 }}
        />
        <button type="submit" disabled={sending} className="btn-qr" style={{ padding: '10px 14px' }}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

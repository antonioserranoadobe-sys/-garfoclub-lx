'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Award, Send, ArrowLeft, Utensils, Trash2, Edit2, Eye } from 'lucide-react';
import { supabase } from './db';

const ME_TEXT = {
  en: {
    lunchTitle: '1. Executive Lunch Menu', pricePh: 'Price €', startPh: 'Starters', mainPh: 'Main courses', drinkPh: 'Drink & Coffee',
    saveLunch: 'Save & Publish Lunch', lunchSaved: 'Executive Menu saved and published!',
    editItem: 'Edit Item', addItem: '2. Add Dish / Drink / Offer',
    namePh: 'Name', descPh: 'Description', valPh: 'Price € or Points',
    saveChanges: 'Save Changes', savePub: 'Save & Publish', savedAlert: 'Saved!',
    published: 'Published', other: 'Other',
    chatTitle: 'Direct Chat', refresh: 'Refresh', noMsgs: 'No messages yet. Write below!', writePh: 'Write message...',
    cats: {
      lunch_today: '🍽️ Executive Lunch Menu', aperitivo: '🍸 Aperitifs & Cocktails', entradas: '🥗 Starters',
      primi: '🍝 First Courses', secondi: '🥩 Main Courses', contorni: '🥔 Side Dishes', dessert: '🍰 Desserts',
      vino_bianco: '🥂 White Wines', vino_rosso: '🍷 Red Wines', bibite: '🥤 Soft Drinks & Water',
      dinner: '🌙 Dinner Menu', offer: '🏷️ Special Offer', bonus: '🎁 Voucher / Points Reward', menu: '📖 Other Dishes'
    }
  },
  pt: {
    lunchTitle: '1. Menu Executivo (Almoço)', pricePh: 'Preço €', startPh: 'Entradas / Starters', mainPh: 'Pratos principais', drinkPh: 'Bebida & Café',
    saveLunch: 'Guardar & Publicar Almoço', lunchSaved: 'Menu Executivo guardado e publicado!',
    editItem: 'Editar Item', addItem: '2. Adicionar Prato / Bebida / Oferta',
    namePh: 'Nome', descPh: 'Descrição', valPh: 'Preço € ou Pontos',
    saveChanges: 'Guardar Alterações', savePub: 'Guardar & Publicar', savedAlert: 'Guardado!',
    published: 'Publicados', other: 'Outros',
    chatTitle: 'Chat Direto', refresh: 'Atualizar', noMsgs: 'Ainda sem mensagens. Escreve abaixo!', writePh: 'Escrever mensagem...',
    cats: {
      lunch_today: '🍽️ Menu Executivo (Almoço)', aperitivo: '🍸 Aperitivos & Cocktails', entradas: '🥗 Entradas / Starters',
      primi: '🍝 Primeiros Pratos', secondi: '🥩 Pratos Principais', contorni: '🥔 Acompanhamentos', dessert: '🍰 Sobremesas',
      vino_bianco: '🥂 Vinhos Brancos', vino_rosso: '🍷 Vinhos Tintos', bibite: '🥤 Bebidas & Água',
      dinner: '🌙 Menu Jantar', offer: '🏷️ Oferta Especial', bonus: '🎁 Vale / Prémio Pontos', menu: '📖 Outros Pratos'
    }
  },
  it: {
    lunchTitle: '1. Menu Pranzo (Executive)', pricePh: 'Prezzo €', startPh: 'Antipasti', mainPh: 'Primi / Secondi', drinkPh: 'Bevanda & Caffè',
    saveLunch: 'Salva & Pubblica Pranzo', lunchSaved: 'Menu Pranzo salvato e pubblicato!',
    editItem: 'Modifica Articolo', addItem: '2. Aggiungi Piatto / Bevanda / Offerta',
    namePh: 'Nome', descPh: 'Descrizione', valPh: 'Prezzo € o Punti',
    saveChanges: 'Salva Modifiche', savePub: 'Salva & Pubblica', savedAlert: 'Salvato!',
    published: 'Pubblicati', other: 'Altri',
    chatTitle: 'Chat Diretta', refresh: 'Aggiorna', noMsgs: 'Nessun messaggio. Scrivi qui sotto!', writePh: 'Scrivi messaggio...',
    cats: {
      lunch_today: '🍽️ Menu Pranzo (Executive)', aperitivo: '🍸 Aperitivi & Cocktail', entradas: '🥗 Antipasti',
      primi: '🍝 Primi Piatti', secondi: '🥩 Secondi Piatti', contorni: '🥔 Contorni', dessert: '🍰 Dessert',
      vino_bianco: '🥂 Vini Bianchi', vino_rosso: '🍷 Vini Rossi', bibite: '🥤 Bibite & Acqua',
      dinner: '🌙 Menu Cena', offer: '🏷️ Offerta Speciale', bonus: '🎁 Buono / Premio Punti', menu: '📖 Altri Piatti'
    }
  },
  es: {
    lunchTitle: '1. Menú Ejecutivo (Almuerzo)', pricePh: 'Precio €', startPh: 'Entrantes', mainPh: 'Platos principales', drinkPh: 'Bebida y Café',
    saveLunch: 'Guardar y Publicar Almuerzo', lunchSaved: '¡Menú Ejecutivo guardado y publicado!',
    editItem: 'Editar Artículo', addItem: '2. Añadir Plato / Bebida / Oferta',
    namePh: 'Nombre', descPh: 'Descripción', valPh: 'Precio € o Puntos',
    saveChanges: 'Guardar Cambios', savePub: 'Guardar y Publicar', savedAlert: '¡Guardado!',
    published: 'Publicados', other: 'Otros',
    chatTitle: 'Chat Directo', refresh: 'Actualizar', noMsgs: 'Aún sin mensajes. ¡Escribe abajo!', writePh: 'Escribir mensaje...',
    cats: {
      lunch_today: '🍽️ Menú Ejecutivo (Almuerzo)', aperitivo: '🍸 Aperitivos y Cócteles', entradas: '🥗 Entrantes',
      primi: '🍝 Primeros Platos', secondi: '🥩 Segundos Platos', contorni: '🥔 Guarniciones', dessert: '🍰 Postres',
      vino_bianco: '🥂 Vinos Blancos', vino_rosso: '🍷 Vinos Tintos', bibite: '🥤 Refrescos y Agua',
      dinner: '🌙 Menú Cena', offer: '🏷️ Oferta Especial', bonus: '🎁 Vale / Premio Puntos', menu: '📖 Otros Platos'
    }
  },
  fr: {
    lunchTitle: '1. Menu Déjeuner (Exécutif)', pricePh: 'Prix €', startPh: 'Entrées', mainPh: 'Plats principaux', drinkPh: 'Boisson & Café',
    saveLunch: 'Enregistrer & Publier', lunchSaved: 'Menu Déjeuner enregistré et publié !',
    editItem: 'Modifier Article', addItem: '2. Ajouter Plat / Boisson / Offre',
    namePh: 'Nom', descPh: 'Description', valPh: 'Prix € ou Points',
    saveChanges: 'Enregistrer', savePub: 'Enregistrer & Publier', savedAlert: 'Enregistré !',
    published: 'Publiés', other: 'Autres',
    chatTitle: 'Chat Direct', refresh: 'Actualiser', noMsgs: 'Aucun message. Écrivez ci-dessous !', writePh: 'Écrire un message...',
    cats: {
      lunch_today: '🍽️ Menu Déjeuner (Exécutif)', aperitivo: '🍸 Apéritifs & Cocktails', entradas: '🥗 Entrées',
      primi: '🍝 Premiers Plats', secondi: '🥩 Plats Principaux', contorni: '🥔 Accompagnements', dessert: '🍰 Desserts',
      vino_bianco: '🥂 Vins Blancs', vino_rosso: '🍷 Vins Rouges', bibite: '🥤 Boissons & Eau',
      dinner: '🌙 Menu Dîner', offer: '🏷️ Offre Spéciale', bonus: '🎁 Bon / Récompense Points', menu: '📖 Autres Plats'
    }
  },
  de: {
    lunchTitle: '1. Mittagsmenü (Executive)', pricePh: 'Preis €', startPh: 'Vorspeisen', mainPh: 'Hauptgerichte', drinkPh: 'Getränk & Kaffee',
    saveLunch: 'Speichern & Veröffentlichen', lunchSaved: 'Mittagsmenü gespeichert und veröffentlicht!',
    editItem: 'Artikel bearbeiten', addItem: '2. Gericht / Getränk / Angebot hinzufügen',
    namePh: 'Name', descPh: 'Beschreibung', valPh: 'Preis € oder Punkte',
    saveChanges: 'Änderungen speichern', savePub: 'Speichern & Veröffentlichen', savedAlert: 'Gespeichert!',
    published: 'Veröffentlicht', other: 'Sonstige',
    chatTitle: 'Direkt-Chat', refresh: 'Aktualisieren', noMsgs: 'Noch keine Nachrichten. Schreib unten!', writePh: 'Nachricht schreiben...',
    cats: {
      lunch_today: '🍽️ Mittagsmenü (Executive)', aperitivo: '🍸 Aperitifs & Cocktails', entradas: '🥗 Vorspeisen',
      primi: '🍝 Erste Gänge', secondi: '🥩 Hauptgerichte', contorni: '🥔 Beilagen', dessert: '🍰 Desserts',
      vino_bianco: '🥂 Weißweine', vino_rosso: '🍷 Rotweine', bibite: '🥤 Getränke & Wasser',
      dinner: '🌙 Abendmenü', offer: '🏷️ Sonderangebot', bonus: '🎁 Gutschein / Punkteprämie', menu: '📖 Weitere Gerichte'
    }
  },
  pl: {
    lunchTitle: '1. Menu Obiadowe (Executive)', pricePh: 'Cena €', startPh: 'Przystawki', mainPh: 'Dania główne', drinkPh: 'Napój i Kawa',
    saveLunch: 'Zapisz i Opublikuj', lunchSaved: 'Menu obiadowe zapisane i opublikowane!',
    editItem: 'Edytuj Pozycję', addItem: '2. Dodaj Danie / Napój / Ofertę',
    namePh: 'Nazwa', descPh: 'Opis', valPh: 'Cena € lub Punkty',
    saveChanges: 'Zapisz Zmiany', savePub: 'Zapisz i Opublikuj', savedAlert: 'Zapisano!',
    published: 'Opublikowane', other: 'Inne',
    chatTitle: 'Czat Bezpośredni', refresh: 'Odśwież', noMsgs: 'Brak wiadomości. Napisz poniżej!', writePh: 'Napisz wiadomość...',
    cats: {
      lunch_today: '🍽️ Menu Obiadowe (Executive)', aperitivo: '🍸 Aperitify i Koktajle', entradas: '🥗 Przystawki',
      primi: '🍝 Pierwsze Dania', secondi: '🥩 Dania Główne', contorni: '🥔 Dodatki', dessert: '🍰 Desery',
      vino_bianco: '🥂 Wina Białe', vino_rosso: '🍷 Wina Czerwone', bibite: '🥤 Napoje i Woda',
      dinner: '🌙 Menu Kolacyjne', offer: '🏷️ Oferta Specjalna', bonus: '🎁 Bon / Nagroda Punktowa', menu: '📖 Inne Dania'
    }
  }
};

const CAT_ORDER = ['lunch_today', 'aperitivo', 'entradas', 'primi', 'secondi', 'contorni', 'dessert', 'vino_bianco', 'vino_rosso', 'bibite', 'dinner', 'offer', 'bonus', 'menu'];
const SELECT_CATS = ['aperitivo', 'entradas', 'primi', 'secondi', 'contorni', 'dessert', 'vino_bianco', 'vino_rosso', 'bibite', 'dinner', 'offer', 'bonus'];
export function MerchantForms({ restId, reloadItems, lang = 'en' }) {
  const t = ME_TEXT[lang] || ME_TEXT.en;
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
    const { data, error } = await supabase.from('items').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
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
    if (!restId) return alert('Error: missing restaurant ID');
    const oldLunch = myItems.filter(i => i.category === 'lunch_today');
    for (const item of oldLunch) {
      await supabase.from('items').delete().eq('id', item.id);
    }
    const { error } = await supabase.from('items').insert([{
      restaurant_id: restId, title: 'Menu Almoço Executivo',
      description: `${lStart} | ${lMain} | ${lDrink}`, price: parseFloat(lPrice) || 11.90, category: 'lunch_today'
    }]);
    if (error) return alert('Error: ' + error.message);
    await loadMyItems();
    if (reloadItems) reloadItems();
    alert(t.lunchSaved);
  };

  const saveItem = async (e) => {
    e.preventDefault();
    if (editId) await supabase.from('items').delete().eq('id', editId);
    await supabase.from('items').insert([{ restaurant_id: restId, title, description: desc, price: parseFloat(val) || 0, category: cat, points_required: parseInt(val) || 30 }]);
    setEditId(null); setTitle(''); setDesc(''); setVal(''); loadMyItems(); reloadItems(); alert(t.savedAlert);
  };

  const cancelEdit = () => {
    setEditId(null); setTitle(''); setDesc(''); setVal(''); setCat('aperitivo');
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

  const uncategorizedItems = myItems.filter(it => !CAT_ORDER.includes(it.category));

  return (
    <div className="stack">
      <form onSubmit={saveLunchMenu} className="card-box stack">
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> {t.lunchTitle}</strong>
        <input type="number" step="0.01" placeholder={t.pricePh} value={lPrice} onChange={e => setLPrice(e.target.value)} />
        <input type="text" placeholder={t.startPh} value={lStart} onChange={e => setLStart(e.target.value)} />
        <input type="text" placeholder={t.mainPh} value={lMain} onChange={e => setLMain(e.target.value)} />
        <input type="text" placeholder={t.drinkPh} value={lDrink} onChange={e => setLDrink(e.target.value)} />
        <button type="submit" className="btn-dark">{t.saveLunch}</button>
      </form>

      <form ref={editFormRef} onSubmit={saveItem} className="card-box stack">
        <div className="row-between">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={16} color="#C06C52"/> {editId ? t.editItem : t.addItem}</strong>
          {editId && (
            <button type="button" onClick={cancelEdit} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 8px', background: '#E6ECE8', borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
              <ArrowLeft size={14}/> Back
            </button>
          )}
        </div>
        <select value={cat} onChange={e => setCat(e.target.value)}>
          {SELECT_CATS.map(k => <option key={k} value={k}>{t.cats[k]}</option>)}
        </select>
        <input type="text" placeholder={t.namePh} value={title} onChange={e => setTitle(e.target.value)} required />
        <input type="text" placeholder={t.descPh} value={desc} onChange={e => setDesc(e.target.value)} />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder={t.valPh} value={val} onChange={e => setVal(e.target.value)} />}
        {title && <div style={{ background: '#F6F7F4', padding: 10, borderRadius: 10, fontSize: 12, border: '1px dashed #C06C52' }}><Eye size={13} style={{ verticalAlign: 'middle' }}/> <strong>{title}</strong> {val ? `(${val})` : ''}</div>}
        <button type="submit" className="btn-dark">{editId ? t.saveChanges : t.savePub}</button>
      </form>

      {myItems.length > 0 && (
        <div className="card-box stack">
          <strong>{t.published} ({myItems.length})</strong>
          {CAT_ORDER.filter(k => myItems.some(it => it.category === k)).map(k => (
            <div key={k} className="stack" style={{ marginTop: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#355245', background: '#EBF2EE', padding: '5px 8px', borderRadius: 6 }}>{t.cats[k]}</div>
              {myItems.filter(it => it.category === k).map(it => (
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
              <div style={{ fontSize: 12, fontWeight: 700, color: '#355245', background: '#EBF2EE', padding: '5px 8px', borderRadius: 6 }}>📌 {t.other}</div>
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

export function ChatBox({ clientQr, restId, isMerchant, onBack, lang = 'en' }) {
  const t = ME_TEXT[lang] || ME_TEXT.en;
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
      <div className="row-between"><button onClick={onBack} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><strong>{t.chatTitle}</strong><button onClick={loadMsgs} style={{ fontSize: 11, padding: '4px 8px', background: '#E6ECE8', borderRadius: 6 }}>{t.refresh}</button></div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {msgs.length === 0 && <p style={{ fontSize: 12, color: '#4A5550', textAlign: 'center', marginTop: 20 }}>{t.noMsgs}</p>}
        {msgs.map(m => <div key={m.id} style={{ alignSelf: m.is_merchant === !!isMerchant ? 'flex-end' : 'flex-start', background: m.is_merchant === !!isMerchant ? '#355245' : '#EFE6DD', color: m.is_merchant === !!isMerchant ? '#fff' : '#1C2420', padding: '8px 12px', borderRadius: 14, fontSize: 13 }}>{m.content}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder={t.writePh} style={{ marginTop: 0 }} />
        <button onClick={sendMsg} className="btn-qr"><Send size={16}/></button>
      </div>
    </div>
  );
}

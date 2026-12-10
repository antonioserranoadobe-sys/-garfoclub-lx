'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Utensils,
  PlusCircle,
  Pencil,
  Trash2,
  Send,
  ArrowLeft,
  Check,
  X,
  MessageSquare,
} from 'lucide-react';
import { supabase } from './db';
import { FULL_CAT_KEYS, getCatLabel, formatDishTitle } from './menuConfig';

const M_TEXT = {
  en: {
    lunchTitle: 'Daily Executive Lunch',
    price: 'Price (€)',
    starters: 'Starters',
    mains: 'Main Courses',
    drinkCoffee: 'Drink & Coffee',
    saveLunch: 'Publish Lunch Menu',
    lunchSaved: 'Lunch Menu published!',
    addItemTitle: 'Add / Edit Menu Item',
    editItemTitle: 'Edit Menu Item',
    category: 'Category',
    itemName: 'Item Title',
    description: 'Description / Ingredients',
    pointsReq: 'Points Required (for Rewards)',
    saveItem: 'Save Item',
    updateItem: 'Update Item',
    cancelEdit: 'Cancel',
    publishedList: 'Published Items by Category',
    noItems: 'No items published yet.',
    confirmDel: 'Delete this item?',
    chatTitle: 'VIP Support Chat',
    typeMsg: 'Write a message...',
    back: 'Back',
    noMsgs: 'No messages yet. Say hello!',
  },
  pt: {
    lunchTitle: 'Menu Almoço Executivo do Dia',
    price: 'Preço (€)',
    starters: 'Entradas',
    mains: 'Pratos Principais',
    drinkCoffee: 'Bebida & Café',
    saveLunch: 'Publicar Menu Almoço',
    lunchSaved: 'Menu Almoço publicado!',
    addItemTitle: 'Adicionar / Editar Artigo',
    editItemTitle: 'Editar Artigo',
    category: 'Categoria',
    itemName: 'Nome do Prato / Artigo',
    description: 'Descrição / Ingredientes',
    pointsReq: 'Pontos Necessários (para Prémios)',
    saveItem: 'Guardar Artigo',
    updateItem: 'Atualizar Artigo',
    cancelEdit: 'Cancelar',
    publishedList: 'Artigos Publicados por Categoria',
    noItems: 'Nenhum artigo publicado ainda.',
    confirmDel: 'Eliminar este artigo?',
    chatTitle: 'Chat VIP Restaurante',
    typeMsg: 'Escreva uma mensagem...',
    back: 'Voltar',
    noMsgs: 'Ainda não há mensagens.',
  },
  it: {
    lunchTitle: 'Menu Pranzo (Executive) del Giorno',
    price: 'Prezzo (€)',
    starters: 'Antipasti',
    mains: 'Piatti Principali',
    drinkCoffee: 'Bevanda & Caffè',
    saveLunch: 'Pubblica Menu Pranzo',
    lunchSaved: 'Menu Pranzo pubblicato!',
    addItemTitle: 'Aggiungi / Modifica Articolo',
    editItemTitle: 'Modifica Articolo',
    category: 'Categoria',
    itemName: 'Nome Piatto / Articolo',
    description: 'Descrizione / Ingredienti',
    pointsReq: 'Punti Richiesti (per Premi)',
    saveItem: 'Salva Articolo',
    updateItem: 'Aggiorna Articolo',
    cancelEdit: 'Annulla',
    publishedList: 'Articoli Pubblicati per Categoria',
    noItems: 'Nessun articolo pubblicato.',
    confirmDel: 'Eliminare questo articolo?',
    chatTitle: 'Chat VIP Ristorante',
    typeMsg: 'Scrivi un messaggio...',
    back: 'Indietro',
    noMsgs: 'Nessun messaggio presente.',
  },
  es: {
    lunchTitle: 'Menú Ejecutivo (Almuerzo) del Día',
    price: 'Precio (€)',
    starters: 'Entrantes',
    mains: 'Platos Principales',
    drinkCoffee: 'Bebida y Café',
    saveLunch: 'Publicar Menú Almuerzo',
    lunchSaved: '¡Menú Almuerzo publicado!',
    addItemTitle: 'Añadir / Editar Artículo',
    editItemTitle: 'Editar Artículo',
    category: 'Categoría',
    itemName: 'Nombre del Plato / Artículo',
    description: 'Descripción / Ingredientes',
    pointsReq: 'Puntos Requeridos (para Premios)',
    saveItem: 'Guardar Artículo',
    updateItem: 'Actualizar Artículo',
    cancelEdit: 'Cancelar',
    publishedList: 'Artículos Publicados por Categoría',
    noItems: 'Aún no hay artículos publicados.',
    confirmDel: '¿Eliminar este artículo?',
    chatTitle: 'Chat VIP Restaurante',
    typeMsg: 'Escribe un mensaje...',
    back: 'Volver',
    noMsgs: 'Aún no hay mensajes.',
  },
  fr: {
    lunchTitle: 'Menu Déjeuner (Exécutif) du Jour',
    price: 'Prix (€)',
    starters: 'Entrées',
    mains: 'Plats Principaux',
    drinkCoffee: 'Boisson & Café',
    saveLunch: 'Publier Menu Déjeuner',
    lunchSaved: 'Menu Déjeuner publié !',
    addItemTitle: 'Ajouter / Modifier un Article',
    editItemTitle: 'Modifier un Article',
    category: 'Catégorie',
    itemName: 'Nom du Plat / Article',
    description: 'Description / Ingrédients',
    pointsReq: 'Points Requis (pour Récompenses)',
    saveItem: 'Enregistrer',
    updateItem: 'Mettre à jour',
    cancelEdit: 'Annuler',
    publishedList: 'Articles Publiés par Catégorie',
    noItems: 'Aucun article publié.',
    confirmDel: 'Supprimer cet article ?',
    chatTitle: 'Chat VIP Restaurant',
    typeMsg: 'Écrivez un message...',
    back: 'Retour',
    noMsgs: 'Aucun message pour le moment.',
  },
  de: {
    lunchTitle: 'Tages-Mittagsmenü (Executive)',
    price: 'Preis (€)',
    starters: 'Vorspeisen',
    mains: 'Hauptgerichte',
    drinkCoffee: 'Getränk & Kaffee',
    saveLunch: 'Mittagsmenü veröffentlichen',
    lunchSaved: 'Mittagsmenü veröffentlicht!',
    addItemTitle: 'Artikel hinzufügen / bearbeiten',
    editItemTitle: 'Artikel bearbeiten',
    category: 'Kategorie',
    itemName: 'Artikelname',
    description: 'Beschreibung / Zutaten',
    pointsReq: 'Erforderliche Punkte (für Prämien)',
    saveItem: 'Speichern',
    updateItem: 'Aktualisieren',
    cancelEdit: 'Abbrechen',
    publishedList: 'Veröffentlichte Artikel nach Kategorie',
    noItems: 'Noch keine Artikel veröffentlicht.',
    confirmDel: 'Diesen Artikel löschen?',
    chatTitle: 'VIP-Restaurant-Chat',
    typeMsg: 'Nachricht schreiben...',
    back: 'Zurück',
    noMsgs: 'Noch keine Nachrichten.',
  },
  pl: {
    lunchTitle: 'Menu Obiadowe (Executive) Dnia',
    price: 'Cena (€)',
    starters: 'Przystawki',
    mains: 'Dania Główne',
    drinkCoffee: 'Napój i Kawa',
    saveLunch: 'Opublikuj Menu Obiadowe',
    lunchSaved: 'Menu Obiadowe opublikowane!',
    addItemTitle: 'Dodaj / Edytuj Pozycję',
    editItemTitle: 'Edytuj Pozycję',
    category: 'Kategoria',
    itemName: 'Nazwa Dania / Pozycji',
    description: 'Opis / Składniki',
    pointsReq: 'Wymagane Punkty (dla Nagród)',
    saveItem: 'Zapisz',
    updateItem: 'Zaktualizuj',
    cancelEdit: 'Anuluj',
    publishedList: 'Opublikowane Pozycje wg Kategorii',
    noItems: 'Brak opublikowanych pozycji.',
    confirmDel: 'Usunąć tę pozycję?',
    chatTitle: 'Czat VIP Restauracji',
    typeMsg: 'Napisz wiadomość...',
    back: 'Wróć',
    noMsgs: 'Brak wiadomości.',
  },
};
export function MerchantForms({ restId, reloadItems, lang = 'en' }) {
  const txt = M_TEXT[lang] || M_TEXT.en;

  const [lPrice, setLPrice] = useState('');
  const [lStart, setLStart] = useState('');
  const [lMain, setLMain] = useState('');
  const [lDrink, setLDrink] = useState('');
  const [lunchMsg, setLunchMsg] = useState('');

  const selectCategories = [
    ...FULL_CAT_KEYS.filter((k) => k !== 'secondi'),
    'offer',
    'bonus',
  ];

  const [editId, setEditId] = useState(null);
  const [cat, setCat] = useState(selectCategories[0] || 'aperitivo');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [ptsReq, setPtsReq] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchItems = async () => {
    if (!restId) return;
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', restId)
      .order('id', { ascending: false });
    if (data) {
      setItems(data);
      const currentLunch = data.find((i) => i.category === 'lunch_today');
      if (currentLunch) {
        setLPrice(String(currentLunch.price || ''));
        const parts = (currentLunch.description || '').split('|').map((s) => s.trim());
        setLStart(parts[0] || '');
        setLMain(parts[1] || '');
        setLDrink(parts[2] || '');
      }
    }
  };

  useEffect(() => {
    fetchItems();
  }, [restId]);

  const handleSaveLunch = async (e) => {
    e.preventDefault();
    if (!restId) return;
    setLoading(true);

    await supabase
      .from('menu_items')
      .delete()
      .eq('restaurant_id', restId)
      .eq('category', 'lunch_today');

    const lunchName = formatDishTitle('', 'lunch_today', lang);
    const lunchDesc = `${lStart} | ${lMain} | ${lDrink}`;

    await supabase.from('menu_items').insert([
      {
        restaurant_id: restId,
        category: 'lunch_today',
        title: lunchName,
        description: lunchDesc,
        price: parseFloat(lPrice) || 0,
        points_required: 0,
      },
    ]);

    setLoading(false);
    setLunchMsg(txt.lunchSaved);
    setTimeout(() => setLunchMsg(''), 3000);
    await fetchItems();
    if (reloadItems) await reloadItems();
  };

  const resetItemForm = () => {
    setEditId(null);
    setCat(selectCategories[0] || 'aperitivo');
    setTitle('');
    setDesc('');
    setPrice('');
    setPtsReq('');
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!restId || !title.trim()) return;
    setLoading(true);

    const payload = {
      restaurant_id: restId,
      category: cat,
      title: title.trim(),
      description: desc.trim(),
      price: parseFloat(price) || 0,
      points_required: parseInt(ptsReq, 10) || 0,
    };

    if (editId) {
      await supabase.from('menu_items').update(payload).eq('id', editId);
    } else {
      await supabase.from('menu_items').insert([payload]);
    }

    setLoading(false);
    resetItemForm();
    await fetchItems();
    if (reloadItems) await reloadItems();
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setCat(item.category === 'secondi' ? 'secondi_carne' : item.category);
    setTitle(item.title || '');
    setDesc(item.description || '');
    setPrice(item.price !== undefined && item.price !== null ? String(item.price) : '');
    setPtsReq(item.points_required ? String(item.points_required) : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm(txt.confirmDel)) return;
    await supabase.from('menu_items').delete().eq('id', id);
    await fetchItems();
    if (reloadItems) await reloadItems();
  };

  const allDisplayCats = [...FULL_CAT_KEYS, 'offer', 'bonus'];
  const nonLunchItems = items.filter((i) => i.category !== 'lunch_today');
  return (
    <div className="space-y-6 pb-8">
      <form onSubmit={handleSaveLunch} className="rounded-2xl bg-zinc-900 border border-amber-500/30 p-4 space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
          <Utensils className="h-4 w-4" />
          <h3>{txt.lunchTitle}</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="number"
            step="0.01"
            placeholder={txt.price}
            value={lPrice}
            onChange={(e) => setLPrice(e.target.value)}
            required
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder={txt.starters}
            value={lStart}
            onChange={(e) => setLStart(e.target.value)}
            required
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder={txt.mains}
            value={lMain}
            onChange={(e) => setLMain(e.target.value)}
            required
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
          <input
            type="text"
            placeholder={txt.drinkCoffee}
            value={lDrink}
            onChange={(e) => setLDrink(e.target.value)}
            required
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400 transition"
        >
          {txt.saveLunch}
        </button>
        {lunchMsg && <p className="text-xs font-semibold text-emerald-400 text-center">{lunchMsg}</p>}
      </form>

      <form onSubmit={handleSaveItem} className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <PlusCircle className="h-4 w-4 text-emerald-400" />
            <h3>{editId ? txt.editItemTitle : txt.addItemTitle}</h3>
          </div>
          {editId && (
            <button
              type="button"
              onClick={resetItemForm}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> {txt.cancelEdit}
            </button>
          )}
        </div>

        <div>
          <label className="block text-[11px] text-zinc-400 mb-1">{txt.category}</label>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-white"
          >
            {selectCategories.map((k) => (
              <option key={k} value={k}>
                {getCatLabel(k, lang)}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          placeholder={txt.itemName}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
        />

        <textarea
          rows={2}
          placeholder={txt.description}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            step="0.01"
            placeholder={txt.price}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
          <input
            type="number"
            placeholder={txt.pointsReq}
            value={ptsReq}
            onChange={(e) => setPtsReq(e.target.value)}
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition"
        >
          <Check className="h-4 w-4" />
          {editId ? txt.updateItem : txt.saveItem}
        </button>
      </form>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-zinc-200">{txt.publishedList}</h3>
        {nonLunchItems.length === 0 ? (
          <p className="text-xs text-zinc-500">{txt.noItems}</p>
        ) : (
          allDisplayCats.map((catKey) => {
            const group = nonLunchItems.filter((i) => i.category === catKey);
            if (group.length === 0) return null;
            return (
              <div key={catKey} className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                  {getCatLabel(catKey, lang)}
                </h4>
                {group.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-zinc-900 border border-zinc-800 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">
                        {formatDishTitle(it.title, it.category, lang)}
                      </p>
                      {it.description && (
                        <p className="text-xs text-zinc-400 truncate">{it.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        {Number(it.price) > 0 && (
                          <span className="text-xs font-semibold text-amber-300">
                            €{Number(it.price).toFixed(2)}
                          </span>
                        )}
                        {Number(it.points_required) > 0 && (
                          <span className="text-[11px] font-semibold text-emerald-400">
                            {it.points_required} PTS
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(it)}
                        className="rounded-lg bg-zinc-800 p-2 text-zinc-300 hover:text-amber-400"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(it.id)}
                        className="rounded-lg bg-zinc-800 p-2 text-zinc-300 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
export function ChatBox({ clientQr, restId, isMerchant = false, onBack, lang = 'en' }) {
  const txt = M_TEXT[lang] || M_TEXT.en;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadMessages = async () => {
    if (!restId || !clientQr) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('restaurant_id', restId)
      .eq('client_qr', clientQr)
      .order('created_at', { ascending: true });
    if (data) {
      setMessages(data);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 4000);
    return () => clearInterval(interval);
  }, [restId, clientQr]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending || !restId || !clientQr) return;
    setSending(true);
    const senderRole = isMerchant ? 'merchant' : 'client';
    const textToSend = input.trim();
    setInput('');

    await supabase.from('messages').insert([
      {
        restaurant_id: restId,
        client_qr: clientQr,
        sender: senderRole,
        message: textToSend,
      },
    ]);

    setSending(false);
    await loadMessages();
  };

  return (
    <div className="flex flex-col h-[70vh] rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
      <div className="flex items-center justify-between bg-zinc-950 px-4 py-3 border-b border-zinc-800">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            {txt.back}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <MessageSquare className="h-4 w-4 text-cyan-400" />
          <span>{txt.chatTitle}</span>
        </div>
        <span className="font-mono text-[11px] text-zinc-400">{clientQr}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-zinc-500 mt-10">{txt.noMsgs}</p>
        ) : (
          messages.map((m) => {
            const isMine = isMerchant ? m.sender === 'merchant' : m.sender === 'client';
            return (
              <div
                key={m.id}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    isMine
                      ? 'bg-amber-500 text-zinc-950 font-semibold rounded-br-sm'
                      : 'bg-zinc-800 text-zinc-100 rounded-bl-sm'
                  }`}
                >
                  <p>{m.message}</p>
                  {m.created_at && (
                    <span
                      className={`block text-[9px] mt-1 ${
                        isMine ? 'text-zinc-800' : 'text-zinc-400'
                      }`}
                    >
                      {new Date(m.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2 bg-zinc-950 p-3 border-t border-zinc-800">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={txt.typeMsg}
          className="flex-1 rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
        />
        <button
          type="submit"
          disabled={sending}
          className="flex items-center justify-center rounded-xl bg-amber-500 p-2.5 text-zinc-950 hover:bg-amber-400 transition"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

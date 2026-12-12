'use client';
import React, { useState } from 'react';
import {
  QrCode,
  Gift,
  UtensilsCrossed,
  Sparkles,
  MessageCircle,
  Tag,
  ArrowLeft,
  ShoppingBag,
  X,
  Trophy,
  Plus,
  Minus,
  Send
} from 'lucide-react';
import { LunchSection } from './LunchBox';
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

const MENU_CATS = {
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
  menu: { en: '🍴 Other Dishes', pt: '🍴 Outros Pratos', it: '🍴 Altri Piatti', es: '🍴 Otros Platos', fr: '🍴 Autres Plats', de: '🍴 Weitere Gerichte', pl: '🍴 Inne Dania' },
};

const COURSE_TAG_MAP = {
  bibite: 'Bebidas',
  vino_bianco: 'Bebidas',
  vino_rosso: 'Bebidas',
  birre: 'Bebidas',
  aperitivo: 'Bebidas',
  pane_extra: 'Couvert',
  entradas: 'Entradas',
  primi: 'Primi',
  secondi_pesce: 'Peixe',
  secondi_carne: 'Carne',
  secondi_veg: 'Secondi',
  secondi: 'Secondi',
  piatti_unici: 'Secondi',
  contorni: 'Contorni',
  dessert: 'Sobremesas',
  liquori: 'Café',
  amari: 'Café',
  superalcolici: 'Café',
};

const TAB_UI = {
  en: { all: 'All', order: 'Order', add: 'Add', sendOrder: 'Send Order', notesPh: 'Kitchen notes (e.g. well done, no onion...)', tableLabel: 'Table', itemsLabel: 'items', redeem: 'Redeem', lowPts: 'Not enough points', redeemed: 'Reward redeemed! Show at cashier.', ordered: 'Order sent to kitchen!', empty: 'No items yet.', noOrders: 'No orders yet.', spinTitle: 'InstaWin', spinDesc: 'Tap to win 5 to 19 instant points!', spinBtn: 'Spin & Win', won: 'You won' },
  pt: { all: 'Todos', order: 'Pedir', add: 'Adicionar', sendOrder: 'Enviar Pedido', notesPh: 'Notas para a cozinha (ex. bem passado, sem cebola...)', tableLabel: 'Mesa', itemsLabel: 'itens', redeem: 'Resgatar', lowPts: 'Pontos insuficientes', redeemed: 'Prémio resgatado! Mostre no caixa.', ordered: 'Pedido enviado para a cozinha!', empty: 'Sem itens.', noOrders: 'Sem pedidos.', spinTitle: 'InstaWin', spinDesc: 'Toque para ganhar de 5 a 19 pontos!', spinBtn: 'Girar & Ganhar', won: 'Ganhou' },
  it: { all: 'Tutti', order: 'Ordina', add: 'Aggiungi', sendOrder: 'Invia Ordine', notesPh: 'Note per la cucina (es. ben cotto, senza cipolla...)', tableLabel: 'Tavolo', itemsLabel: 'articoli', redeem: 'Riscatta', lowPts: 'Punti insufficienti', redeemed: 'Premio riscattato! Mostralo in cassa.', ordered: 'Ordine inviato in cucina!', empty: 'Nessun articolo.', noOrders: 'Nessun ordine.', spinTitle: 'InstaWin', spinDesc: 'Tocca per vincere da 5 a 19 punti!', spinBtn: 'Gioca & Vinci', won: 'Hai vinto' },
  es: { all: 'Todos', order: 'Pedir', add: 'Añadir', sendOrder: 'Enviar Pedido', notesPh: 'Notas para cocina (ej. bien hecho, sin cebolla...)', tableLabel: 'Mesa', itemsLabel: 'artículos', redeem: 'Canjear', lowPts: 'Puntos insuficientes', redeemed: '¡Premio canjeado! Muéstralo en caja.', ordered: '¡Pedido enviado a cocina!', empty: 'Sin artículos.', noOrders: 'Sin pedidos.', spinTitle: 'InstaWin', spinDesc: '¡Toca para ganar de 5 a 19 puntos!', spinBtn: 'Girar y Ganar', won: 'Ganaste' },
  fr: { all: 'Tous', order: 'Commander', add: 'Ajouter', sendOrder: 'Envoyer la Commande', notesPh: 'Notes pour la cuisine (ex. bien cuit, sans oignon...)', tableLabel: 'Table', itemsLabel: 'articles', redeem: 'Échanger', lowPts: 'Points insuffisants', redeemed: 'Récompense échangée ! Présentez en caisse.', ordered: 'Commande envoyée en cuisine !', empty: 'Aucun article.', noOrders: 'Aucune commande.', spinTitle: 'InstaWin', spinDesc: 'Appuyez pour gagner 5 à 19 points !', spinBtn: 'Jouer & Gagner', won: 'Vous avez gagné' },
  de: { all: 'Alle', order: 'Bestellen', add: 'Hinzufügen', sendOrder: 'Bestellung Senden', notesPh: 'Hinweise für die Küche (z.B. gut durch, ohne Zwiebeln...)', tableLabel: 'Tisch', itemsLabel: 'Artikel', redeem: 'Einlösen', lowPts: 'Nicht genug Punkte', redeemed: 'Prämie eingelöst! An der Kasse zeigen.', ordered: 'Bestellung an die Küche gesendet!', empty: 'Keine Artikel.', noOrders: 'Keine Bestellungen.', spinTitle: 'InstaWin', spinDesc: 'Tippen und 5 bis 19 Punkte gewinnen!', spinBtn: 'Drehen & Gewinnen', won: 'Gewonnen:' },
  pl: { all: 'Wszystkie', order: 'Zamów', add: 'Dodaj', sendOrder: 'Wyślij Zamówienie', notesPh: 'Uwagi dla kuchni (np. dobrze wysmażone, bez cebuli...)', tableLabel: 'Stolik', itemsLabel: 'pozycji', redeem: 'Odbierz', lowPts: 'Za mało punktów', redeemed: 'Nagroda odebrana! Pokaż przy kasie.', ordered: 'Zamówienie wysłane do kuchni!', empty: 'Brak pozycji.', noOrders: 'Brak zamówień.', spinTitle: 'InstaWin', spinDesc: 'Kliknij, aby wygrać 5 do 19 punktów!', spinBtn: 'Zakręć i Wygraj', won: 'Wygrałeś' },
};

const formatTitle = (title, cat, lang) => {
  if (cat === 'lunch_today' || Object.values(LUNCH_TITLE).includes(title)) {
    return LUNCH_TITLE[lang] || LUNCH_TITLE.en;
  }
  return title;
};

export function ClientHome({ client, restName, restId, items = [], setTab, loadAll, t = {}, lang = 'en' }) {
  const lunchItem = items.find((i) => i.category === 'lunch_today');
  const translatedLunch = lunchItem
    ? { ...lunchItem, title: formatTitle(lunchItem.title, 'lunch_today', lang) }
    : null;

  const tiles = [
    { id: 'offers', label: t.offers || 'Offers', icon: Tag, cls: 'tile c-terracotta' },
    { id: 'card', label: t.myCard || 'My Card', icon: QrCode, cls: 'tile c-sage-light' },
    { id: 'bonus', label: t.bonus || 'Bonus', icon: Gift, cls: 'tile c-ochre' },
    { id: 'menu', label: t.menu || 'Menu', icon: UtensilsCrossed, cls: 'tile c-sage-pastel' },
    { id: 'instawin', label: t.instaWin || 'InstaWin', icon: Sparkles, cls: 'tile c-sand-light' },
    { id: 'chat', label: t.chat || 'Chat', icon: MessageCircle, cls: 'tile c-sage-mid' },
  ];
  return (
    <div className="stack">
      <div className="vip-card stack" onClick={() => setTab('card')}>
        <div className="row-between">
          <div>
            <small style={{ opacity: 0.85, fontWeight: 700 }}>VIP CLUB</small>
            <h2 style={{ fontSize: 20, marginTop: 2 }}>{restName}</h2>
          </div>
          <span className="pill-pts">{client?.points || 0} {t.pts || 'PTS'}</span>
        </div>
        <div className="row-between" style={{ marginTop: 6 }}>
          <span style={{ fontSize: 13 }}>{client?.full_name}</span>
          <span className="btn-qr"><QrCode size={14} /> {t.showQr || 'Show QR'}</span>
        </div>
      </div>

      {lunchItem && (
        <LunchSection
          stamps={Number(client?.lunch_stamps || 0)}
          lunchItem={translatedLunch}
          onOrderLunch={async (summaryTitle, customPrice) => {
            if (!client) return;
            await supabase.from('orders').insert([{
              restaurant_id: restId || client.restaurant_id,
              client_qr: client.qr_code,
              client_name: client.full_name,
              item_title: summaryTitle || translatedLunch.title,
              price: customPrice ?? (translatedLunch.price || 0),
              status: t.pending || 'Pending',
            }]);
            if (loadAll) await loadAll();
            setTab('orders');
          }}
          lang={lang}
        />
      )}

      <div className="grid-3">
        {tiles.map((tl) => {
          const Icon = tl.icon;
          return (
            <button key={tl.id} type="button" onClick={() => setTab(tl.id)} className={tl.cls}>
              <Icon size={22} />
              <span>{tl.label}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className="bar-btn c-sage-dust" onClick={() => setTab('orders')}>
        <ShoppingBag size={15} /> {t.myOrders || 'My Orders'}
      </button>
    </div>
  );
}

export function SubTabs({ tab, setTab, client, restId, tableNumber = '', items = [], orders = [], loadAll, t = {}, lang = 'en' }) {
  const ui = TAB_UI[lang] || TAB_UI.en;
  const [catFilter, setCatFilter] = useState('all');
  const [dishModal, setDishModal] = useState(null);
  const [won, setWon] = useState(null);

  // Stato Carrello Ordini al Tavolo
  const [cart, setCart] = useState({});
  const [orderNotes, setOrderNotes] = useState('');
  const [sendingOrder, setSendingOrder] = useState(false);

  const activeRestId = restId || client?.restaurant_id;

  const updateCart = (item, delta) => {
    setCart((prev) => {
      const currentQty = prev[item.id]?.qty || 0;
      const nextQty = currentQty + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return {
        ...prev,
        [item.id]: {
          id: item.id,
          title: formatTitle(item.title, item.category, lang),
          category: item.category,
          price: Number(item.price || 0),
          qty: nextQty,
        },
      };
    });
  };

  const cartList = Object.values(cart);
  const cartTotal = cartList.reduce((sum, it) => sum + it.price * it.qty, 0);
  const cartCount = cartList.reduce((sum, it) => sum + it.qty, 0);

  const sendTableCartOrder = async () => {
    if (!activeRestId || cartList.length === 0) return;
    setSendingOrder(true);
    try {
      const lines = cartList.map((it) => {
        const courseTag = COURSE_TAG_MAP[it.category] || it.category || 'Portata';
        return `[${courseTag}] ${it.qty}x ${it.title}`;
      });
      if (orderNotes.trim()) {
        lines.push(`📝 ${orderNotes.trim()}`);
      }
      const tablePrefix = tableNumber ? `[${ui.tableLabel} ${tableNumber}] ` : '';
      const fullSummary = `${tablePrefix}${lines.join('\n')}`;

      await supabase.from('orders').insert([{
        restaurant_id: activeRestId,
        table_number: tableNumber || null,
        client_qr: client?.qr_code || (tableNumber ? `TAVOLO-${tableNumber}` : 'OSPITE'),
        client_name: client?.full_name || (tableNumber ? `${ui.tableLabel} ${tableNumber}` : 'Ospite'),
        item_title: fullSummary,
        price: Number(cartTotal.toFixed(2)),
        status: t.pending || 'Pending',
      }]);

      setCart({});
      setOrderNotes('');
      alert(ui.ordered);
      if (loadAll) await loadAll();
      if (client) setTab('orders');
    } catch (err) {
      console.error('Errore invio ordine:', err);
    } finally {
      setSendingOrder(false);
    }
  };

  const placeSingleOrder = async (item) => {
    if (!activeRestId) return;
    const courseTag = COURSE_TAG_MAP[item.category] || item.category || '';
    const tagPrefix = courseTag ? `[${courseTag}] ` : '';
    const tablePrefix = tableNumber ? `[${ui.tableLabel} ${tableNumber}] ` : '';
    await supabase.from('orders').insert([{
      restaurant_id: activeRestId,
      table_number: tableNumber || null,
      client_qr: client?.qr_code || (tableNumber ? `TAVOLO-${tableNumber}` : 'OSPITE'),
      client_name: client?.full_name || (tableNumber ? `${ui.tableLabel} ${tableNumber}` : 'Ospite'),
      item_title: `${tablePrefix}${tagPrefix}${formatTitle(item.title, item.category, lang)}`,
      price: item.price || 0,
      status: t.pending || 'Pending',
    }]);
    setDishModal(null);
    alert(ui.ordered);
    if (loadAll) await loadAll();
  };
  const redeemBonus = async (b) => {
    const req = Number(b.points_required || 0);
    const cur = Number(client?.points || 0);
    if (cur < req) return alert(ui.lowPts);
    await supabase.from('clients').update({ points: cur - req }).eq('id', client.id);
    await supabase.from('orders').insert([{
      restaurant_id: client.restaurant_id,
      client_qr: client.qr_code,
      client_name: client.full_name,
      item_title: 'BONUS: ' + b.title,
      price: 0,
      status: t.activeCash || 'Active at Cashier',
    }]);
    alert(ui.redeemed);
    if (loadAll) await loadAll();
  };

  const playInstaWin = async () => {
    if (won !== null || !client) return;
    const prize = Math.floor(Math.random() * 15) + 5;
    await supabase.from('clients').update({ points: Number(client.points || 0) + prize }).eq('id', client.id);
    setWon(prize);
    if (loadAll) await loadAll();
  };

  const offers = items.filter((i) => i.category === 'offer');
  const bonuses = items.filter((i) => i.category === 'bonus');
  const menuList = items.filter((i) => !['offer', 'bonus', 'lunch_today'].includes(i.category));
  const orderedCats = Object.keys(MENU_CATS).filter((k) => menuList.some((m) => m.category === k));
  const shownMenu = catFilter === 'all' ? menuList : menuList.filter((m) => m.category === catFilter);

  return (
    <div className="stack" style={{ paddingBottom: cartCount > 0 ? 150 : 20 }}>
      <div className="row-between">
        {client ? (
          <button type="button" className="bar-btn c-sage-light" onClick={() => setTab('home')}>
            <ArrowLeft size={15} /> {t.back || 'Back'}
          </button>
        ) : (
          <span className="pill-pts">
            🪑 {ui.tableLabel} #{tableNumber}
          </span>
        )}
        {client && (
          <span className="pill-pts">{client?.points || 0} {t.pts || 'PTS'}</span>
        )}
      </div>

      {tab === 'offers' && (
        offers.length === 0 ? <div className="card-box">{ui.empty}</div> :
        offers.map((it) => (
          <div key={it.id} className="card-box stack">
            <strong>{formatTitle(it.title, it.category, lang)}</strong>
            {it.description && <p style={{ fontSize: 13 }}>{it.description}</p>}
            <div className="row-between">
              {Number(it.price) > 0 && <strong style={{ color: '#C06C52' }}>{it.price}€</strong>}
              <button type="button" className="btn-dark" onClick={() => placeSingleOrder(it)}>{ui.order}</button>
            </div>
          </div>
        ))
      )}

      {tab === 'bonus' && (
        bonuses.length === 0 ? <div className="card-box">{ui.empty}</div> :
        bonuses.map((b) => (
          <div key={b.id} className="card-box stack">
            <div className="row-between">
              <strong>{b.title}</strong>
              <span className="pill-pts">{b.points_required} {t.pts || 'PTS'}</span>
            </div>
            {b.description && <p style={{ fontSize: 13 }}>{b.description}</p>}
            <button type="button" className="btn-qr" style={{ justifyContent: 'center' }} onClick={() => redeemBonus(b)}>
              {ui.redeem}
            </button>
          </div>
        ))
      )}
      {tab === 'menu' && (
        <>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            <button
              type="button"
              className={catFilter === 'all' ? 'btn-dark' : 'bar-btn c-sage-light'}
              onClick={() => setCatFilter('all')}
              style={{ whiteSpace: 'nowrap' }}
            >
              {ui.all}
            </button>
            {orderedCats.map((k) => (
              <button
                key={k}
                type="button"
                className={catFilter === k ? 'btn-dark' : 'bar-btn c-sage-light'}
                onClick={() => setCatFilter(k)}
                style={{ whiteSpace: 'nowrap' }}
              >
                {MENU_CATS[k][lang] || MENU_CATS[k].en}
              </button>
            ))}
          </div>

          {shownMenu.length === 0 ? <div className="card-box">{ui.empty}</div> :
            shownMenu.map((it) => {
              const qty = cart[it.id]?.qty || 0;
              return (
                <div key={it.id} className="card-box row-between" style={{ gap: 10, alignItems: 'center' }}>
                  {it.image_url && (
                    <img
                      src={it.image_url}
                      alt={it.title}
                      onClick={() => setDishModal(it)}
                      style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0, cursor: 'pointer' }}
                    />
                  )}
                  <div onClick={() => setDishModal(it)} style={{ flex: 1, cursor: 'pointer' }}>
                    <small style={{ color: '#5C7F70', fontWeight: 700 }}>{MENU_CATS[it.category]?.[lang] || it.category}</small>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{formatTitle(it.title, it.category, lang)}</div>
                    {it.description && <div style={{ fontSize: 12, opacity: 0.75 }}>{it.description}</div>}
                    <strong style={{ color: '#C06C52', fontSize: 14, display: 'inline-block', marginTop: 4 }}>{it.price}€</strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    {qty > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateCart(it, -1)}
                          style={{ width: 28, height: 28, borderRadius: 8, background: '#E6ECE8', color: '#1C2420', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}
                        >
                          <Minus size={14} />
                        </button>
                        <strong style={{ minWidth: 16, textAlign: 'center', fontSize: 13 }}>{qty}</strong>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => updateCart(it, 1)}
                      className="btn-dark"
                      style={{ width: 28, height: 28, padding: 0, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          }

          {cartCount > 0 && (
            <div style={{ position: 'fixed', bottom: 12, left: 12, right: 12, maxWidth: 460, margin: '0 auto', background: '#1C2420', color: '#fff', borderRadius: 16, padding: 14, boxShadow: '0 10px 30px rgba(0,0,0,0.35)', zIndex: 45 }}>
              <div className="row-between" style={{ marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShoppingBag size={16} color="#E3CBB3" /> {cartCount} {ui.itemsLabel} {tableNumber ? `• ${ui.tableLabel} #${tableNumber}` : ''}
                </span>
                <strong style={{ fontSize: 16, color: '#E3CBB3' }}>{cartTotal.toFixed(2)}€</strong>
              </div>
              <input
                type="text"
                placeholder={ui.notesPh}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #355245', background: '#27312C', color: '#fff', fontSize: 12, marginBottom: 8, marginTop: 0 }}
              />
              <button
                type="button"
                disabled={sendingOrder}
                onClick={sendTableCartOrder}
                className="btn-qr"
                style={{ width: '100%', padding: 12, justifyContent: 'center', fontSize: 14 }}
              >
                <Send size={15} /> {ui.sendOrder}
              </button>
            </div>
          )}

          {dishModal && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
              <div className="card-box stack" style={{ width: '100%', maxWidth: 380 }}>
                <div className="row-between">
                  <small style={{ color: '#5C7F70', fontWeight: 700 }}>{MENU_CATS[dishModal.category]?.[lang] || ''}</small>
                  <button type="button" onClick={() => setDishModal(null)}><X size={18} /></button>
                </div>
                {dishModal.image_url && (
                  <img
                    src={dishModal.image_url}
                    alt={dishModal.title}
                    style={{ width: '100%', height: 180, borderRadius: 12, objectFit: 'cover' }}
                  />
                )}
                <h3>{formatTitle(dishModal.title, dishModal.category, lang)}</h3>
                {dishModal.description && <p style={{ fontSize: 13 }}>{dishModal.description}</p>}
                <div className="row-between">
                  <strong style={{ fontSize: 18, color: '#C06C52' }}>{dishModal.price}€</strong>
                  <button
                    type="button"
                    className="btn-dark"
                    onClick={() => {
                      updateCart(dishModal, 1);
                      setDishModal(null);
                    }}
                  >
                    + {ui.add}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'orders' && (
        orders.length === 0 ? <div className="card-box">{ui.noOrders}</div> :
        orders.map((o) => (
          <div key={o.id} className="card-box row-between">
            <div>
              <strong style={{ whiteSpace: 'pre-line' }}>{o.item_title}</strong>
              <div style={{ fontSize: 11, opacity: 0.7 }}>{o.created_at ? new Date(o.created_at).toLocaleString() : ''}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="pill-pts" style={{ fontSize: 11 }}>{o.status}</span>
              {Number(o.price) > 0 && <div style={{ fontSize: 12, marginTop: 4 }}>{o.price}€</div>}
            </div>
          </div>
        ))
      )}

      {tab === 'instawin' && (
        <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center', padding: 24 }}>
          <Trophy size={40} color="#C06C52" />
          <h3>{ui.spinTitle}</h3>
          <p style={{ fontSize: 13 }}>{ui.spinDesc}</p>
          {won !== null ? (
            <strong style={{ color: '#355245', fontSize: 16 }}>{ui.won} +{won} {t.pts || 'PTS'}!</strong>
          ) : (
            <button type="button" className="btn-qr" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={playInstaWin}>
              {ui.spinBtn}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

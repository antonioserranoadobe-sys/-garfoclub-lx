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
} from 'lucide-react';
import LunchSection from './LunchBox';
import { supabase } from './db';
import { FULL_CAT_KEYS, getCatLabel, formatDishTitle } from './menuConfig';

const TAB_UI = {
  en: { all: 'All', order: 'Order', redeem: 'Redeem', lowPts: 'Not enough points', redeemed: 'Reward redeemed! Show at cashier.', ordered: 'Order sent!', empty: 'No items yet.', noOrders: 'No orders yet.', spinTitle: 'InstaWin', spinDesc: 'Tap to win 5 to 19 instant points!', spinBtn: 'Spin & Win', won: 'You won', close: 'Close' },
  pt: { all: 'Todos', order: 'Pedir', redeem: 'Resgatar', lowPts: 'Pontos insuficientes', redeemed: 'Prémio resgatado! Mostre no caixa.', ordered: 'Pedido enviado!', empty: 'Sem itens.', noOrders: 'Sem pedidos.', spinTitle: 'InstaWin', spinDesc: 'Toque para ganhar de 5 a 19 pontos!', spinBtn: 'Girar & Ganhar', won: 'Ganhou', close: 'Fechar' },
  it: { all: 'Tutti', order: 'Ordina', redeem: 'Riscatta', lowPts: 'Punti insufficienti', redeemed: 'Premio riscattato! Mostralo in cassa.', ordered: 'Ordine inviato!', empty: 'Nessun articolo.', noOrders: 'Nessun ordine.', spinTitle: 'InstaWin', spinDesc: 'Tocca per vincere da 5 a 19 punti!', spinBtn: 'Gioca & Vinci', won: 'Hai vinto', close: 'Chiudi' },
  es: { all: 'Todos', order: 'Pedir', redeem: 'Canjear', lowPts: 'Puntos insuficientes', redeemed: '¡Premio canjeado! Muéstralo en caja.', ordered: '¡Pedido enviado!', empty: 'Sin artículos.', noOrders: 'Sin pedidos.', spinTitle: 'InstaWin', spinDesc: '¡Toca para ganar de 5 a 19 puntos!', spinBtn: 'Girar y Ganar', won: 'Ganaste', close: 'Cerrar' },
  fr: { all: 'Tous', order: 'Commander', redeem: 'Échanger', lowPts: 'Points insuffisants', redeemed: 'Récompense échangée ! Présentez en caisse.', ordered: 'Commande envoyée !', empty: 'Aucun article.', noOrders: 'Aucune commande.', spinTitle: 'InstaWin', spinDesc: 'Appuyez pour gagner 5 à 19 points !', spinBtn: 'Jouer & Gagner', won: 'Vous avez gagné', close: 'Fermer' },
  de: { all: 'Alle', order: 'Bestellen', redeem: 'Einlösen', lowPts: 'Nicht genug Punkte', redeemed: 'Prämie eingelöst! An der Kasse zeigen.', ordered: 'Bestellung gesendet!', empty: 'Keine Artikel.', noOrders: 'Keine Bestellungen.', spinTitle: 'InstaWin', spinDesc: 'Tippen und 5 bis 19 Punkte gewinnen!', spinBtn: 'Drehen & Gewinnen', won: 'Gewonnen:', close: 'Schließen' },
  pl: { all: 'Wszystkie', order: 'Zamów', redeem: 'Odbierz', lowPts: 'Za mało punktów', redeemed: 'Nagroda odebrana! Pokaż przy kasie.', ordered: 'Zamówienie wysłane!', empty: 'Brak pozycji.', noOrders: 'Brak zamówień.', spinTitle: 'InstaWin', spinDesc: 'Kliknij, aby wygrać 5 do 19 punktów!', spinBtn: 'Zakręć i Wygraj', won: 'Wygrałeś', close: 'Zamknij' },
};

export function ClientHome({ client, restName, restId, items = [], setTab, loadAll, t = {}, lang = 'en' }) {
  const lunchItem = items.find((i) => i.category === 'lunch_today');

  const orderLunch = async () => {
    if (!lunchItem || !client) return;
    const title = formatDishTitle(lunchItem.title, 'lunch_today', lang);
    await supabase.from('orders').insert([{
      restaurant_id: restId || client.restaurant_id,
      client_qr: client.qr_code,
      client_name: client.full_name,
      item_title: title,
      price: lunchItem.price || 0,
      status: t.pending || 'Pending',
    }]);
    if (loadAll) await loadAll();
    setTab('orders');
  };

  const grid = [
    { id: 'offers', label: t.offers || 'Offers', icon: Tag },
    { id: 'card', label: t.myCard || 'My Card', icon: QrCode },
    { id: 'bonus', label: t.bonus || 'Bonus', icon: Gift },
    { id: 'menu', label: t.menu || 'Menu', icon: UtensilsCrossed },
    { id: 'instawin', label: t.instaWin || 'InstaWin', icon: Sparkles },
    { id: 'chat', label: t.chat || 'Chat', icon: MessageCircle },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ background: 'linear-gradient(135deg, #18181b 0%, #27272a 100%)', border: '1px solid #f59e0b55' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="badge-lx" style={{ fontSize: 10 }}>VIP</span>
            <h2 style={{ margin: '8px 0 2px', fontSize: 18 }}>{restName}</h2>
            <p style={{ margin: 0, fontSize: 13, color: '#a1a1aa' }}>{client?.full_name}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#f59e0b' }}>{client?.points || 0}</div>
            <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>{t.pts || 'PTS'}</div>
          </div>
        </div>
        <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid #3f3f46', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#a1a1aa', fontFamily: 'monospace' }}>{client?.qr_code}</span>
          <button className="btn-gold" onClick={() => setTab('card')} style={{ padding: '6px 12px', fontSize: 12 }}>
            <QrCode size={14} style={{ marginRight: 5, verticalAlign: 'middle' }} />
            {t.showQr || 'Show QR'}
          </button>
        </div>
      </div>

      {lunchItem && (
        <LunchSection lunch={lunchItem} onOrder={orderLunch} t={t} lang={lang} />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {grid.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              onClick={() => setTab(g.id)}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, cursor: 'pointer' }}
            >
              <Icon size={22} color="#f59e0b" />
              <span style={{ fontSize: 12, fontWeight: 700 }}>{g.label}</span>
            </button>
          );
        })}
      </div>

      <button className="btn-ghost" onClick={() => setTab('orders')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <span><ShoppingBag size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />{t.myOrders || 'My Orders'}</span>
        <span>→</span>
      </button>
    </div>
  );
}
export function SubTabs({ tab, setTab, client, items = [], orders = [], loadAll, t = {}, lang = 'en' }) {
  const ui = TAB_UI[lang] || TAB_UI.en;
  const [catFilter, setCatFilter] = useState('all');
  const [dishModal, setDishModal] = useState(null);
  const [won, setWon] = useState(null);

  const placeOrder = async (item) => {
    if (!client) return;
    const title = formatDishTitle(item.title, item.category, lang);
    await supabase.from('orders').insert([{
      restaurant_id: client.restaurant_id,
      client_qr: client.qr_code,
      client_name: client.full_name,
      item_title: title,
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
  const usedCats = FULL_CAT_KEYS.filter((k) => menuList.some((m) => m.category === k));
  const shownMenu = catFilter === 'all' ? menuList : menuList.filter((m) => m.category === catFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-ghost" onClick={() => setTab('home')}>
          <ArrowLeft size={16} /> {t.back || 'Back'}
        </button>
        <span style={{ fontWeight: 800, color: '#f59e0b' }}>{client?.points || 0} {t.pts || 'PTS'}</span>
      </div>

      {tab === 'offers' && (
        offers.length === 0 ? <p className="card">{ui.empty}</p> :
        offers.map((it) => (
          <div key={it.id} className="card">
            <small style={{ color: '#f59e0b' }}>{getCatLabel('offer', lang)}</small>
            <h3 style={{ margin: '4px 0' }}>{formatDishTitle(it.title, it.category, lang)}</h3>
            {it.description && <p style={{ fontSize: 13, color: '#a1a1aa' }}>{it.description}</p>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              {Number(it.price) > 0 && <strong>€{Number(it.price).toFixed(2)}</strong>}
              <button className="btn-gold" onClick={() => placeOrder(it)}>{ui.order}</button>
            </div>
          </div>
        ))
      )}

      {tab === 'bonus' && (
        bonuses.length === 0 ? <p className="card">{ui.empty}</p> :
        bonuses.map((b) => (
          <div key={b.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{b.title}</strong>
              <span style={{ color: '#f59e0b', fontWeight: 800 }}>{b.points_required} {t.pts || 'PTS'}</span>
            </div>
            {b.description && <p style={{ fontSize: 13, color: '#a1a1aa' }}>{b.description}</p>}
            <button className="btn-gold" onClick={() => redeemBonus(b)} style={{ width: '100%', marginTop: 8 }}>
              {ui.redeem}
            </button>
          </div>
        ))
      )}
      {tab === 'menu' && (
        <>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 6 }}>
            <button
              className={catFilter === 'all' ? 'btn-gold' : 'btn-ghost'}
              onClick={() => setCatFilter('all')}
              style={{ whiteSpace: 'nowrap', fontSize: 12, padding: '6px 12px' }}
            >
              {ui.all}
            </button>
            {usedCats.map((k) => (
              <button
                key={k}
                className={catFilter === k ? 'btn-gold' : 'btn-ghost'}
                onClick={() => setCatFilter(k)}
                style={{ whiteSpace: 'nowrap', fontSize: 12, padding: '6px 12px' }}
              >
                {getCatLabel(k, lang)}
              </button>
            ))}
          </div>

          {shownMenu.length === 0 ? <p className="card">{ui.empty}</p> :
            shownMenu.map((it) => (
              <div key={it.id} className="card" onClick={() => setDishModal(it)} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <small style={{ color: '#f59e0b' }}>{getCatLabel(it.category, lang)}</small>
                    <h4 style={{ margin: '4px 0' }}>{formatDishTitle(it.title, it.category, lang)}</h4>
                    {it.description && <p style={{ fontSize: 12, color: '#a1a1aa', margin: 0 }}>{it.description}</p>}
                  </div>
                  <strong style={{ color: '#f59e0b' }}>€{Number(it.price || 0).toFixed(2)}</strong>
                </div>
              </div>
            ))
          }

          {dishModal && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
              <div className="card" style={{ width: '100%', maxWidth: 400 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <small style={{ color: '#f59e0b' }}>{getCatLabel(dishModal.category, lang)}</small>
                  <button className="btn-ghost" onClick={() => setDishModal(null)}><X size={16} /></button>
                </div>
                <h3>{formatDishTitle(dishModal.title, dishModal.category, lang)}</h3>
                {dishModal.description && <p style={{ fontSize: 13, color: '#d4d4d8' }}>{dishModal.description}</p>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                  <strong style={{ fontSize: 18, color: '#f59e0b' }}>€{Number(dishModal.price || 0).toFixed(2)}</strong>
                  <button className="btn-gold" onClick={() => placeOrder(dishModal)}>{ui.order}</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'orders' && (
        orders.length === 0 ? <p className="card">{ui.noOrders}</p> :
        orders.map((o) => (
          <div key={o.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{o.item_title}</strong>
              <div style={{ fontSize: 11, color: '#a1a1aa' }}>{o.created_at ? new Date(o.created_at).toLocaleString() : ''}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700 }}>{o.status}</span>
              {Number(o.price) > 0 && <div style={{ fontSize: 12 }}>€{Number(o.price).toFixed(2)}</div>}
            </div>
          </div>
        ))
      )}

      {tab === 'instawin' && (
        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          <Trophy size={40} color="#f59e0b" style={{ margin: '0 auto 10px' }} />
          <h3>{ui.spinTitle}</h3>
          <p style={{ fontSize: 13, color: '#a1a1aa' }}>{ui.spinDesc}</p>
          {won !== null ? (
            <p style={{ color: '#22c55e', fontWeight: 800, fontSize: 16 }}>
              {ui.won} +{won} {t.pts || 'PTS'}!
            </p>
          ) : (
            <button className="btn-gold" onClick={playInstaWin} style={{ width: '100%', marginTop: 10 }}>
              {ui.spinBtn}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

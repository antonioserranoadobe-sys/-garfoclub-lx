'use client';
import React, { useState } from 'react';
import { CreditCard, Gift, Tag, MessageCircle, Sparkles, Utensils, ArrowLeft, X } from 'lucide-react';
import { LunchSection } from './LunchBox';
import { supabase } from './db';

export function ClientHome({ client, restName, restId, items, setTab, loadAll, t, lang = 'en' }) {
  return (
    <div className="stack">
      <div onClick={() => setTab('card')} className="vip-card">
        <div className="row-between" style={{ marginBottom: 20 }}>
          <div><p style={{ fontSize: 11, color: '#D5E2DC', fontWeight: 700 }}>{restName.toUpperCase()}</p><h2 style={{ fontSize: 20 }}>{client.full_name}</h2></div>
          <div className="pill-pts">{t.pts} {client.points}</div>
        </div>
        <div className="row-between"><span style={{ fontFamily: 'monospace', color: '#D5E2DC' }}>{client.qr_code}</span><span className="btn-qr">{t.showQr} <CreditCard size={14}/></span></div>
      </div>
      <LunchSection lang={lang} stamps={client.lunch_stamps} lunchItem={items.find(i => i.category === 'lunch_today')} onOrderLunch={async (title, price) => { await supabase.from('orders').insert([{ restaurant_id: restId, client_qr: client.qr_code, client_name: client.full_name, item_title: title, price }]); loadAll(client.qr_code, restId); setTab('orders'); }} />
      <div className="grid-3">
        <button onClick={() => setTab('offers')} className="tile c-sage-pastel"><Tag size={24}/><span>{t.offers}</span></button>
        <button onClick={() => setTab('card')} className="tile c-terracotta"><CreditCard size={24}/><span>{t.myCard}</span></button>
        <button onClick={() => setTab('bonus')} className="tile c-sage-med"><Gift size={24}/><span>{t.myBonus}</span></button>
        <button onClick={() => setTab('menu')} className="tile c-ochre"><Utensils size={24}/><span>{t.menu}</span></button>
        <button onClick={() => setTab('instawin')} className="tile c-sage-leaf"><Sparkles size={24}/><span>{t.instaWin}</span></button>
        <button onClick={() => setTab('chat')} className="tile c-sage-dust"><MessageCircle size={24}/><span>{t.chat}</span></button>
      </div>
    </div>
  );
}

export function SubTabs({ tab, setTab, client, items, orders, loadAll, t }) {
  const [scratched, setScratched] = useState(false);
  const [prize, setPrize] = useState(0);
  const [selectedDish, setSelectedDish] = useState(null);
  const [catFilter, setCatFilter] = useState('ALL');

  const orderItem = async (m) => {
    setSelectedDish(null);
    await supabase.from('orders').insert([{ restaurant_id: client.restaurant_id, client_qr: client.qr_code, client_name: client.full_name, item_title: m.title, price: m.price }]);
    loadAll(client.qr_code); setTab('orders');
  };

  const tabTitles = {
    offers: t.offersTitle, bonus: t.bonusTitle, menu: t.menuTitle, orders: t.ordersTitle, instawin: t.instaTitle
  };

  const menuCats = [
    { key: 'aperitivo', label: t.catAperitivo || '🍸 Aperitifs & Cocktails' },
    { key: 'entradas', label: t.catEntradas || '🥗 Starters' },
    { key: 'primi', label: t.catPrimi || '🍝 First Courses' },
    { key: 'secondi', label: t.catSecondi || '🥩 Main Courses' },
    { key: 'contorni', label: t.catContorni || '🥔 Side Dishes' },
    { key: 'dessert', label: t.catDessert || '🍰 Desserts' },
    { key: 'vino_bianco', label: t.catVinoBianco || '🥂 White Wines' },
    { key: 'vino_rosso', label: t.catVinoRosso || '🍷 Red Wines' },
    { key: 'bibite', label: t.catBibite || '🥤 Soft Drinks & Water' },
    { key: 'dinner', label: t.catDinner || '🌙 Dinner Menu' },
    { key: 'menu', label: t.catMenu || '📖 Other Dishes' }
  ];

  return (
    <div className="stack">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><button onClick={() => setTab('home')} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><h2 style={{ fontSize: 16 }}>{(tabTitles[tab] || tab).toUpperCase()}</h2></div>
      {tab === 'offers' && items.filter(i => i.category === 'offer').map(o => <div key={o.id} className="card-box" style={{ borderLeft: '4px solid #C06C52' }}><h3>{o.title}</h3><p style={{ fontSize: 13, color: '#4A5550' }}>{o.description}</p></div>)}
      {tab === 'bonus' && items.filter(i => i.category === 'bonus').map(b => <div key={b.id} className="card-box row-between"><div><h3>{b.title}</h3><strong style={{ fontSize: 12, color: '#355245' }}>{b.points_required} {t.pts}</strong></div><button onClick={async () => { if(client.points < b.points_required) return alert(t.noPts); await supabase.from('clients').update({ points: client.points - b.points_required }).eq('id', client.id); await supabase.from('orders').insert([{ restaurant_id: client.restaurant_id, client_qr: client.qr_code, client_name: client.full_name, item_title: 'BONUS: '+b.title, price: 0, status: t.activeCash }]); loadAll(client.qr_code); setTab('orders'); }} className="btn-dark">{t.redeem}</button></div>)}
      {tab === 'menu' && (
        <div className="stack">
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            <button onClick={() => setCatFilter('ALL')} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', background: catFilter === 'ALL' ? '#355245' : '#E6ECE8', color: catFilter === 'ALL' ? '#fff' : '#1C2420' }}>{t.allCats || 'All'}</button>
            {menuCats.filter(c => items.some(i => i.category === c.key)).map(c => (
              <button key={c.key} onClick={() => setCatFilter(c.key)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', background: catFilter === c.key ? '#355245' : '#E6ECE8', color: catFilter === c.key ? '#fff' : '#1C2420' }}>{c.label}</button>
            ))}
          </div>
          {menuCats.filter(c => (catFilter === 'ALL' || catFilter === c.key) && items.some(i => i.category === c.key)).map(c => (
            <div key={c.key} className="stack">
              <strong style={{ fontSize: 14, color: '#355245', marginTop: 4 }}>{c.label}</strong>
              {items.filter(i => i.category === c.key).map(m => (
                <div key={m.id} className="card-box row-between" style={{ cursor: 'pointer' }} onClick={() => setSelectedDish(m)}>
                  <div><h3>{m.title}</h3><span style={{ fontSize: 11, color: '#5C7F70', textDecoration: 'underline' }}>{t.viewDetails || 'View details'}</span><div style={{ marginTop: 4 }}><strong style={{ color: '#A6563E' }}>€ {Number(m.price).toFixed(2)}</strong></div></div>
                  <button onClick={(e) => { e.stopPropagation(); orderItem(m); }} className="btn-dark">{t.orderBtn}</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {selectedDish && (
        <div onClick={() => setSelectedDish(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(28,36,32,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, zIndex: 999 }}>
          <div onClick={e => e.stopPropagation()} className="card-box stack" style={{ width: '100%', maxWidth: 380, background: '#fff', padding: 20 }}>
            <div className="row-between"><h3>{selectedDish.title}</h3><button onClick={() => setSelectedDish(null)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><X size={16}/></button></div>
            <p style={{ fontSize: 13, color: '#4A5550', lineHeight: 1.5 }}>{selectedDish.description || t.defaultDesc}</p>
            <strong style={{ fontSize: 18, color: '#A6563E' }}>€ {Number(selectedDish.price).toFixed(2)}</strong>
            <button onClick={() => orderItem(selectedDish)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}>{t.orderBtn}</button>
          </div>
        </div>
      )}
      {tab === 'orders' && orders.map(o => <div key={o.id} className="card-box row-between"><div><h3>{o.item_title}</h3><span style={{ fontSize: 11, background: '#D5E2DC', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>{o.status}</span></div><strong>€ {Number(o.price).toFixed(2)}</strong></div>)}
      {tab === 'instawin' && <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}><Sparkles size={40} color="#C06C52" /><h3>{t.instaSub}</h3>{!scratched ? <button onClick={async () => { const w = Math.floor(Math.random()*15)+5; await supabase.from('clients').update({ points: client.points + w }).eq('id', client.id); setPrize(w); setScratched(true); loadAll(client.qr_code); }} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>{t.playBtn}</button> : <div className="c-sand-light" style={{ padding: 14, borderRadius: 12, width: '100%' }}><strong>{t.wonMsg} +{prize} {t.pts}!</strong></div>}</div>}
    </div>
  );
}

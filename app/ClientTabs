'use client';
import React, { useState } from 'react';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { supabase } from './db';

export function SubTabs({ tab, setTab, client, items, orders, loadAll, t }) {
  const [scratched, setScratched] = useState(false);
  const [prize, setPrize] = useState(0);

  return (
    <div className="stack">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={() => setTab('home')} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button>
        <h2 style={{ fontSize: 16 }}>{tab.toUpperCase()}</h2>
      </div>
      {tab === 'offers' && items.filter(i => i.category === 'offer').map(o => <div key={o.id} className="card-box" style={{ borderLeft: '4px solid #C06C52' }}><h3>{o.title}</h3><p style={{ fontSize: 13, color: '#4A5550' }}>{o.description}</p></div>)}
      {tab === 'bonus' && items.filter(i => i.category === 'bonus').map(b => (
        <div key={b.id} className="card-box row-between">
          <div><h3>{b.title}</h3><strong style={{ fontSize: 12, color: '#355245' }}>{b.points_required} {t.pts}</strong></div>
          <button onClick={async () => { if(client.points < b.points_required) return alert(t.noPts); await supabase.from('clients').update({ points: client.points - b.points_required }).eq('id', client.id); await supabase.from('orders').insert([{ client_qr: client.qr_code, client_name: client.full_name, item_title: 'BONUS: '+b.title, price: 0, status: t.activeCash }]); loadAll(client.qr_code); setTab('orders'); }} className="btn-dark">{t.redeem}</button>
        </div>
      ))}
      {tab === 'menu' && items.filter(i => i.category === 'menu').map(m => (
        <div key={m.id} className="card-box row-between">
          <div><h3>{m.title}</h3><strong style={{ color: '#A6563E' }}>€ {Number(m.price).toFixed(2)}</strong></div>
          <button onClick={async () => { await supabase.from('orders').insert([{ client_qr: client.qr_code, client_name: client.full_name, item_title: m.title, price: m.price }]); loadAll(client.qr_code); setTab('orders'); }} className="btn-dark">{t.orderBtn}</button>
        </div>
      ))}
      {tab === 'orders' && orders.map(o => <div key={o.id} className="card-box row-between"><div><h3>{o.item_title}</h3><span style={{ fontSize: 11, background: '#D5E2DC', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>{o.status}</span></div><strong>€ {Number(o.price).toFixed(2)}</strong></div>)}
      {tab === 'instawin' && (
        <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
          <Sparkles size={40} color="#C06C52" /><h3>{t.instaSub}</h3>
          {!scratched ? <button onClick={async () => { const w = Math.floor(Math.random()*15)+5; await supabase.from('clients').update({ points: client.points + w }).eq('id', client.id); setPrize(w); setScratched(true); loadAll(client.qr_code); }} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>{t.playBtn}</button> : <div className="c-sand-light" style={{ padding: 14, borderRadius: 12, width: '100%' }}><strong>{t.wonMsg} +{prize} {t.pts}!</strong></div>}
        </div>
      )}
    </div>
  );
}

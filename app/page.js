'use client';
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CreditCard, Gift, Tag, MessageCircle, Sparkles, Utensils, ShoppingBag, Store, User, ArrowLeft } from 'lucide-react';
import { MerchantPanel, ChatBox } from './MerchantView';

export default function GarfoClubApp() {
  const [role, setRole] = useState('client');
  const [tab, setTab] = useState('home');
  const [points, setPoints] = useState(45);
  const [scratched, setScratched] = useState(false);
  const [prize, setPrize] = useState(0);
  const [items, setItems] = useState([
    { id: 1, type: 'offer', title: 'Sconto 20% Cena Martedì', desc: 'Valido su tutto il menu alla carta', price: 0, pts: 0 },
    { id: 2, type: 'bonus', title: 'Pastel de Nata + Caffè Gratis', desc: 'Riscatta subito al banco', price: 0, pts: 30 },
    { id: 3, type: 'bonus', title: 'Buono Sconto 5€ sul Conto', desc: 'Spesa minima 25€', price: 0, pts: 50 },
    { id: 4, type: 'menu', title: 'Bacalhau à Brás Tradicional', desc: 'Ricetta tipica di Lisbona', price: 14.50, pts: 0 },
    { id: 5, type: 'menu', title: 'Menu Pranzo Executivo', desc: 'Piatto del giorno + bevanda + caffè', price: 11.90, pts: 0 }
  ]);
  const [orders, setOrders] = useState([{ id: 101, item: 'Menu Pranzo Executivo', price: 11.90, status: 'Pronto al ritiro' }]);
  const [messages, setMessages] = useState([{ id: 1, isM: true, text: 'Olá! Benvenuto nel GarfoClub LX!' }]);

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={() => setTab('home')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <span className="badge-lx">LX</span>
          <strong style={{ fontSize: 18 }}>GarfoClub LX</strong>
        </div>
        <button onClick={() => { setRole(role === 'client' ? 'merchant' : 'client'); setTab('home'); }} className="btn-role">
          {role === 'client' ? <><Store size={14}/> Ristorante</> : <><User size={14}/> Cliente</>}
        </button>
      </header>

      <main>
        {role === 'client' && tab === 'home' && (
          <div className="stack">
            <div onClick={() => setTab('card')} className="vip-card">
              <div className="row-between" style={{ marginBottom: 24 }}>
                <div><p style={{ fontSize: 11, color: '#D5E2DC', fontWeight: 700 }}>LISBOA VIP CARD</p><h2 style={{ fontSize: 20, marginTop: 2 }}>Marco Rossi</h2></div>
                <div className="pill-pts">Punti {points}</div>
              </div>
              <div className="row-between">
                <span style={{ fontFamily: 'monospace', fontSize: 14, color: '#D5E2DC' }}>LX-8492-VIP</span>
                <span className="btn-qr">Mostra QR <CreditCard size={14}/></span>
              </div>
            </div>

            <div className="grid-2">
              <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> Chat ({messages.length})</button>
              <button onClick={() => setTab('orders')} className="bar-btn c-sand-light"><ShoppingBag size={18}/> Ordini ({orders.length})</button>
            </div>

            <div className="grid-3">
              <button onClick={() => setTab('offers')} className="tile c-sage-pastel"><Tag size={24}/><span>Offerte</span></button>
              <button onClick={() => setTab('card')} className="tile c-terracotta"><CreditCard size={24}/><span>My Card</span></button>
              <button onClick={() => setTab('bonus')} className="tile c-sage-med"><Gift size={24}/><span>My Bonus</span></button>
              <button onClick={() => setTab('menu')} className="tile c-ochre"><Utensils size={24}/><span>Listino</span></button>
              <button onClick={() => setTab('instawin')} className="tile c-sage-leaf"><Sparkles size={24}/><span>InstaWin</span></button>
              <button onClick={() => setTab('chat')} className="tile c-sage-dust"><MessageCircle size={24}/><span>Chat</span></button>
            </div>
          </div>
        )}

        {role === 'client' && tab === 'card' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <Header title="La tua My Card" onBack={() => setTab('home')} />
            <div style={{ padding: 18, background: '#F6F7F4', borderRadius: 18, border: '2px dashed #5C7F70' }}><QRCodeSVG value="LX-8492-VIP" size={190} fgColor="#1C2420" /></div>
            <strong style={{ fontFamily: 'monospace', fontSize: 18 }}>LX-8492-VIP</strong>
            <strong style={{ color: '#A6563E', fontSize: 20 }}>Saldo: {points} Punti</strong>
          </div>
        )}

        {role === 'client' && tab === 'offers' && (
          <div className="stack"><Header title="Offerte Attive" onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'offer').map(o => <div key={o.id} className="card-box" style={{ borderLeft: '4px solid #C06C52' }}><h3>{o.title}</h3><p style={{ fontSize: 13, color: '#4A5550', marginTop: 4 }}>{o.desc}</p></div>)}
          </div>
        )}

        {role === 'client' && tab === 'bonus' && (
          <div className="stack"><Header title={`My Bonus (${points} pt)`} onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'bonus').map(b => (
              <div key={b.id} className="card-box row-between">
                <div><h3>{b.title}</h3><p style={{ fontSize: 12, color: '#4A5550' }}>{b.desc}</p><strong style={{ fontSize: 12, color: '#355245' }}>{b.pts} Punti</strong></div>
                <button onClick={() => { if(points < b.pts) return alert('Punti insufficienti'); setPoints(points - b.pts); setOrders([{id: Date.now(), item: 'BONUS: '+b.title, price: 0, status: 'Attivo in cassa'}, ...orders]); setTab('orders'); }} className="btn-dark">Riscatta</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'menu' && (
          <div className="stack"><Header title="Listino & Ordina" onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'menu').map(m => (
              <div key={m.id} className="card-box row-between">
                <div><h3>{m.title}</h3><p style={{ fontSize: 12, color: '#4A5550' }}>{m.desc}</p><strong style={{ color: '#A6563E' }}>€ {m.price.toFixed(2)}</strong></div>
                <button onClick={() => { setOrders([{id: Date.now(), item: m.title, price: m.price, status: 'In preparazione'}, ...orders]); setTab('orders'); }} className="btn-dark">Ordina</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'orders' && (
          <div className="stack"><Header title="I tuoi Ordini & Buoni" onBack={() => setTab('home')} />
            {orders.map(o => <div key={o.id} className="card-box row-between"><div><h3>{o.item}</h3><span style={{ fontSize: 11, background: '#D5E2DC', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>{o.status}</span></div><strong>{o.price > 0 ? `€ ${o.price.toFixed(2)}` : 'Gratis'}</strong></div>)}
          </div>
        )}

        {role === 'client' && tab === 'instawin' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}><Header title="InstaWin Giornaliero" onBack={() => setTab('home')} />
            <Sparkles size={40} color="#C06C52" /><h3>Vinci Punti Extra!</h3>
            {!scratched ? <button onClick={() => { const w = Math.floor(Math.random()*20)+5; setPoints(points+w); setPrize(w); setScratched(true); }} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center', fontSize: 14 }}>GIOCA ORA GRATIS</button> : <div className="c-sand-light" style={{ padding: 14, borderRadius: 12, width: '100%' }}><strong>Hai vinto +{prize} Punti!</strong></div>}
          </div>
        )}

        {role === 'merchant' && tab !== 'chat' && <MerchantPanel points={points} setPoints={setPoints} items={items} setItems={setItems} setTab={setTab} />}
        {tab === 'chat' && <ChatBox messages={messages} setMessages={setMessages} role={role} onBack={() => setTab('home')} />}
      </main>
    </div>
  );
}

function Header({ title, onBack }) {
  return <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', marginBottom: 4 }}><button onClick={onBack} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><ArrowLeft size={18}/></button><h2 style={{ fontSize: 16 }}>{title}</h2></div>;
}

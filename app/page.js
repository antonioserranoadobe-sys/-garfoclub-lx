'use client';
import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CreditCard, Gift, Tag, MessageCircle, Sparkles, Utensils, ShoppingBag, Store, User, ArrowLeft } from 'lucide-react';
import { MerchantPanel, ChatBox } from './MerchantView';
import { T } from './lang';

export default function GarfoClubApp() {
  const [lang, setLang] = useState('pt');
  const [role, setRole] = useState('client');
  const [tab, setTab] = useState('home');
  const [points, setPoints] = useState(45);
  const [scratched, setScratched] = useState(false);
  const [prize, setPrize] = useState(0);

  useEffect(() => {
    const sys = (navigator.language || 'pt').toLowerCase();
    if (sys.startsWith('it')) setLang('it');
    else if (sys.startsWith('en')) setLang('en');
    else setLang('pt');
  }, []);

  const t = T[lang];

  const [items, setItems] = useState([
    { id: 1, type: 'offer', title: 'Desconto 20% Jantar de Terça', desc: 'Válido em toda a ementa à carta em Lisboa', price: 0, pts: 0 },
    { id: 2, type: 'bonus', title: 'Pastel de Nata + Café Grátis', desc: 'Resgata já ao balcão', price: 0, pts: 30 },
    { id: 3, type: 'bonus', title: 'Vale Desconto 5€ na Conta', desc: 'Consumo mínimo 25€', price: 0, pts: 50 },
    { id: 4, type: 'menu', title: 'Bacalhau à Brás Tradicional', desc: 'Receita típica de Lisboa com azeitonas', price: 14.50, pts: 0 },
    { id: 5, type: 'menu', title: 'Menu Almoço Executivo', desc: 'Prato do dia + bebida + café', price: 11.90, pts: 0 }
  ]);
  const [orders, setOrders] = useState([{ id: 101, item: 'Menu Almoço Executivo', price: 11.90, status: 'Pronto a levantar' }]);
  const [messages, setMessages] = useState([{ id: 1, isM: true, text: 'Olá! Bem-vindo ao GarfoClub LX!' }]);

  const cycleLang = () => setLang(lang === 'pt' ? 'en' : lang === 'en' ? 'it' : 'pt');

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div onClick={() => setTab('home')} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <span className="badge-lx">LX</span>
          <strong style={{ fontSize: 17 }}>GarfoClub LX</strong>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button onClick={cycleLang} className="btn-role" style={{ padding: '6px 9px', textTransform: 'uppercase' }}>{lang}</button>
          <button onClick={() => { setRole(role === 'client' ? 'merchant' : 'client'); setTab('home'); }} className="btn-role">
            {role === 'client' ? <><Store size={14}/> {t.roleMerchant}</> : <><User size={14}/> {t.roleClient}</>}
          </button>
        </div>
      </header>

      <main>
        {role === 'client' && tab === 'home' && (
          <div className="stack">
            <div onClick={() => setTab('card')} className="vip-card">
              <div className="row-between" style={{ marginBottom: 24 }}>
                <div><p style={{ fontSize: 11, color: '#D5E2DC', fontWeight: 700 }}>{t.vip}</p><h2 style={{ fontSize: 20, marginTop: 2 }}>Marco Rossi</h2></div>
                <div className="pill-pts">{t.pts} {points}</div>
              </div>
              <div className="row-between">
                <span style={{ fontFamily: 'monospace', fontSize: 14, color: '#D5E2DC' }}>LX-8492-VIP</span>
                <span className="btn-qr">{t.showQr} <CreditCard size={14}/></span>
              </div>
            </div>

            <div className="grid-2">
              <button onClick={() => setTab('chat')} className="bar-btn c-sage-light"><MessageCircle size={18}/> {t.chat} ({messages.length})</button>
              <button onClick={() => setTab('orders')} className="bar-btn c-sand-light"><ShoppingBag size={18}/> {t.orders} ({orders.length})</button>
            </div>

            <div className="grid-3">
              <button onClick={() => setTab('offers')} className="tile c-sage-pastel"><Tag size={24}/><span>{t.offers}</span></button>
              <button onClick={() => setTab('card')} className="tile c-terracotta"><CreditCard size={24}/><span>{t.myCard}</span></button>
              <button onClick={() => setTab('bonus')} className="tile c-sage-med"><Gift size={24}/><span>{t.myBonus}</span></button>
              <button onClick={() => setTab('menu')} className="tile c-ochre"><Utensils size={24}/><span>{t.menu}</span></button>
              <button onClick={() => setTab('instawin')} className="tile c-sage-leaf"><Sparkles size={24}/><span>{t.instaWin}</span></button>
              <button onClick={() => setTab('chat')} className="tile c-sage-dust"><MessageCircle size={24}/><span>{t.chat}</span></button>
            </div>
          </div>
        )}

        {role === 'client' && tab === 'card' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <Header title={t.cardTitle} onBack={() => setTab('home')} />
            <div style={{ padding: 18, background: '#F6F7F4', borderRadius: 18, border: '2px dashed #5C7F70' }}><QRCodeSVG value="LX-8492-VIP" size={190} fgColor="#1C2420" /></div>
            <strong style={{ fontFamily: 'monospace', fontSize: 18 }}>LX-8492-VIP</strong>
            <strong style={{ color: '#A6563E', fontSize: 20 }}>{t.bal}: {points} {t.pts}</strong>
          </div>
        )}

        {role === 'client' && tab === 'offers' && (
          <div className="stack"><Header title={t.offersTitle} onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'offer').map(o => <div key={o.id} className="card-box" style={{ borderLeft: '4px solid #C06C52' }}><h3>{o.title}</h3><p style={{ fontSize: 13, color: '#4A5550', marginTop: 4 }}>{o.desc}</p></div>)}
          </div>
        )}

        {role === 'client' && tab === 'bonus' && (
          <div className="stack"><Header title={`${t.bonusTitle} (${points})`} onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'bonus').map(b => (
              <div key={b.id} className="card-box row-between">
                <div><h3>{b.title}</h3><p style={{ fontSize: 12, color: '#4A5550' }}>{b.desc}</p><strong style={{ fontSize: 12, color: '#355245' }}>{b.pts} {t.pts}</strong></div>
                <button onClick={() => { if(points < b.pts) return alert(t.noPts); setPoints(points - b.pts); setOrders([{id: Date.now(), item: 'BONUS: '+b.title, price: 0, status: t.activeCash}, ...orders]); setTab('orders'); }} className="btn-dark">{t.redeem}</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'menu' && (
          <div className="stack"><Header title={t.menuTitle} onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'menu').map(m => (
              <div key={m.id} className="card-box row-between">
                <div><h3>{m.title}</h3><p style={{ fontSize: 12, color: '#4A5550' }}>{m.desc}</p><strong style={{ color: '#A6563E' }}>€ {m.price.toFixed(2)}</strong></div>
                <button onClick={() => { setOrders([{id: Date.now(), item: m.title, price: m.price, status: t.prep}, ...orders]); setTab('orders'); }} className="btn-dark">{t.orderBtn}</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'orders' && (
          <div className="stack"><Header title={t.ordersTitle} onBack={() => setTab('home')} />
            {orders.map(o => <div key={o.id} className="card-box row-between"><div><h3>{o.item}</h3><span style={{ fontSize: 11, background: '#D5E2DC', padding: '2px 8px', borderRadius: 6, fontWeight: 700 }}>{o.status}</span></div><strong>{o.price > 0 ? `€ ${o.price.toFixed(2)}` : 'Grátis'}</strong></div>)}
          </div>
        )}

        {role === 'client' && tab === 'instawin' && (
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}><Header title={t.instaTitle} onBack={() => setTab('home')} />
            <Sparkles size={40} color="#C06C52" /><h3>{t.instaSub}</h3>
            {!scratched ? <button onClick={() => { const w = Math.floor(Math.random()*20)+5; setPoints(points+w); setPrize(w); setScratched(true); }} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center', fontSize: 14 }}>{t.playBtn}</button> : <div className="c-sand-light" style={{ padding: 14, borderRadius: 12, width: '100%' }}><strong>{t.wonMsg} +{prize} {t.pts}!</strong></div>}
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

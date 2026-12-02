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
    <div className="max-w-md mx-auto min-h-screen bg-[#F6F7F4] text-[#1C2420] flex flex-col shadow-xl">
      <header className="bg-[#355245] text-[#F6F7F4] px-4 py-3.5 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-2" onClick={() => setTab('home')}>
          <span className="bg-[#C06C52] text-white font-black px-2 py-0.5 rounded text-sm">LX</span>
          <span className="font-bold text-lg tracking-tight">GarfoClub <span className="text-[#D5E2DC]">LX</span></span>
        </div>
        <button onClick={() => { setRole(role === 'client' ? 'merchant' : 'client'); setTab('home'); }} className="flex items-center gap-1.5 bg-[#E6ECE8] text-[#1C2420] px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
          {role === 'client' ? <><Store size={14} className="text-[#355245]"/> Ristorante</> : <><User size={14} className="text-[#C06C52]"/> Cliente</>}
        </button>
      </header>

      <main className="flex-1 p-4 pb-20">
        {role === 'client' && tab === 'home' && (
          <div className="space-y-4">
            <div onClick={() => setTab('card')} className="bg-gradient-to-br from-[#4A6B5D] to-[#2F483D] text-[#F6F7F4] rounded-2xl p-5 shadow-md border border-[#8BA89A]/40 cursor-pointer">
              <div className="flex justify-between items-start mb-6">
                <div><p className="text-xs text-[#D5E2DC] tracking-wider font-bold">LISBOA VIP CARD</p><h2 className="text-xl font-bold mt-0.5">Marco Rossi</h2></div>
                <div className="bg-[#F6F7F4] text-[#1C2420] px-3.5 py-1 rounded-full font-extrabold text-sm shadow-sm">Punti {points}</div>
              </div>
              <div className="flex justify-between items-end">
                <p className="font-mono text-sm text-[#D5E2DC]">LX-8492-VIP</p>
                <span className="bg-[#C06C52] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm">Mostra QR <CreditCard size={14}/></span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setTab('chat')} className="bg-[#DCE5DF] text-[#1C2420] border border-[#B8C9BF] p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm"><MessageCircle size={18} className="text-[#355245]"/> Chat ({messages.length})</button>
              <button onClick={() => setTab('orders')} className="bg-[#EFE6DD] text-[#1C2420] border border-[#D9C6B4] p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm"><ShoppingBag size={18} className="text-[#A6563E]"/> Ordini ({orders.length})</button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <Tile icon={<Tag size={24} className="text-[#2F483D]"/>} label="Offerte" color="bg-[#D5E2DC] text-[#1C2420]" onClick={() => setTab('offers')} />
              <Tile icon={<CreditCard size={24} className="text-white"/>} label="My Card" color="bg-[#C06C52] text-white" onClick={() => setTab('card')} />
              <Tile icon={<Gift size={24} className="text-white"/>} label="My Bonus" color="bg-[#5C7F70] text-white" onClick={() => setTab('bonus')} />
              <Tile icon={<Utensils size={24} className="text-[#1C2420]"/>} label="Listino" color="bg-[#E3CBB3] text-[#1C2420]" onClick={() => setTab('menu')} />
              <Tile icon={<Sparkles size={24} className="text-white"/>} label="InstaWin" color="bg-[#739686] text-white" onClick={() => setTab('instawin')} />
              <Tile icon={<MessageCircle size={24} className="text-[#1C2420]"/>} label="Chat" color="bg-[#C7D7CE] text-[#1C2420]" onClick={() => setTab('chat')} />
            </div>
          </div>
        )}

        {role === 'client' && tab === 'card' && (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-[#DCE5DF] space-y-4">
            <Header title="La tua My Card" onBack={() => setTab('home')} />
            <div className="bg-[#F6F7F4] p-5 rounded-2xl inline-block border-2 border-dashed border-[#5C7F70]"><QRCodeSVG value="LX-8492-VIP" size={190} fgColor="#1C2420" /></div>
            <p className="font-mono font-bold text-lg text-[#1C2420]">LX-8492-VIP</p>
            <p className="text-[#A6563E] font-extrabold text-xl">Saldo: {points} Punti</p>
          </div>
        )}

        {role === 'client' && tab === 'offers' && (
          <div className="space-y-3"><Header title="Offerte Attive" onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'offer').map(o => <div key={o.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-[#C06C52]"><h3 className="font-bold text-[#1C2420]">{o.title}</h3><p className="text-sm text-[#4A5550]">{o.desc}</p></div>)}
          </div>
        )}

        {role === 'client' && tab === 'bonus' && (
          <div className="space-y-3"><Header title={`My Bonus (${points} pt)`} onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'bonus').map(b => (
              <div key={b.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#DCE5DF] flex justify-between items-center">
                <div><h3 className="font-bold text-[#1C2420]">{b.title}</h3><p className="text-xs text-[#4A5550]">{b.desc}</p><span className="text-xs font-bold text-[#355245]">{b.pts} Punti</span></div>
                <button onClick={() => { if(points < b.pts) return alert('Punti insufficienti'); setPoints(points - b.pts); setOrders([{id: Date.now(), item: 'BONUS: '+b.title, price: 0, status: 'Attivo in cassa'}, ...orders]); setTab('orders'); }} className="bg-[#5C7F70] text-white px-3 py-2 rounded-lg text-xs font-bold">Riscatta</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'menu' && (
          <div className="space-y-3"><Header title="Listino & Ordina" onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'menu').map(m => (
              <div key={m.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#EFE6DD] flex justify-between items-center">
                <div><h3 className="font-bold text-[#1C2420]">{m.title}</h3><p className="text-xs text-[#4A5550]">{m.desc}</p><p className="font-extrabold text-[#A6563E]">€ {m.price.toFixed(2)}</p></div>
                <button onClick={() => { setOrders([{id: Date.now(), item: m.title, price: m.price, status: 'In preparazione'}, ...orders]); setTab('orders'); }} className="bg-[#355245] text-white px-3 py-2 rounded-lg text-xs font-bold">Ordina</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'orders' && (
          <div className="space-y-3"><Header title="I tuoi Ordini & Buoni" onBack={() => setTab('home')} />
            {orders.map(o => <div key={o.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#DCE5DF] flex justify-between items-center"><div><h3 className="font-bold text-[#1C2420]">{o.item}</h3><span className="text-xs bg-[#D5E2DC] text-[#2F483D] px-2 py-0.5 rounded font-bold">{o.status}</span></div><span className="font-bold text-sm text-[#1C2420]">{o.price > 0 ? `€ ${o.price.toFixed(2)}` : 'Gratis'}</span></div>)}
          </div>
        )}

        {role === 'client' && tab === 'instawin' && (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-[#DCE5DF] space-y-4"><Header title="InstaWin Giornaliero" onBack={() => setTab('home')} />
            <Sparkles size={40} className="mx-auto text-[#C06C52]" /><h3 className="font-extrabold text-lg text-[#1C2420]">Vinci Punti Extra!</h3>
            {!scratched ? <button onClick={() => { const w = Math.floor(Math.random()*20)+5; setPoints(points+w); setPrize(w); setScratched(true); }} className="w-full bg-[#C06C52] text-white py-4 rounded-xl font-extrabold shadow-sm">GIOCA ORA GRATIS</button> : <div className="bg-[#EFE6DD] p-4 rounded-xl border border-[#C06C52]"><p className="font-bold text-[#1C2420]">Hai vinto +{prize} Punti!</p></div>}
          </div>
        )}

        {role === 'merchant' && tab !== 'chat' && <MerchantPanel points={points} setPoints={setPoints} items={items} setItems={setItems} setTab={setTab} />}
        {tab === 'chat' && <ChatBox messages={messages} setMessages={setMessages} role={role} onBack={() => setTab('home')} />}
      </main>
    </div>
  );
}

function Tile({ icon, label, color, onClick }) {

' use client';
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CreditCard, Gift, Tag, MessageCircle, Sparkles, Utensils, ShoppingBag, Store, User, Plus, Check, Send, ArrowLeft, Camera, Award } from 'lucide-react';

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
  const [messages, setMessages] = useState([{ id: 1, sender: 'Ristorante Alfama LX', isM: true, text: 'Olá! Benvenuto nel GarfoClub LX!' }]);
  const [msg, setMsg] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [cat, setCat] = useState('offer');
  const [addPts, setAddPts] = useState('15');

  const playWin = () => {
    if (scratched) return;
    const won = Math.floor(Math.random() * 20) + 5;
    setPoints(points + won);
    setPrize(won);
    setScratched(true);
  };

  const addItem = (e) => {
    e.preventDefault();
    if (!title) return;
    setItems([{ id: Date.now(), type: cat, title, desc, price: parseFloat(val) || 0, pts: parseInt(val) || 30 }, ...items]);
    setTitle(''); setDesc(''); setVal('');
    alert('Pubblicato!');
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-100 flex flex-col shadow-xl">
      <header className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2" onClick={() => setTab('home')}>
          <span className="bg-amber-500 text-gray-900 font-black px-2 py-0.5 rounded text-sm">LX</span>
          <span className="font-bold text-lg">GarfoClub <span className="text-amber-400">LX</span></span>
        </div>
        <button onClick={() => { setRole(role === 'client' ? 'merchant' : 'client'); setTab('home'); }} className="flex items-center gap-1 bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-full text-xs font-bold text-amber-400">
          {role === 'client' ? <><Store size={14}/> Ristorante</> : <><User size={14}/> Cliente</>}
        </button>
      </header>

      <main className="flex-1 p-4 pb-20">
        {role === 'client' && tab === 'home' && (
          <div className="space-y-4">
            <div onClick={() => setTab('card')} className="bg-gradient-to-br from-gray-900 to-black text-white rounded-2xl p-5 shadow-lg border border-amber-500/30 cursor-pointer">
              <div className="flex justify-between items-start mb-6">
                <div><p className="text-xs text-amber-400 font-bold">LISBOA VIP CARD</p><h2 className="text-xl font-bold">Marco Rossi</h2></div>
                <div className="bg-white text-gray-900 px-3 py-1 rounded-full font-extrabold text-sm">Punti {points}</div>
              </div>
              <div className="flex justify-between items-end">
                <p className="font-mono text-sm text-amber-300">LX-8492-VIP</p>
                <span className="bg-amber-500 text-gray-900 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1">Mostra QR <CreditCard size={14}/></span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setTab('chat')} className="bg-amber-400 text-gray-900 p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2"><MessageCircle size={18}/> Chat ({messages.length})</button>
              <button onClick={() => setTab('orders')} className="bg-gray-800 text-white p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2"><ShoppingBag size={18}/> Ordini ({orders.length})</button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Tile icon={<Tag size={24}/>} label="Offerte" color="bg-slate-800" onClick={() => setTab('offers')} />
              <Tile icon={<CreditCard size={24}/>} label="My Card" color="bg-red-600" onClick={() => setTab('card')} />
              <Tile icon={<Gift size={24}/>} label="My Bonus" color="bg-emerald-700" onClick={() => setTab('bonus')} />
              <Tile icon={<Utensils size={24}/>} label="Listino" color="bg-amber-600" onClick={() => setTab('menu')} />
              <Tile icon={<Sparkles size={24}/>} label="InstaWin" color="bg-purple-700" onClick={() => setTab('instawin')} />
              <Tile icon={<MessageCircle size={24}/>} label="Chat" color="bg-blue-700" onClick={() => setTab('chat')} />
            </div>
          </div>
        )}

        {role === 'client' && tab === 'card' && (
          <div className="bg-white rounded-2xl p-6 text-center shadow space-y-4">
            <Header title="La tua My Card" onBack={() => setTab('home')} />
            <div className="bg-gray-50 p-5 rounded-2xl inline-block border-2 border-dashed border-amber-500"><QRCodeSVG value="LX-8492-VIP" size={190} /></div>
            <p className="font-mono font-bold text-lg">LX-8492-VIP</p>
            <p className="text-amber-600 font-extrabold text-xl">Saldo: {points} Punti</p>
          </div>
        )}

        {role === 'client' && tab === 'offers' && (
          <div className="space-y-3">
            <Header title="Offerte Attive" onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'offer').map(o => (
              <div key={o.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-amber-500">
                <h3 className="font-bold">{o.title}</h3><p className="text-sm text-gray-600">{o.desc}</p>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'bonus' && (
          <div className="space-y-3">
            <Header title={`My Bonus (${points} pt)`} onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'bonus').map(b => (
              <div key={b.id} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                <div><h3 className="font-bold">{b.title}</h3><p className="text-xs text-gray-500">{b.desc}</p><span className="text-xs font-bold text-emerald-700">{b.pts} Punti</span></div>
                <button onClick={() => { if(points < b.pts) return alert('Punti insufficienti'); setPoints(points - b.pts); setOrders([{id: Date.now(), item: 'BONUS: '+b.title, price: 0, status: 'Attivo in cassa'}, ...orders]); setTab('orders'); }} className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-xs font-bold">Riscatta</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'menu' && (
          <div className="space-y-3">
            <Header title="Listino & Ordina" onBack={() => setTab('home')} />
            {items.filter(i => i.type === 'menu').map(m => (
              <div key={m.id} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                <div><h3 className="font-bold">{m.title}</h3><p className="text-xs text-gray-500">{m.desc}</p><p className="font-extrabold text-amber-600">€ {m.price.toFixed(2)}</p></div>
                <button onClick={() => { setOrders([{id: Date.now(), item: m.title, price: m.price, status: 'In preparazione'}, ...orders]); setTab('orders'); }} className="bg-gray-900 text-white px-3 py-2 rounded-lg text-xs font-bold">Ordina</button>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'orders' && (
          <div className="space-y-3">
            <Header title="I tuoi Ordini & Buoni" onBack={() => setTab('home')} />
            {orders.map(o => (
              <div key={o.id} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
                <div><h3 className="font-bold">{o.item}</h3><span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded font-bold">{o.status}</span></div>
                <span className="font-bold text-sm">{o.price > 0 ? `€ ${o.price.toFixed(2)}` : 'Gratis'}</span>
              </div>
            ))}
          </div>
        )}

        {role === 'client' && tab === 'instawin' && (
          <div className="bg-white rounded-2xl p-6 text-center shadow space-y-4">
            <Header title="InstaWin Giornaliero" onBack={() => setTab('home')} />
            <Sparkles size={40} className="mx-auto text-purple-600" />
            <h3 className="font-extrabold text-lg">Vinci Punti Extra!</h3>
            {!scratched ? <button onClick={playWin} className="w-full bg-purple-600 text-white py-4 rounded-xl font-extrabold">GIOCA ORA GRATIS</button> : <div className="bg-amber-50 p-4 rounded-xl border border-amber-400"><p className="font-bold">Hai vinto +{prize} Punti!</p></div>}
          </div>
        )}

        {role === 'merchant' && tab !== 'chat' && (
          <div className="space-y-4">
            <div className="bg-amber-500 text-gray-900 p-4 rounded-2xl font-bold">Pannello Ristoratore LX</div>
            <div className="bg-white p-4 rounded-2xl shadow-sm space-y-2">

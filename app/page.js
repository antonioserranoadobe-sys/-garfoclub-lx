'use client';
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  CreditCard, Gift, Tag, MessageCircle, Sparkles, 
  Utensils, ShoppingBag, Store, User, Plus, Check, 
  Send, ArrowLeft, Camera, Award
} from 'lucide-react';

export default function GarfoClubApp() {
  const [role, setRole] = useState('client');
  const [tab, setTab] = useState('home');
  
  const [points, setPoints] = useState(45);
  const [clientName] = useState('Marco Rossi');
  const [cardCode] = useState('LX-8492-VIP');
  const [scratchedToday, setScratchedToday] = useState(false);
  const [winPrize, setWinPrize] = useState(null);

  const [items, setItems] = useState([
    { id: 1, type: 'offer', title: 'Sconto 20% Cena del Martedì', desc: 'Valido su tutto il menu alla carta a Lisbona', price: 0, pts: 0 },
    { id: 2, type: 'offer', title: 'Aperitivo Português 2x1', desc: 'Dalle 18:00 alle 20:00 tutti i giorni', price: 0, pts: 0 },
    { id: 3, type: 'bonus', title: 'Pastel de Nata + Caffè Gratis', desc: 'Riscatta subito al banco', price: 0, pts: 30 },
    { id: 4, type: 'bonus', title: 'Buono Sconto 5€ sul Conto', desc: 'Su una spesa minima di 25€', price: 0, pts: 50 },
    { id: 5, type: 'menu', title: 'Bacalhau à Brás Tradicional', desc: 'Ricetta tipica di Lisbona con olive nere', price: 14.50, pts: 0 },
    { id: 6, type: 'menu', title: 'Menu Pranzo Executivo', desc: 'Piatto del giorno + bevanda + caffè', price: 11.90, pts: 0 },
    { id: 7, type: 'menu', title: 'Polvo à Lagareiro', desc: 'Polpo arrosto con patate al forno e olio d’oliva', price: 18.00, pts: 0 },
  ]);

  const [orders, setOrders] = useState([
    { id: 101, item: 'Menu Pranzo Executivo', price: 11.90, status: 'Pronto al ritiro', date: 'Oggi, 13:15' }
  ]);

  const [messages, setMessages] = useState([
    { id: 1, sender: 'Ristorante Alfama LX', isMerchant: true, text: 'Olá! Benvenuto nel GarfoClub LX. Hai 45 punti pronti da usare!' }
  ]);
  const [newMsg, setNewMsg] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newType, setNewType] = useState('offer');
  const [pointsToAdd, setPointsToAdd] = useState('15');

  const handleOrder = (item) => {
    const order = {
      id: Date.now(),
      item: item.title,
      price: item.price,
      status: 'In preparazione',
      date: 'Adesso'
    };
    setOrders([order, ...orders]);
    alert(`Ordine inviato: ${item.title}! Controlla la sezione Ordini.`);
    setTab('orders');
  };

  const handleRedeemBonus = (bonus) => {
    if (points < bonus.pts) {
      alert(`Ti servono ${bonus.pts} punti. Al momento hai ${points} punti.`);
      return;
    }
    setPoints(points - bonus.pts);
    const order = {
      id: Date.now(),
      item: `BONUS: ${bonus.title}`,
      price: 0,
      status: 'Buono Attivo - Mostra in cassa',
      date: 'Adesso'
    };
    setOrders([order, ...orders]);
    alert(`Hai riscattato: ${bonus.title}! Trovi il buono nella sezione Ordini.`);
    setTab('orders');
  };

  const handleInstaWin = () => {
    if (scratchedToday) return;
    const prizes =[5, 10, 15, 20, 50];
    const won = prizes[Math.floor(Math.random() * prizes.length)];
    setPoints(points + won);
    setWinPrize(won);
    setScratchedToday(true);
  };

  const sendMessage = () => {
    if (!newMsg.trim()) return;
    setMessages([...messages, {
      id: Date.now(),
      sender: role === 'merchant' ? 'Ristorante Alfama LX' : clientName,
      isMerchant: role === 'merchant',
      text: newMsg
    }]);
    setNewMsg('');
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newTitle) return;
    setItems([{
      id: Date.now(),
      type: newType,
      title: newTitle,
      desc: newDesc,
      price: parseFloat(newPrice) || 0,
      pts: parseInt(newPrice) || 30
    }, ...items]);
    setNewTitle('');
    setNewDesc('');
    setNewPrice('');
    alert('Pubblicato con successo!');
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-100 flex flex-col shadow-xl">
      <header className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2" onClick={() => setTab('home')}>
          <div className="bg-amber-500 text-gray-900 font-black px-2 py-1 rounded text-sm">LX</div>
          <span className="font-bold text-lg tracking-tight">GarfoClub <span className="text-amber-400">LX</span></span>
        </div>
        <button 
          onClick={() => { setRole(role === 'client' ? 'merchant' : 'client'); setTab('home'); }}
          className="flex items-center gap-1.5 bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-full text-xs font-semibold text-amber-400"
        >
          {role === 'client' ? <><Store size={14}/> Vista Ristorante</> : <><User size={14}/> Vista Cliente</>}
        </button>
      </header>

      <main className="flex-1 p-4 pb-24">
        {role === 'client' && (
          <>
            {tab === 'home' && (
              <div className="space-y-4">
                <div 
                  onClick={() => setTab('card')}
                  className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white rounded-2xl p-5 shadow-lg relative overflow-hidden cursor-pointer border border-amber-500/30"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-xs text-amber-400 uppercase tracking-widest font-semibold">Lisboa VIP Member</p>
                      <h2 className="text-xl font-bold mt-0.5">{clientName}</h2>
                    </div>
                    <div className="bg-white text-gray-900 px-3 py-1 rounded-full font-extrabold text-sm shadow">
                      Punti {points}
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[11px] text-gray-400">CODICE TESSERA</p>
                      <p className="font-mono text-sm tracking-wider text-amber-300">{cardCode}</p>
                    </div>
                    <div className="bg-amber-500 text-gray-900 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1">
                      Mostra QR <CreditCard size={14}/>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setTab('chat')} className="bg-amber-400 text-gray-900 p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm">
                    <MessageCircle size={18}/> {messages.length} Messaggi Chat
                  </button>
                  <button onClick={() => setTab('orders')} className="bg-gray-800 text-white p-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm">
                    <ShoppingBag size={18}/> I miei Ordini ({orders.length})
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1">
                  <MenuTile icon={<Tag size={26}/>} label="Offerte" color="bg-slate-800" onClick={() => setTab('offers')} />
                  <MenuTile icon={<CreditCard size={26}/>} label="My Card" color="bg-red-600" onClick={() => setTab('card')} />
                  <MenuTile icon={<Gift size={26}/>} label="My Bonus" color="bg-emerald-700" onClick={() => setTab('bonus')} />
                  <MenuTile icon={<Utensils size={26}/>} label="Listino" color="bg-amber-600" onClick={() => setTab('menu')} />
                  <MenuTile icon={<Sparkles size={26}/>} label="InstaWin" color="bg-purple-700" onClick={() => setTab('instawin')} />
                  <MenuTile icon={<MessageCircle size={26}/>} label="Chat" color="bg-blue-700" onClick={() => setTab('chat')} />
                </div>

                <div onClick={() => setTab('card')} className="bg-white p-3.5 rounded-xl border border-gray-200 text-center shadow-sm cursor-pointer">
                  <p className="text-xs font-bold text-gray-800">Vai in <span className="text-red-600">My Card</span> per mostrare il QR Code al ristoratore</p>
                </div>
              </div>
            )}

            {tab === 'card' && (
              <div className="bg-white rounded-2xl p-6 text-center shadow-md space-y-4">
                <BackHeader title="La tua My Card" onBack={() => setTab('home')} />
                <p className="text-sm text-gray-600">Mostra questo codice in cassa per accumulare punti o usare i tuoi buoni sconto.</p>
                <div className="bg-gray-50 p-6 rounded-2xl inline-block border-2 border-dashed border-amber-500">
                  <QRCodeSVG value={cardCode} size={200} />
                </div>
                <div>
                  <p className="font-mono font-bold text-lg text-gray-900">{cardCode}</p>
                  <p className="text-amber-600 font-extrabold text-xl mt-1">Saldo: {points} Punti</p>
                </div>
              </div>
            )}

            {tab === 'offers' && (
              <div className="space-y-3">
                <BackHeader title="Offerte del Ristorante" onBack={() => setTab('home')} />
                {items.filter(i => i.type === 'offer').map(offer => (
                  <div key={offer.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-amber-500">
                    <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Offerta Attiva</span>
                    <h3 className="font-bold text-gray-900 mt-1">{offer.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{offer.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'bonus' && (

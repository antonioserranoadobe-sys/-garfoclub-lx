'use client';
import React, { useState } from 'react';
import { Store, Camera, Award, MessageCircle, Send, ArrowLeft } from 'lucide-react';

export function MerchantPanel({ points, setPoints, items, setItems, setTab }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [cat, setCat] = useState('offer');
  const [addPts, setAddPts] = useState('15');

  const addItem = (e) => {
    e.preventDefault();
    if (!title) return;
    setItems([{ id: Date.now(), type: cat, title, desc, price: parseFloat(val) || 0, pts: parseInt(val) || 30 }, ...items]);
    setTitle(''); setDesc(''); setVal('');
    alert('Pubblicato!');
  };

  return (
    <div className="space-y-4">
      <div className="bg-amber-500 text-gray-900 p-4 rounded-2xl font-bold flex items-center gap-2"><Store size={20}/> Pannello Ristoratore LX</div>
      <div className="bg-white p-4 rounded-2xl shadow-sm space-y-2">
        <h3 className="font-bold flex items-center gap-2"><Camera size={18} className="text-red-600"/> Carica Punti (Saldo: {points} pt)</h3>
        <div className="flex gap-2">
          <input type="number" value={addPts} onChange={e => setAddPts(e.target.value)} className="border rounded-lg px-3 py-2 w-24 font-bold text-center" />
          <button onClick={() => { setPoints(points + (parseInt(addPts)||0)); alert('Punti caricati!'); }} className="flex-1 bg-green-600 text-white font-bold rounded-lg py-2 text-sm">+ Assegna Punti</button>
        </div>
      </div>
      <form onSubmit={addItem} className="bg-white p-4 rounded-2xl shadow-sm space-y-2">
        <h3 className="font-bold flex items-center gap-2"><Award size={18} className="text-amber-600"/> Pubblica Novità</h3>
        <select value={cat} onChange={e => setCat(e.target.value)} className="w-full border rounded-lg p-2 text-sm bg-gray-50 font-bold">
          <option value="offer">Nuova Offerta</option><option value="menu">Nuovo Piatto Listino</option><option value="bonus">Nuovo Buono Sconto</option>
        </select>
        <input type="text" placeholder="Titolo" value={title} onChange={e => setTitle(e.target.value)} className="w-full border rounded-lg p-2 text-sm" required />
        <input type="text" placeholder="Descrizione" value={desc} onChange={e => setDesc(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />
        {cat !== 'offer' && <input type="number" step="0.01" placeholder={cat === 'menu' ? "Prezzo €" : "Punti richiesti"} value={val} onChange={e => setVal(e.target.value)} className="w-full border rounded-lg p-2 text-sm" />}
        <button type="submit" className="w-full bg-gray-900 text-white font-bold py-2.5 rounded-lg text-sm">Pubblica</button>
      </form>
      <button onClick={() => setTab('chat')} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"><MessageCircle size={18}/> Apri Chat Clienti</button>
    </div>
  );
}

export function ChatBox({ messages, setMessages, role, onBack }) {
  const [msg, setMsg] = useState('');
  return (
    <div className="bg-white rounded-2xl shadow flex flex-col h-[70vh]">
      <div className="p-3 border-b flex items-center gap-2"><button onClick={onBack} className="p-1.5 bg-gray-100 rounded-lg"><ArrowLeft size={18}/></button><h2 className="font-extrabold">Chat Diretta</h2></div>
      <div className="flex-1 p-4 overflow-y-auto space-y-2">
        {messages.map(m => (
          <div key={m.id} className={`flex flex-col ${m.isM === (role === 'merchant') ? 'items-end' : 'items-start'}`}>
            <div className={`px-3 py-2 rounded-2xl text-sm ${m.isM === (role === 'merchant') ? 'bg-gray-900 text-white' : 'bg-amber-100 text-gray-900'}`}>{m.text}</div>
          </div>
        ))}
      </div>
      <div className="p-3 border-t flex gap-2">
        <input type="text" value={msg} onChange={e => setMsg(e.target.value)} placeholder="Messaggio..." className="flex-1 border rounded-full px-4 py-2 text-sm" />
        <button onClick={() => { if(!msg.trim()) return; setMessages([...messages, {id: Date.now(), isM: role === 'merchant', text: msg}]); setMsg(''); }} className="bg-amber-500 p-2.5 rounded-full"><Send size={18}/></button>
      </div>
    </div>
  );
}

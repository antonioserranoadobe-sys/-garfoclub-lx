'use client';
import React, { useState } from 'react';
import { Utensils, CheckCircle2 } from 'lucide-react';

export function LunchSection({ stamps, lunchItem, onOrderLunch }) {
  const parts = (lunchItem?.description || 'Sopa do dia | Bacalhau à Brás, Frango Grelhado | Água + Café').split('|');
  const starters = (parts[0] || 'Sopa do dia').split(',').map(s => s.trim());
  const mains = (parts[1] || 'Prato do dia').split(',').map(s => s.trim());
  const drinks = (parts[2] || 'Água + Café').split(',').map(s => s.trim());

  const [selS, setSelS] = useState(starters[0]);
  const [selM, setSelM] = useState(mains[0]);
  const [selD, setSelD] = useState(drinks[0]);

  return (
    <div className="stack">
      <div className="card-box" style={{ borderLeft: '4px solid #5C7F70' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <strong style={{ fontSize: 14, color: '#2F483D' }}>Cartão Almoço 5+1 Grátis</strong>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#C06C52' }}>{stamps}/5 Almoços</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} style={{
              padding: '8px 0', borderRadius: 10, textAlign: 'center', fontSize: 11, fontWeight: 800,
              background: n === 6 ? (stamps >= 5 ? '#C06C52' : '#EFE6DD') : (n <= stamps ? '#5C7F70' : '#E6ECE8'),
              color: (n <= stamps || (n === 6 && stamps >= 5)) ? '#fff' : '#1C2420'
            }}>
              {n === 6 ? 'GRÁTIS' : `${n}º`}
            </div>
          ))}
        </div>
      </div>

      {lunchItem && (
        <div className="card-box stack">
          <div className="row-between">
            <h3 style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> {lunchItem.title}</h3>
            <strong style={{ color: '#A6563E', fontSize: 16 }}>€ {Number(lunchItem.price).toFixed(2)}</strong>
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#4A5550' }}>1. Entrada:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {starters.map(s => <button key={s} onClick={() => setSelS(s)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: selS === s ? '#355245' : '#E6ECE8', color: selS === s ? '#fff' : '#1C2420' }}>{s}</button>)}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#4A5550' }}>2. Prato Principal:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {mains.map(m => <button key={m} onClick={() => setSelM(m)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: selM === m ? '#355245' : '#E6ECE8', color: selM === m ? '#fff' : '#1C2420' }}>{m}</button>)}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#4A5550' }}>3. Bebida & Café:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {drinks.map(d => <button key={d} onClick={() => setSelD(d)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: selD === d ? '#355245' : '#E6ECE8', color: selD === d ? '#fff' : '#1C2420' }}>{d}</button>)}
            </div>
          </div>
          <button onClick={() => onOrderLunch(`Executivo: ${selS} + ${selM} + ${selD}`, stamps >= 5 ? 0 : lunchItem.price)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center', fontSize: 13 }}>
            <CheckCircle2 size={16}/> {stamps >= 5 ? 'Pedir 6º Almoço GRÁTIS!' : 'Pedir Menu Executivo'}
          </button>
        </div>
      )}
    </div>
  );
}

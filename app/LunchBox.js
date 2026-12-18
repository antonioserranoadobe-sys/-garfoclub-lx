'use client';
import {DishPhoto} from './DishPhoto';
import {euro as formatPrice} from './format.mjs';
import React, { useState, useEffect } from 'react';
import { Utensils, CheckCircle2, X } from 'lucide-react';

const LB_TEXT = {
  en: {
    cardTitle: 'Lunch Card 5+1 Free', lunches: 'Lunches', free: 'FREE',
    execTitle: 'Executive Lunch Menu',
    step1: '1. Starter (tap to view):', step2: '2. Main Course (tap to view):', step3: '3. Drink & Coffee:',
    orderFree: 'Order 6th Lunch FREE!', orderExec: 'Order Executive Menu',
    catStart: 'Executive Menu Starter', catMain: 'Executive Menu Main Course',
    modalDesc: 'Included in today’s Executive Menu (Starter, Main Course, Water & Coffee for €',
    confirmBtn: 'Confirm Choice'
  },
  pt: {
    cardTitle: 'Cartão Almoço 5+1 Grátis', lunches: 'Almoços', free: 'GRÁTIS',
    execTitle: 'Menu Almoço Executivo',
    step1: '1. Entrada (toca para ver):', step2: '2. Prato Principal (toca para ver):', step3: '3. Bebida & Café:',
    orderFree: 'Pedir 6º Almoço GRÁTIS!', orderExec: 'Pedir Menu Executivo',
    catStart: 'Entrada do Menu Executivo', catMain: 'Prato Principal do Menu Executivo',
    modalDesc: 'Opção incluída no Menu Executivo do dia (com Entrada, Prato Principal, Água e Café por €',
    confirmBtn: 'Confirmar Escolha'
  },
  it: {
    cardTitle: 'Tessera Pranzo 5+1 Gratis', lunches: 'Pranzi', free: 'GRATIS',
    execTitle: 'Menu Pranzo Executive',
    step1: '1. Antipasto (tocca per vedere):', step2: '2. Piatto Principale (tocca per vedere):', step3: '3. Bevanda & Caffè:',
    orderFree: 'Ordina 6° Pranzo GRATIS!', orderExec: 'Ordina Menu Pranzo',
    catStart: 'Antipasto del Menu Pranzo', catMain: 'Piatto Principale del Menu Pranzo',
    modalDesc: 'Opzione inclusa nel Menu Pranzo del giorno (Antipasto, Piatto Principale, Acqua e Caffè a €',
    confirmBtn: 'Conferma Scelta'
  },
  es: {
    cardTitle: 'Tarjeta Almuerzo 5+1 Gratis', lunches: 'Almuerzos', free: 'GRATIS',
    execTitle: 'Menú Almuerzo Ejecutivo',
    step1: '1. Entrante (toca para ver):', step2: '2. Plato Principal (toca para ver):', step3: '3. Bebida y Café:',
    orderFree: '¡Pedir 6º Almuerzo GRATIS!', orderExec: 'Pedir Menú Ejecutivo',
    catStart: 'Entrante del Menú Ejecutivo', catMain: 'Plato Principal del Menú Ejecutivo',
    modalDesc: 'Opción incluida en el Menú Ejecutivo del día (Entrante, Plato Principal, Agua y Café por €',
    confirmBtn: 'Confirmar Elección'
  },
  fr: {
    cardTitle: 'Carte Déjeuner 5+1 Gratuit', lunches: 'Déjeuners', free: 'GRATUIT',
    execTitle: 'Menu Déjeuner Exécutif',
    step1: '1. Entrée (appuyez pour voir) :', step2: '2. Plat Principal (appuyez pour voir) :', step3: '3. Boisson & Café :',
    orderFree: 'Commander 6e Déjeuner GRATUIT !', orderExec: 'Commander Menu Déjeuner',
    catStart: 'Entrée du Menu Déjeuner', catMain: 'Plat Principal du Menu Déjeuner',
    modalDesc: 'Option incluse dans le Menu Déjeuner du jour (Entrée, Plat Principal, Eau et Café pour €',
    confirmBtn: 'Confirmer le Choix'
  },
  de: {
    cardTitle: 'Mittagskarte 5+1 Gratis', lunches: 'Mittagessen', free: 'GRATIS',
    execTitle: 'Mittagsmenü Executive',
    step1: '1. Vorspeise (tippen zum Ansehen):', step2: '2. Hauptgericht (tippen zum Ansehen):', step3: '3. Getränk & Kaffee:',
    orderFree: '6. Mittagessen GRATIS bestellen!', orderExec: 'Mittagsmenü bestellen',
    catStart: 'Vorspeise im Mittagsmenü', catMain: 'Hauptgericht im Mittagsmenü',
    modalDesc: 'Im heutigen Mittagsmenü enthalten (Vorspeise, Hauptgericht, Wasser & Kaffee für €',
    confirmBtn: 'Auswahl bestätigen'
  },
  pl: {
    cardTitle: 'Karta Obiadowa 5+1 Gratis', lunches: 'Obiady', free: 'GRATIS',
    execTitle: 'Menu Obiadowe Executive',
    step1: '1. Przystawka (dotknij, aby zobaczyć):', step2: '2. Danie Główne (dotknij, aby zobaczyć):', step3: '3. Napój i Kawa:',
    orderFree: 'Zamów 6. Obiad GRATIS!', orderExec: 'Zamów Menu Obiadowe',
    catStart: 'Przystawka w Menu Obiadowym', catMain: 'Danie Główne w Menu Obiadowym',
    modalDesc: 'Wliczone w dzisiejsze Menu Obiadowe (Przystawka, Danie Główne, Woda i Kawa za €',
    confirmBtn: 'Potwierdź Wybór'
  }
};
export function LunchSection({ canOrder, stamps, lunchItem, products=[], onOrderLunch, lang = 'en' }) {
  const t = LB_TEXT[lang] || LB_TEXT.en;
  const parts = (lunchItem?.description || 'Sopa do dia | Bacalhau à Brás, Frango Grelhado | Água + Café').split('|');
  const starters = lunchItem?.choices?.[0] || (parts[0] || 'Sopa do dia').split(',').map(s => s.trim());
  const mains = lunchItem?.choices?.[1] || (parts[1] || 'Prato do dia').split(',').map(s => s.trim());
  const drinks = lunchItem?.choices?.[2] || (parts[2] || 'Água + Café').split(',').map(s => s.trim());

  const [selS, setSelS] = useState(starters[0]);
  const [selM, setSelM] = useState(mains[0]);
  const [selD, setSelD] = useState(drinks[0]);
  const desserts=lunchItem?.choices?.[3]||[];
  const [sweet,pickSweet]=useState(desserts[0]);
  const [dishInfo, setDishInfo] = useState(null);

  useEffect(() => {
    pickSweet(desserts[0]);
    setSelS(starters[0]);
    setSelM(mains[0]);
    setSelD(drinks[0]);
  }, [lunchItem?.description,JSON.stringify(lunchItem?.choices)]);

  const picture=(name,course)=>{const item=products.find(i=>i.title===name&&i.catalogue?.course===course);return item?.catalogue?.photo||item?.image_url};
  const pickStarter = (s) => { setSelS(s); setDishInfo({ name: s, cat: t.catStart }); };
  const pickMain = (m) => { setSelM(m); setDishInfo({ name: m, cat: t.catMain }); };

  return (
    <div className="stack">
      <div className="card-box" style={{ borderLeft: '4px solid #5C7F70' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <strong style={{ fontSize: 14, color: '#2F483D' }}>{t.cardTitle}</strong>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#C06C52' }}>{stamps}/5 {t.lunches}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} style={{
              padding: '8px 0', borderRadius: 10, textAlign: 'center', fontSize: 11, fontWeight: 800,
              background: n === 6 ? (stamps >= 5 ? '#C06C52' : '#EFE6DD') : (n <= stamps ? '#5C7F70' : '#E6ECE8'),
              color: (n <= stamps || (n === 6 && stamps >= 5)) ? '#fff' : '#1C2420'
            }}>{n === 6 ? t.free : `${n}º`}</div>
          ))}
        </div>
      </div>

      {lunchItem && (
        <div className="card-box stack">
          <div className="row-between">
            <h3 style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}><Utensils size={16} color="#C06C52"/> {t.execTitle}</h3>
            <strong style={{ color: '#A6563E', fontSize: 16 }}>{formatPrice(lunchItem.price,lang)}</strong>
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#4A5550' }}>{t.step1}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {starters.map(s => <div key={s} className="lunch-photo-choice"><DishPhoto src={picture(s,0)} title={s} lang={lang} compact/><button onClick={() => pickStarter(s)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: selS === s ? '#355245' : '#E6ECE8', color: selS === s ? '#fff' : '#1C2420' }}>{s}</button></div>)}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#4A5550' }}>{t.step2}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {mains.map(m => <div key={m} className="lunch-photo-choice"><DishPhoto src={picture(m,1)} title={m} lang={lang} compact/><button onClick={() => pickMain(m)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: selM === m ? '#355245' : '#E6ECE8', color: selM === m ? '#fff' : '#1C2420' }}>{m}</button></div>)}
            </div>
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#4A5550' }}>{t.step3}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {drinks.map(d => <div key={d} className="lunch-photo-choice"><DishPhoto src={picture(d,2)} title={d} lang={lang} compact/><button onClick={() => setSelD(d)} style={{ padding: '6px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, background: selD === d ? '#355245' : '#E6ECE8', color: selD === d ? '#fff' : '#1C2420' }}>{d}</button></div>)}
            </div>
          </div>
          {!!desserts.length && <div className="product-tabs">{desserts.map(d=><div key={d} className="lunch-photo-choice"><DishPhoto src={picture(d,3)} title={d} lang={lang} compact/><button aria-pressed={sweet===d} onClick={()=>pickSweet(d)}>🍰 {d}</button></div>)}</div>}
          <button disabled={!canOrder} onClick={() => onOrderLunch([selS,selM,selD,sweet].filter(Boolean).join(' + '), stamps >= 5 ? 0 : lunchItem.price)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center', fontSize: 13 }}>
            <CheckCircle2 size={16}/> {stamps >= 5 ? t.orderFree : t.orderExec}
          </button>
        </div>
      )}

      {dishInfo && (
        <div onClick={() => setDishInfo(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(28,36,32,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, zIndex: 999 }}>
          <div onClick={e => e.stopPropagation()} className="card-box stack" style={{ width: '100%', maxWidth: 360, background: '#fff', padding: 20 }}>
            <div className="row-between"><span style={{ fontSize: 11, fontWeight: 700, color: '#C06C52' }}>{dishInfo.cat}</span><button onClick={() => setDishInfo(null)} style={{ padding: 6, background: '#E6ECE8', borderRadius: 8 }}><X size={16}/></button></div>
            <h3 style={{ fontSize: 18 }}>{dishInfo.name}</h3>
            <p style={{ fontSize: 13, color: '#4A5550', lineHeight: 1.5 }}>{t.modalDesc} {Number(lunchItem?.price || 0).toFixed(2)}).</p>
            <button onClick={() => setDishInfo(null)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}>{t.confirmBtn}</button>
          </div>
        </div>
      )}
    </div>
  );
}

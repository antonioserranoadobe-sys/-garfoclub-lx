'use client';
import {euro as formatPrice,orderTime} from './format.mjs';
import React, { useState } from 'react';
import {
  QrCode,
  Briefcase,
  Gift,
  UtensilsCrossed,
  Sparkles,
  MessageCircle,
  Tag,
  ArrowLeft,
  ShoppingBag,
  X,
  Trophy,
  Plus,
  Minus,
  Send
} from 'lucide-react';
import { LunchSection } from './LunchBox';
import { copy } from './links.mjs';
import { action, supabase } from './db';

const LUNCH_TITLE = {
  en: 'Executive Lunch Menu',
  pt: 'Menu Almoço Executivo',
  it: 'Menu Pranzo (Executive)',
  es: 'Menú Ejecutivo (Almuerzo)',
  fr: 'Menu Déjeuner (Exécutif)',
  de: 'Mittagsmenü (Executive)',
  pl: 'Menu Obiadowe (Executive)',
};

const MENU_CATS = {
  aperitivo: { en: '🍸 Aperitifs & Cocktails', pt: '🍸 Aperitivos & Cocktails', it: '🍸 Aperitivi & Cocktail', es: '🍸 Aperitivos y Cócteles', fr: '🍸 Apéritifs & Cocktails', de: '🍸 Aperitifs & Cocktails', pl: '🍸 Aperitify i Koktajle' },
  entradas: { en: '🥗 Starters', pt: '🥗 Entradas', it: '🥗 Antipasti', es: '🥗 Entrantes', fr: '🥗 Entrées', de: '🥗 Vorspeisen', pl: '🥗 Przystawki' },
  primi: { en: '🍝 First Courses', pt: '🍝 Primeiros Pratos', it: '🍝 Primi Piatti', es: '🍝 Primeros Platos', fr: '🍝 Premiers Plats', de: '🍝 Erste Gänge', pl: '🍝 Pierwsze Dania' },
  secondi_carne: { en: '🥩 Meat Main Courses', pt: '🥩 Pratos Principais de Carne', it: '🥩 Secondi Piatti di Carne', es: '🥩 Segundos Platos de Carne', fr: '🥩 Plats Principaux de Viande', de: '🥩 Fleischgerichte', pl: '🥩 Dania Główne Mięsne' },
  secondi_pesce: { en: '🐟 Fish Main Courses', pt: '🐟 Pratos Principais de Peixe', it: '🐟 Secondi Piatti di Pesce', es: '🐟 Segundos Platos de Pescado', fr: '🐟 Plats Principaux de Poisson', de: '🐟 Fischgerichte', pl: '🐟 Dania Główne Rybne' },
  secondi_veg: { en: '🥦 Vegetarian Main Courses', pt: '🥦 Pratos Principais Vegetarianos', it: '🥦 Secondi Piatti Vegetariani', es: '🥦 Segundos Platos Vegetarianos', fr: '🥦 Plats Principaux Végétariens', de: '🥦 Vegetarische Hauptgerichte', pl: '🥦 Dania Główne Wegetariańskie' },
  piatti_unici: { en: '🍲 One-Course Meals', pt: '🍲 Pratos Únicos', it: '🍲 Piatti Unici', es: '🍲 Platos Únicos', fr: '🍲 Plats Uniques', de: '🍲 Eintopf / Tellergerichte', pl: '🍲 Dania Jednogarnkowe' },
  secondi: { en: '🍽️ Main Courses', pt: '🍽️ Pratos Principais', it: '🍽️ Secondi Piatti', es: '🍽️ Segundos Platos', fr: '🍽️ Plats Principaux', de: '🍽️ Hauptgerichte', pl: '🍽️ Dania Główne' },
  contorni: { en: '🥔 Side Dishes', pt: '🥔 Acompanhamentos', it: '🥔 Contorni', es: '🥔 Guarniciones', fr: '🥔 Accompagnements', de: '🥔 Beilagen', pl: '🥔 Dodatki' },
  dessert: { en: '🍰 Desserts', pt: '🍰 Sobremesas', it: '🍰 Dessert', es: '🍰 Postres', fr: '🍰 Desserts', de: '🍰 Desserts', pl: '🍰 Desery' },
  liquori: { en: '🥃 Liqueurs', pt: '🥃 Licores', it: '🥃 Liquori', es: '🥃 Licores', fr: '🥃 Liqueurs', de: '🥃 Liköre', pl: '🥃 Likiery' },
  amari: { en: '🌿 Bitters & Digestifs', pt: '🌿 Amargos & Digestivos', it: '🌿 Amari', es: '🌿 Amargos y Digestivos', fr: '🌿 Amers & Digestifs', de: '🌿 Bitter & Digestifs', pl: '🌿 Gorzkie i Nalewki' },
  superalcolici: { en: '🍸 Spirits', pt: '🍸 Destilados', it: '🍸 Superalcolici', es: '🍸 Destilados', fr: '🍸 Spiritueux', de: '🍸 Spirituosen', pl: '🍸 Alkohole Mocne' },
  pane_extra: { en: '🥖 Bread & Extras', pt: '🥖 Pão & Extras', it: '🥖 Pane Extra', es: '🥖 Pan Extra', fr: '🥖 Pain & Suppléments', de: '🥖 Brot & Extras', pl: '🥖 Pieczywo i Dodatki' },
  vino_bianco: { en: '🥂 White Wines', pt: '🥂 Vinhos Brancos', it: '🥂 Vini Bianchi', es: '🥂 Vinos Blancos', fr: '🥂 Vins Blancs', de: '🥂 Weißweine', pl: '🥂 Wina Białe' },
  vino_rosso: { en: '🍷 Red Wines', pt: '🍷 Vinhos Tintos', it: '🍷 Vini Rossi', es: '🍷 Vinos Tintos', fr: '🍷 Vins Rouges', de: '🍷 Rotweine', pl: '🍷 Wina Czerwone' },
  birre: { en: '🍺 Beers', pt: '🍺 Cervejas', it: '🍺 Birre', es: '🍺 Cervezas', fr: '🍺 Bières', de: '🍺 Biere', pl: '🍺 Piwa' },
  bibite: { en: '🥤 Soft Drinks & Water', pt: '🥤 Bebidas & Água', it: '🥤 Bibite & Acqua', es: '🥤 Refrescos y Agua', fr: '🥤 Boissons & Eau', de: '🥤 Softdrinks & Wasser', pl: '🥤 Napoje i Woda' },
  dinner: { en: '🌙 Dinner Menu', pt: '🌙 Menu Jantar', it: '🌙 Menu Cena', es: '🌙 Menú Cena', fr: '🌙 Menu Dîner', de: '🌙 Abendmenü', pl: '🌙 Menu Kolacyjne' },
  menu: { en: '🍴 Other Dishes', pt: '🍴 Outros Pratos', it: '🍴 Altri Piatti', es: '🍴 Otros Platos', fr: '🍴 Autres Plats', de: '🍴 Weitere Gerichte', pl: '🍴 Inne Dania' },
};

import {service,isTakeaway,orderLabels,extractOrderTable,orderBody,dishLines} from './orderView.mjs';
const TAB_UI = {
  en: { all: 'All', order: 'Order', add: 'Add', sendOrder: 'Send Order', notesPh: 'Kitchen notes (e.g. well done, no onion...)', tableLabel: 'Table', itemsLabel: 'items', redeem: 'Redeem', lowPts: 'Not enough points', redeemed: 'Reward redeemed! Show at cashier.', ordered: 'Order sent to kitchen!', empty: 'No items yet.', noOrders: 'No orders yet.', spinTitle: 'InstaWin', spinDesc: 'Tap to win 5 to 19 instant points!', spinBtn: 'Spin & Win', won: 'You won' },
  pt: { all: 'Todos', order: 'Pedir', add: 'Adicionar', sendOrder: 'Enviar Pedido', notesPh: 'Notas para a cozinha (ex. bem passado, sem cebola...)', tableLabel: 'Mesa', itemsLabel: 'itens', redeem: 'Resgatar', lowPts: 'Pontos insuficientes', redeemed: 'Prémio resgatado! Mostre no caixa.', ordered: 'Pedido enviado para a cozinha!', empty: 'Sem itens.', noOrders: 'Sem pedidos.', spinTitle: 'InstaWin', spinDesc: 'Toque para ganhar de 5 a 19 pontos!', spinBtn: 'Girar & Ganhar', won: 'Ganhou' },
  it: { all: 'Tutti', order: 'Ordina', add: 'Aggiungi', sendOrder: 'Invia Ordine', notesPh: 'Note per la cucina (es. ben cotto, senza cipolla...)', tableLabel: 'Tavolo', itemsLabel: 'articoli', redeem: 'Riscatta', lowPts: 'Punti insufficienti', redeemed: 'Premio riscattato! Mostralo in cassa.', ordered: 'Ordine inviato in cucina!', empty: 'Nessun articolo.', noOrders: 'Nessun ordine.', spinTitle: 'InstaWin', spinDesc: 'Tocca per vincere da 5 a 19 punti!', spinBtn: 'Gioca & Vinci', won: 'Hai vinto' },
  es: { all: 'Todos', order: 'Pedir', add: 'Añadir', sendOrder: 'Enviar Pedido', notesPh: 'Notas para cocina (ej. bien hecho, sin cebolla...)', tableLabel: 'Mesa', itemsLabel: 'artículos', redeem: 'Canjear', lowPts: 'Puntos insuficientes', redeemed: '¡Premio canjeado! Muéstralo en caja.', ordered: '¡Pedido enviado a cocina!', empty: 'Sin artículos.', noOrders: 'Sin pedidos.', spinTitle: 'InstaWin', spinDesc: '¡Toca para ganar de 5 a 19 puntos!', spinBtn: 'Girar y Ganar', won: 'Ganaste' },
  fr: { all: 'Tous', order: 'Commander', add: 'Ajouter', sendOrder: 'Envoyer la Commande', notesPh: 'Notes pour la cuisine (ex. bien cuit, sans oignon...)', tableLabel: 'Table', itemsLabel: 'articles', redeem: 'Échanger', lowPts: 'Points insuffisants', redeemed: 'Récompense échangée ! Présentez en caisse.', ordered: 'Commande envoyée en cuisine !', empty: 'Aucun article.', noOrders: 'Aucune commande.', spinTitle: 'InstaWin', spinDesc: 'Appuyez pour gagner 5 à 19 points !', spinBtn: 'Jouer & Gagner', won: 'Vous avez gagné' },
  de: { all: 'Alle', order: 'Bestellen', add: 'Hinzufügen', sendOrder: 'Bestellung Senden', notesPh: 'Hinweise für die Küche (z.B. gut durch, ohne Zwiebeln...)', tableLabel: 'Tisch', itemsLabel: 'Artikel', redeem: 'Einlösen', lowPts: 'Nicht genug Punkte', redeemed: 'Prämie eingelöst! An der Kasse zeigen.', ordered: 'Bestellung an die Küche gesendet!', empty: 'Keine Artikel.', noOrders: 'Keine Bestellungen.', spinTitle: 'InstaWin', spinDesc: 'Tippen und 5 bis 19 Punkte gewinnen!', spinBtn: 'Drehen & Gewinnen', won: 'Gewonnen:' },
  pl: { all: 'Wszystkie', order: 'Zamów', add: 'Dodaj', sendOrder: 'Wyślij Zamówienie', notesPh: 'Uwagi dla kuchni (np. dobrze wysmażone, bez cebuli...)', tableLabel: 'Stolik', itemsLabel: 'pozycji', redeem: 'Odbierz', lowPts: 'Za mało punktów', redeemed: 'Nagroda odebrana! Pokaż przy kasie.', ordered: 'Zamówienie wysłane do kuchni!', empty: 'Brak pozycji.', noOrders: 'Brak zamówień.', spinTitle: 'InstaWin', spinDesc: 'Kliknij, aby wygrać 5 do 19 punktów!', spinBtn: 'Zakręć i Wygraj', won: 'Wygrałeś' },
};

const formatTitle = (title, cat, lang) => {
  if (cat === 'lunch_today' || Object.values(LUNCH_TITLE).includes(title)) {
    return LUNCH_TITLE[lang] || LUNCH_TITLE.en;
  }
  return title;
};

import {groupName,terms} from './TakeawayFields';
import {alcoholAllowed} from './takeaway.mjs';
import {published,priceFor,visibleOrder,executive as executiveMenu} from './catalogue.mjs';
import {words as catalogueText} from './Catalogue';
import {RouteLink} from './RouteLink';
import {Terms,DeliveryReview} from './Delivery';
import {quote} from './delivery.mjs';
import {fulfil,useServices,Estimate,ServiceChoice} from './Services';
import {VipContact} from './VipContact';
export function ClientHome({ premium=true, tableNumber, number, logo, client, restName, restId, items = [], setTab, loadAll, t = {}, lang = 'en' }) {
  const [executive,setExecutive]=useState(false);
  const lunchItem = executiveMenu(items);
  const translatedLunch = lunchItem
    ? { ...lunchItem, title: formatTitle(lunchItem.title, 'lunch_today', lang) }
    : null;

  if(executive && lunchItem)return <div className="stack">
    <button className="bar-btn c-sage-light" type="button" onClick={()=>setExecutive(false)}><ArrowLeft size={16}/>{t.back}</button>
    <VipContact number={number} lang={lang}/>
    <strong className="menu-mode">{tableNumber?copy[lang][0]+' #'+tableNumber:orderLabels[lang][5]}</strong>
      {lunchItem && (
        <LunchSection
          canOrder={Boolean(tableNumber)}
          stamps={Number(client?.lunch_stamps || 0)}
          lunchItem={translatedLunch}
          onOrderLunch={async (summaryTitle, customPrice) => {
            if (!client || !tableNumber) return;
            const {error}=await action('vip',{operation:'lunch',table_number:tableNumber||null,item:lunchItem.id,note:summaryTitle||lunchItem.title});
            if(error) return alert(copy[lang][8]);
            if (loadAll) await loadAll();
            setTab('orders');
          }}
          lang={lang}
        />
      )}

  </div>;
  const tiles = [
    { id:'menu',label:t.menu,icon:UtensilsCrossed,cls:'tile c-sage-pastel' },
    ...(lunchItem?[{id:'executive',label:'Executive',icon:Briefcase,cls:'tile c-sand-light'}]:[]),
    { id:'takeaway',label:fulfil[lang][0],icon:ShoppingBag,cls:'tile c-sage-light' },
    { id: 'offers', label: t.offers || 'Offers', icon: Tag, cls: 'tile c-terracotta' },
    { id: 'card', label: t.myCard || 'My Card', icon: QrCode, cls: 'tile c-sage-light' },
    { id: 'bonus', label: t.myBonus || 'Bonus', icon: Gift, cls: 'tile c-ochre' },
    ...(premium?[{ id: 'instawin', label: t.instaWin || 'InstaWin', icon: Sparkles, cls: 'tile c-sand-light' }]:[]),
    { id: 'chat', label: t.chat || 'Chat', icon: MessageCircle, cls: 'tile c-sage-mid' },
  ];
  return (
    <div className="stack">
      <div className="vip-card stack" onClick={() => setTab('card')}>
        <div className="row-between">
          <div>
            {logo && <img className="tenant-logo" alt={restName} src={logo}/>} <small style={{ opacity: 0.85, fontWeight: 700 }}>VIP CLUB</small>
            <h2 style={{ fontSize: 20, marginTop: 2 }}>{restName}</h2>
          </div>
          <span className="pill-pts">{client?.points || 0} {t.pts || 'PTS'}</span>
        </div>
        <div className="row-between" style={{ marginTop: 6 }}>
          <span style={{ fontSize: 13 }}>{client?.full_name}</span>
          <span className="btn-qr"><QrCode size={14} /> {t.showQr || 'Show QR'}</span>
        </div>
      </div>

      <VipContact number={number} lang={lang}/>
      <div className="grid-3 vip-actions">
        {tiles.map((tl) => {
          const Icon = tl.icon;
          return (
            <button key={tl.id} type="button" onClick={() => tl.id==='executive'?setExecutive(true):setTab(tl.id)} className={tl.cls}>
              <Icon size={22} />
              <span>{tl.label}</span>
            </button>
          );
        })}
      </div>

      <button type="button" className="bar-btn c-sage-dust" onClick={() => setTab('orders')}>
        <ShoppingBag size={15} /> {t.myOrders || 'My Orders'}
      </button>
    </div>
  );
}

export function SubTabs({ number, login, tab, setTab, client, restId, tableNumber = '', items = [], orders = [], loadAll, t = {}, lang = 'en' }) {
  const ui = TAB_UI[lang] || TAB_UI.en;
  const [catFilter, setCatFilter] = useState('all');
  const [dishModal, setDishModal] = useState(null);
  const [won, setWon] = useState(null);

  // Stato Carrello Ordini al Tavolo
  const [cart, setCart] = useState({});
  const [orderNotes, setOrderNotes] = useState('');
  const [sendingOrder, setSendingOrder] = useState(false);

  const activeRestId = restId || client?.restaurant_id;
  const words=orderLabels[lang];
  const [guestPickup,setGuestPickup]=useState(false);
  const pickup=tab==='takeaway'||(!client && guestPickup);
  const labels=service[lang];
  const ft=fulfil[lang];
  const {settings,refresh}=useServices(activeRestId,pickup);
  const [choice,choose]=useState('takeaway');
  const [address,edit]=useState('');
  const available=settings?.[choice+'_open'];
  const minutes=settings?.[choice+'_minutes'];
  const [postal,setPostal]=useState('');
  const mode=pickup?ft[0]:tableNumber?ui.tableLabel+' #'+tableNumber:words[0];
  const [review,setReview]=useState(false);
  const cartLines=React.useRef(null);
  const [sent,setSent]=useState(null);
  const [recent,setRecent]=useState(null);
  const history=(recent||orders).filter(o=>visibleOrder(o));
  React.useEffect(()=>{
    if(tab!=='orders'||!client?.qr_code)return;
    let stopped=false,loading=false;
    const refresh=async()=>{
      if(stopped||loading||document.hidden)return;
      loading=true;
      try{
        const {data}=await supabase.from('orders').select().eq('client_qr',client.qr_code).order('created_at',{ascending:false});
        if(!stopped && Array.isArray(data))setRecent(data.filter(o=>!o.status?.startsWith('CHAT_')));
      }finally{loading=false}
    };
    refresh();
    const timer=setInterval(refresh,10000);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
  },[tab,client?.qr_code,activeRestId]);
  React.useEffect(()=>{
    if(!Object.keys(cart).length)setReview(false);
    if(!review && cartLines.current)cartLines.current.scrollTop=cartLines.current.scrollHeight;
  },[cart,review]);
  const canOrder=Boolean(pickup ? client : tableNumber);

  const updateCart = (item, delta) => {
    if(sendingOrder) return;
    setCart((prev) => {
      const currentQty = prev[item.id]?.qty || 0;
      const nextQty = Math.min(99,currentQty + delta);
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return {
        ...prev,
        [item.id]: {
          id: item.id,
          title:item.title,
          description:item.description,
          category: item.category,
          alcoholic:item.alcoholic,
          price: Number(item.price || 0),
          qty: nextQty,
        },
      };
    });
  };

  const currentChannel=pickup?choice:'room';
  const cartList = Object.values(cart).map(i=>{
    const product=items.find(p=>p.id===i.id);
    return product?{...i,price:priceFor(product,currentChannel),allowed:published(product,currentChannel)}:{...i,allowed:false};
  });
  const subtotal=cartList.reduce((sum,it)=>sum+Math.round(it.price*100)*it.qty,0);
  const delivery=pickup && choice==='delivery';
  const cost=delivery && settings?quote(settings,subtotal,postal):null;
  const cartTotal=(cost?.total??subtotal)/100;
  const restricted=delivery && cartList.some(i=>i.alcoholic) && !alcoholAllowed(settings);
  const [route,setRoute]=useState(null);
  const routeKey=JSON.stringify([activeRestId,settings?.route_origin,settings?.route_limit,address,postal]);
  const measured=route?.key===routeKey&&route.expires>Date.now();
  async function measure(){
    const {data}=await action('distance',{rest:activeRestId,address,postal:settings.delivery_zones?postal:''});
    if(!data)return alert(copy[lang][8]);
    setRoute({...data,key:routeKey});
  }
  const routeOK=!settings?.route_limit||(measured&&route.metres<=settings.route_limit);
  const ready=!pickup || cartList.every(i=>i.allowed) && (available && (!delivery || (routeOK && !restricted && address.trim().length>=5 && cost?.ok)));
  const cartCount = cartList.reduce((sum, it) => sum + it.qty, 0);

  const pending = React.useRef(new Map());
  const busy = React.useRef(false);
  const submitOrder = async (lines,notes,single) => {
    if (!ready || !canOrder || !activeRestId || !lines.length || busy.current) return;
    busy.current=true;
    setSendingOrder(true);
    try {
      const row={restaurant_id:activeRestId,table_number:pickup?null:tableNumber||null,service:pickup?choice:single?'offer':'standard',lines,notes,quoted_total:single?Math.round(priceFor(items.find(i=>i.id===lines[0].id),'offer')*100):subtotal,
        ...(pickup?{quoted_minutes:minutes}:{}),...(delivery?{delivery_address:address.trim(),route:settings.route_limit?route:undefined,
        delivery_postal:settings.delivery_zones?postal.trim():'',delivery_revision:settings.delivery_revision,quoted_total:cost.total}:{})};
      // A revised wait time must not duplicate an order after a lost response.
      const key=JSON.stringify([client?.qr_code,single,{...row,quoted_minutes:undefined,delivery_revision:undefined,quoted_total:undefined,route:undefined}]);
      if(!pending.current.has(key)) pending.current.set(key,crypto.randomUUID());
      const {data,error,status}=await supabase.from('orders').insert([{...row,request_id:pending.current.get(key)}]);
      if(status===409 && pickup){await refresh();return alert(ft[8])}
      if(error || !data?.id) return alert(copy[lang][8]);
      pending.current.delete(key);
      if(single) setDishModal(null);
      else {
        setCart({});
        setOrderNotes('');
        edit('');setPostal('');
      }
      if(single)alert(ui.ordered);
      else if(client)setRecent([data,...orders.filter(o=>o.id!==data.id)]);
      else setSent(data);
      if(!single && client) setTab('orders');
      if(loadAll) await loadAll();
    } finally {
      busy.current=false;
      setSendingOrder(false);
    }
  };
  const sendTableCartOrder = () => submitOrder(cartList.map(({id,qty})=>({id,qty})),orderNotes.trim(),false);
  const placeSingleOrder = item => submitOrder([{id:item.id,qty:1}],'',true);
  const redeemBonus = async (b) => {
    const req = Number(b.points_required || 0);
    const cur = Number(client?.points || 0);
    if (cur < req) return alert(ui.lowPts);
    const {error}=await action('vip',{operation:'bonus',item:b.id});
    if(error) return alert(copy[lang][8]);
    alert(ui.redeemed);
    if (loadAll) await loadAll();
  };

  const playInstaWin = async () => {
    if (won !== null || !client) return;
    const {data:prize,error}=await action('vip',{operation:'draw'});
    if(error) return alert(copy[lang][9]);
    setWon(prize);
    if (loadAll) await loadAll();
  };

  const offers = items.filter(i=>published(i,'offer')).map(i=>({...i,price:priceFor(i,'offer')}));
  const bonuses = items.filter(i=>published(i,'bonus'));
  const outside=i=>published(i,'takeaway')||published(i,'delivery');
  const menuList=items.filter(i=>pickup?outside(i):published(i,'room')).map(i=>({...i,
    image_url:i.catalogue?.photo||i.image_url,price:priceFor(i,pickup&&!published(i,choice)?choice==='delivery'?'takeaway':'delivery':currentChannel)}));
  const only=i=>pickup&&published(i,'delivery')!==published(i,'takeaway')?catalogueText(lang)[21]+' '+ft[published(i,'delivery')?2:1]:'';
  const categoryOf=i=>pickup?(i.takeaway_group||'other'):i.category;
  if(pickup)menuList.sort((a,b)=>groupName(categoryOf(a),lang).localeCompare(groupName(categoryOf(b),lang)));
  const orderedCats = pickup?[...new Set(menuList.map(categoryOf))]:Object.keys(MENU_CATS).filter((k) => menuList.some((m) => m.category === k));
  const shownMenu = catFilter === 'all' ? menuList : menuList.filter((m) => categoryOf(m) === catFilter);

  return (
    <div className="stack" style={{ paddingBottom: cartCount > 0 ? 'calc(22dvh + 135px)' : 20 }}>
      {client && (
        <div className="row-between">
          <button type="button" className="bar-btn c-sage-light" onClick={() => setTab('home')}>
            <ArrowLeft size={15} /> {t.back || 'Back'}
          </button>
          <span className="pill-pts">{client.points || 0} {t.pts || 'PTS'}</span>
        </div>
      )}

      {tab === 'offers' && <strong className="menu-mode">{tableNumber?mode:words[5]}</strong>}
      {tab === 'offers' && (
        offers.length === 0 ? <div className="card-box">{ui.empty}</div> :
        offers.map((it) => (
          <div key={it.id} className="card-box stack">
            <strong>{formatTitle(it.title, it.category, lang)}</strong>
            {it.catalogue?.allergens && <div>{catalogueText(lang)[12]} · {it.catalogue.allergens}</div>}
                    {it.description && <p style={{ fontSize: 13 }}>{it.description}</p>}
            <div className="row-between">
              {Number(it.price) > 0 && <strong style={{ color: '#C06C52' }}>{formatPrice(it.price,lang)}</strong>}
              <button type="button" className="btn-dark" disabled={sendingOrder || !canOrder} onClick={() => placeSingleOrder(it)}>{ui.order}</button>
            </div>
          </div>
        ))
      )}

      {tab === 'bonus' && (
        bonuses.length === 0 ? <div className="card-box">{ui.empty}</div> :
        bonuses.map((b) => (
          <div key={b.id} className="card-box stack">
            <div className="row-between">
              <strong>{b.title}</strong>
              <span className="pill-pts">{b.points_required} {t.pts || 'PTS'}</span>
            </div>
            {b.description && <p style={{ fontSize: 13 }}>{b.description}</p>}
            <button type="button" className="btn-qr" style={{ justifyContent: 'center' }} onClick={() => redeemBonus(b)}>
              {ui.redeem}
            </button>
          </div>
        ))
      )}
      {['menu','takeaway','orders'].includes(tab) && <VipContact number={number} lang={lang}/>}
      {!client && !cartCount && items.some(outside) && <button type="button" className="bar-btn c-sage-light" onClick={()=>{setGuestPickup(!guestPickup);setCatFilter('all');setSent(null)}}>{pickup?labels[6]:ft[0]}</button>}
      {(tab==='menu'||pickup) && <strong className="menu-mode">{mode}</strong>}
      {pickup && <small role="status">{settings?[1,2].map((n)=>{const k=n===1?'takeaway':'delivery';return ft[n]+' · '+(settings[k+'_open']?settings[k+'_minutes']+' min':ft[3])}).join(' | '):settings===undefined?'…':copy[lang][8]}</small>}
      {tab==='menu'&&!pickup&&!tableNumber && <>
        <small>{words[5]}</small>
        {client && items.some(outside) && <button type="button" className="bar-btn c-sage-light" onClick={()=>setTab('takeaway')}>{ft[0]}</button>}
      </>}
      {pickup && settings?.delivery_open && menuList.some(i=>i.alcoholic) && <small>{terms[lang][3]} · {settings.alcohol_start?settings.alcohol_start+' – '+settings.alcohol_end+' '+settings.alcohol_zone:'OFF'}</small>}
      {pickup && settings?.delivery_open && <Terms s={settings} lang={lang}/>}
      {pickup&&!client && <><small>{labels[4]}</small>{React.cloneElement(login,{'data-pickup':'true'})}</>}
      {tab==='menu' && sent && <article role="status" className="card-box order-ticket">
        <strong>{ui.ordered} · {mode}</strong>
        <ul>{dishLines(orderBody(sent)).map((line,i)=><li key={i}>{line}</li>)}</ul>
        <b>{formatPrice(sent.price,lang)}</b>
      </article>}
      {(tab === 'menu'||pickup) && (
        <>
          {(!pickup || orderedCats.length>1) && <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            <button
              type="button"
              className={catFilter === 'all' ? 'btn-dark' : 'bar-btn c-sage-light'}
              onClick={() => setCatFilter('all')}
              style={{ whiteSpace: 'nowrap' }}
            >
              {ui.all}
            </button>
            {orderedCats.map((k) => (
              <button
                key={k}
                type="button"
                className={catFilter === k ? 'btn-dark' : 'bar-btn c-sage-light'}
                onClick={() => setCatFilter(k)}
                style={{ whiteSpace: 'nowrap' }}
              >
                {pickup?groupName(k,lang):MENU_CATS[k][lang] || MENU_CATS[k].en}
              </button>
            ))}
          </div>}

          {shownMenu.length === 0 ? <div className="card-box">{pickup?labels[2]:ui.empty}</div> :
            shownMenu.map((it) => {
              const qty = cart[it.id]?.qty || 0;
              return (
                <div key={it.id} className="card-box row-between" style={{ gap: 10, alignItems: 'center' }}>
                  {it.image_url && (
                    <img
                      src={it.image_url}
                      alt={it.title}
                      onClick={() => setDishModal(it)}
                      style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0, cursor: 'pointer' }}
                    />
                  )}
                  <div onClick={() => setDishModal(it)} style={{ flex: 1, cursor: 'pointer' }}>
                    <small style={{ color: '#5C7F70', fontWeight: 700 }}>{pickup?groupName(categoryOf(it),lang)+(it.alcoholic?' · '+terms[lang][2]:''):MENU_CATS[it.category]?.[lang] || it.category}</small>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>{formatTitle(it.title, it.category, lang)}</div>
                    {it.catalogue?.allergens && <div>{catalogueText(lang)[12]} · {it.catalogue.allergens}</div>}
                    {it.description && <div style={{ fontSize: 12, opacity: 0.75 }}>{it.description}</div>}
                    {only(it)&&<div>{only(it)}</div>}
                    {pickup&&published(it,'delivery')&&published(it,'takeaway')&&priceFor(it,'delivery')!==priceFor(it,'takeaway')?<strong style={{display:'block'}}>{ft[1]} {formatPrice(priceFor(it,'takeaway'),lang)} · {ft[2]} {formatPrice(priceFor(it,'delivery'),lang)}</strong>:<strong style={{ color: '#C06C52', fontSize: 14, display: 'inline-block', marginTop: 4 }}>{formatPrice(it.price,lang)}</strong>}
                  </div>

                  {canOrder && (!pickup || settings?.takeaway_open || settings?.delivery_open) && <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    {qty > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateCart(it, -1)}
                          style={{ width: 28, height: 28, borderRadius: 8, background: '#E6ECE8', color: '#1C2420', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}
                        >
                          <Minus size={14} />
                        </button>
                        <strong style={{ minWidth: 16, textAlign: 'center', fontSize: 13 }}>{qty}</strong>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => updateCart(it, 1)}
                      className="btn-dark"
                      style={{ width: 28, height: 28, padding: 0, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>}
                </div>
              );
            })
          }

          {cartCount>0 && (
            <section className={'live-cart'+(review?' reviewing':'')}>
              <button type="button" className="cart-toggle" aria-expanded={review} onClick={()=>setReview(!review)}>
                <ShoppingBag size={18}/><span>{review?words[2]:words[1]} ({cartCount})</span>
                <strong aria-live="polite">{formatPrice(cartTotal,lang)}</strong>
              </button>
              <strong className="order-mode">{mode}</strong>
              <div className="cart-lines" ref={cartLines}>
                {cartList.map(it=>(
                  <div key={it.id} className="cart-line">
                    <div><b>{it.qty} × {formatTitle(it.title,it.category,lang)}</b>
                      {it.catalogue?.allergens && <div>{catalogueText(lang)[12]} · {it.catalogue.allergens}</div>}
                    {it.description && <small>{it.description}</small>}
                    </div>
                    <span>{formatPrice(it.price*it.qty,lang)}</span>
                    {review && <div className="cart-step">
                      <button type="button" disabled={sendingOrder} aria-label={'− '+it.title} onClick={()=>updateCart(it,-1)}>−</button>
                      <button type="button" disabled={sendingOrder||it.qty>=99} aria-label={'+ '+it.title} onClick={()=>updateCart(it,1)}>+</button>
                    </div>}
                  </div>
                ))}
              </div>
              {review && <>
                {pickup?<><ServiceChoice lang={lang} settings={settings} choice={choice} choose={choose} busy={sendingOrder} address={address} edit={edit}/>
                  {cartList.filter(i=>!i.allowed).map(i=><strong key={i.id} role="alert">{i.title} · {only(items.find(p=>p.id===i.id)||{})||ft[3]}</strong>)}
                  {restricted && <strong role="alert" style={{color:'#ffd5ab'}}>{terms[lang][8]}</strong>}
                  {cost && <RouteLink origin={settings.route_origin} address={address} postal={postal} lang={lang}/>}
                  {cost&&!!settings.route_limit&&<>
                    <button className="btn-role" disabled={address.trim().length<5||!cost.zoneOK} onClick={measure}>Google Maps · km</button>
                    <strong>{measured?(route.metres/1000)+' km · ':''}max {settings.route_limit/1000} km {measured&&!routeOK?'⛔':''}</strong>
                  </>}
                  {cost && <DeliveryReview lang={lang} s={settings} cost={cost} postal={postal} update={setPostal} busy={sendingOrder}/>}
                  <strong role="status">{ft[choice==='delivery'?2:1]} · {available?ft[6]+' '+orderTime(Date.now()+minutes*60000,lang):settings?ft[3]:'…'}</strong></>:!tableNumber && <small>{words[5]}</small>}
                <input type="text" aria-label={ui.notesPh} placeholder={ui.notesPh}
                  disabled={sendingOrder} maxLength={pickup?480:500} value={orderNotes}
                  onChange={e=>setOrderNotes(e.target.value)}/>
                <button type="button" disabled={sendingOrder||!ready||!canOrder} onClick={sendTableCartOrder} className="btn-qr">
                  <Send size={16}/> {ui.sendOrder} · {formatPrice(cartTotal,lang)}
                </button>
              </>}
            </section>
          )}
          {dishModal && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 50 }}>
              <div className="card-box stack" style={{ width: '100%', maxWidth: 380 }}>
                <div className="row-between">
                  <small style={{ color: '#5C7F70', fontWeight: 700 }}>{MENU_CATS[dishModal.category]?.[lang] || ''}</small>
                  <button type="button" onClick={() => setDishModal(null)}><X size={18} /></button>
                </div>
                {dishModal.image_url && (
                  <img
                    src={dishModal.image_url}
                    alt={dishModal.title}
                    style={{ width: '100%', height: 180, borderRadius: 12, objectFit: 'cover' }}
                  />
                )}
                <h3>{formatTitle(dishModal.title, dishModal.category, lang)}</h3>
                {dishModal.description && <p style={{ fontSize: 13 }}>{dishModal.description}</p>}
                <div className="row-between">
                  <strong style={{ fontSize: 18, color: '#C06C52' }}>{formatPrice(dishModal.price,lang)}</strong>
                  {canOrder && <button
                    type="button"
                    className="btn-dark"
                    onClick={() => {
                      updateCart(dishModal, 1);
                      setDishModal(null);
                    }}
                  >
                    + {ui.add}
                  </button>}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'orders' && <>
        <h2>{t.myOrders}</h2>
        {history.length===0 && <div className="card-box">{ui.noOrders}</div>}
        {history.map(o=>{
          const table=extractOrderTable(o);
          return <article key={o.id} className="card-box stack order-ticket">
            <div className="row-between">
              <strong>{table?ui.tableLabel+' #'+table:o.fulfilment==='delivery'?ft[2]:isTakeaway(o)?labels[0]:words[0]}</strong>
              <span className="pill-pts" role="status">{({Pending:words[6],Completed:words[7],Archived:words[4],'Active at Cashier':t.activeCash})[o.status]||o.status}</span>
            </div>
            <Estimate order={o} lang={lang}/>
            <small>{orderTime(o.created_at,lang,true)}</small>
            <ul>{dishLines(orderBody(o)).map((line,i)=><li key={i}>{line}</li>)}</ul>
            {Number(o.price)>0 && <strong className="row-between">{words[3]}<span>{formatPrice(o.price,lang)}</span></strong>}
          </article>;
        })}
      </>}
      {tab === 'instawin' && (
        <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center', padding: 24 }}>
          <Trophy size={40} color="#C06C52" />
          <h3>{ui.spinTitle}</h3>
          <p style={{ fontSize: 13 }}>{ui.spinDesc}</p>
          {won !== null ? (
            <strong style={{ color: '#355245', fontSize: 16 }}>{ui.won} +{won} {t.pts || 'PTS'}!</strong>
          ) : (
            <button type="button" className="btn-qr" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={playInstaWin}>
              {ui.spinBtn}
            </button>
          )}
        </div>
      )}
    </div>
  );
}


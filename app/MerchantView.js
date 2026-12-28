'use client';
import TableOrder from './TableOrder';
import {BookingButton,bookingCall} from './Reservations';
import {euro as formatPrice,orderTime} from './format.mjs';
import {labelsFor} from './labels.mjs';
import React, { useState, useEffect, useRef } from 'react';
import { LayoutDashboard,BookOpen,Users,RefreshCw,Store, Camera, MessageCircle, QrCode, Copy, HelpCircle, ShoppingBag, Check, Archive, Volume2, VolumeX, Utensils, ChevronLeft, Banknote, CreditCard, X } from 'lucide-react';
import { T } from './lang';
import {tableLabel} from './entry.mjs';
import { copy,whatsapp,restaurantLinks } from './links.mjs';
import {canCampaign,planBenefits} from './plans.mjs';
import {TeamAccess,teamText} from './TeamAccess';
import SetupGuide from './SetupGuide';
import {pilotText,remainingDays} from './pilot.mjs';
import BrandSettings from './BrandSettings';
import PrintableQr from './PrintableQr';
import {promotionText} from './Marketing';
import { supabase, action } from './db';
import { QrScanner } from './Scanner';
import { MerchantForms, ChatBox } from './MerchantExtra';

export { ChatBox };
const SUPPORT_WA = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP;

const MV_TEXT = {
  en: {
    invalidWa: 'Invalid WhatsApp number', notFound: 'Client not found: ',
    ptsAdded: 'points added to', freeLunch: '6th Free Lunch redeemed!', lunchStamp: 'Lunch stamp',
    hideQr: 'Hide QR', showQr: 'Show QR', trainTitle: '15 min Training:', trainSub: 'Need setup help?',
    qrTableTitle: '1. Tables & Social Media QR Code', tableNumPh: 'Optional Table # (e.g. 5 or Terrace)',
    copyLink: 'Copy Client Link', linkCopied: 'Link copied!',
    qrStaffTitle: '2. Cashier QR Pass —', qrStaffSub: 'Save to open cashier with PIN',
    closeCam: 'Close Camera', scanClient: 'Scan Client QR', selectClient: 'Select client',
    pts: 'Points', lunches: 'Lunches', addPts: '+ Points', addLunch: '+ Lunch',
    waTitle: 'WhatsApp Birthdays & Segments', allClients: 'All Clients', bdayToday: '🎂 Birthdays Today',
    openChat: 'Open Chat',
    sendWaBtn: 'Send on WhatsApp', defaultWa: 'Hi! We have a special offer for you at',
    ordersTitle: 'Last 24 hours', noOrders: 'No orders in the last 24h.',
    markDone: 'Complete', completed: 'Completed', archiveBtn: 'Archive',
    myLocations: 'My Restaurants', soundOn: 'Sound ON', soundOff: 'Sound OFF',
    hallBtn: 'Dining Tables', backBtn: 'Back', toServe: 'To serve at table', servedOut: 'Served',
    alreadyServed: 'Already served at table', tablePay: 'Table Payment', cash: 'Cash', card: 'Card',
    closeFreeTable: 'Close & Free Table', addTbl: '+ Add Table', selMerge: 'Select to Merge',
    cancelSel: 'Cancel', mergeBtn: 'Merge Selected', splitBtn: 'Split', freeLbl: 'Free',
    z1: 'Room 1', z2: 'Room 2', z3: 'Terrace', z4: 'Garden', roomNamePrompt: 'Room name:'
  },
  pt: {
    invalidWa: 'Número WhatsApp inválido', notFound: 'Cliente não encontrado: ',
    ptsAdded: 'pontos adicionados a', freeLunch: '6º Almoço Grátis resgatado!', lunchStamp: 'Carimbo almoço',
    hideQr: 'Ocultar QR', showQr: 'Ver QR', trainTitle: 'Formação 15 min:', trainSub: 'Ajuda na configuração?',
    qrTableTitle: '1. QR Code Mesas & Redes Sociais', tableNumPh: 'Nº Mesa opcional (ex. 5 ou Esplanada)',
    copyLink: 'Copiar Link Cliente', linkCopied: 'Link copiado!',
    qrStaffTitle: '2. Passe QR Caixa —', qrStaffSub: 'Guarda para abrir a caixa com PIN',
    closeCam: 'Fechar Câmara', scanClient: 'Ler QR do Cliente', selectClient: 'Selecionar cliente',
    pts: 'Pontos', lunches: 'Almoços', addPts: '+ Pontos', addLunch: '+ Almoço',
    waTitle: 'WhatsApp Aniversários & Segmentos', allClients: 'Todos os Clientes', bdayToday: '🎂 Aniversários Hoje',
    openChat: 'Abrir Chat',
    sendWaBtn: 'Enviar no WhatsApp', defaultWa: 'Olá! Temos uma oferta especial para ti no',
    ordersTitle: 'Últimas 24 h', noOrders: 'Sem pedidos nas últimas 24h.',
    markDone: 'Concluir', completed: 'Concluído', archiveBtn: 'Arquivar',
    myLocations: 'Os Meus Restaurantes', soundOn: 'Som ON', soundOff: 'Som OFF',
    hallBtn: 'Mesas na Sala', backBtn: 'Voltar', toServe: 'A servir na mesa', servedOut: 'Saiu',
    alreadyServed: 'Já saiu para a mesa', tablePay: 'Pagamento na mesa', cash: 'Dinheiro', card: 'Cartão',
    closeFreeTable: 'Fechar & Libertar Mesa', addTbl: '+ Adicionar Mesa', selMerge: 'Selecionar p/ Unir',
    cancelSel: 'Cancelar', mergeBtn: 'Unir Selecionadas', splitBtn: 'Separar', freeLbl: 'Livre',
    z1: 'Sala 1', z2: 'Sala 2', z3: 'Esplanada', z4: 'Jardim', roomNamePrompt: 'Nome da sala:'
  },
  it: {
    invalidWa: 'Numero WhatsApp non valido', notFound: 'Cliente non trovato: ',
    ptsAdded: 'punti aggiunti a', freeLunch: '6° Pranzo Gratis riscattato!', lunchStamp: 'Timbro pranzo',
    hideQr: 'Nascondi QR', showQr: 'Vedi QR', trainTitle: 'Formazione 15 min:', trainSub: 'Aiuto nella configurazione?',
    qrTableTitle: '1. QR Code Tavoli & Social', tableNumPh: 'N° Tavolo opzionale (es. 5 o Terrazza)',
    copyLink: 'Copia Link Cliente', linkCopied: 'Link copiato!',
    qrStaffTitle: '2. Pass QR Cassa —', qrStaffSub: 'Salva per aprire la cassa con PIN',
    closeCam: 'Chiudi Fotocamera', scanClient: 'Leggi QR Cliente', selectClient: 'Seleziona cliente',
    pts: 'Punti', lunches: 'Pranzi', addPts: '+ Punti', addLunch: '+ Pranzo',
    waTitle: 'WhatsApp Compleanni & Segmenti', allClients: 'Tutti i Clienti', bdayToday: '🎂 Compleanni Oggi',
    openChat: 'Apri Chat',
    sendWaBtn: 'Invia su WhatsApp', defaultWa: 'Ciao! Ti aspettiamo con un’offerta speciale al ristorante',
    ordersTitle: 'Ultime 24 ore', noOrders: 'Nessun ordine nelle ultime 24h.',
    markDone: 'Completa', completed: 'Completato', archiveBtn: 'Archivia',
    myLocations: 'I Miei Locali', soundOn: 'Audio attivo', soundOff: 'Audio spento',
    hallBtn: 'Tavoli in Sala', backBtn: 'Indietro', toServe: 'Da servire al tavolo', servedOut: 'Uscito',
    alreadyServed: 'Già uscito al tavolo', tablePay: 'Pagamento al tavolo', cash: 'Contanti', card: 'Carta',
    closeFreeTable: 'Chiudi & Libera Tavolo', addTbl: '+ Aggiungi Tavolo', selMerge: 'Seleziona da unire',
    cancelSel: 'Annulla', mergeBtn: 'Unisci Selezionati', splitBtn: 'Separa', freeLbl: 'Libero',
    z1: 'Sala 1', z2: 'Sala 2', z3: 'Terrazza', z4: 'Giardino', roomNamePrompt: 'Nome sala:'
  },
  es: {
    invalidWa: 'Número WhatsApp inválido', notFound: 'Cliente no encontrado: ',
    ptsAdded: 'puntos añadidos a', freeLunch: '¡6º Almuerzo Gratis canjeado!', lunchStamp: 'Sello almuerzo',
    hideQr: 'Ocultar QR', showQr: 'Ver QR', trainTitle: 'Formación 15 min:', trainSub: '¿Ayuda para configurar?',
    qrTableTitle: '1. QR Code Mesas & Redes', tableNumPh: 'Nº Mesa opcional (ej. 5 o Terraza)',
    copyLink: 'Copiar Enlace Cliente', linkCopied: '¡Enlace copiado!',
    qrStaffTitle: '2. Pase QR Caja —', qrStaffSub: 'Guarda para abrir caja con PIN',
    closeCam: 'Cerrar Cámara', scanClient: 'Escanear QR Cliente', selectClient: 'Seleccionar cliente',
    pts: 'Puntos', lunches: 'Almuerzos', addPts: '+ Puntos', addLunch: '+ Almuerzo',
    waTitle: 'WhatsApp Cumpleaños & Segmentos', allClients: 'Todos los Clientes', bdayToday: '🎂 Cumpleaños Hoy',
    openChat: 'Abrir Chat',
    sendWaBtn: 'Enviar por WhatsApp', defaultWa: '¡Hola! Tenemos una oferta especial para ti en',
    ordersTitle: 'Últimas 24 h', noOrders: 'Sin pedidos en las últimas 24h.',
    markDone: 'Completar', completed: 'Completado', archiveBtn: 'Archivar',
    myLocations: 'Mis Locales', soundOn: 'Sonido ON', soundOff: 'Sonido OFF',
    hallBtn: 'Mesas en Sala', backBtn: 'Volver', toServe: 'Por servir en mesa', servedOut: 'Salió',
    alreadyServed: 'Ya servido en mesa', tablePay: 'Pago en mesa', cash: 'Efectivo', card: 'Tarjeta',
    closeFreeTable: 'Cerrar y Liberar Mesa', addTbl: '+ Añadir Mesa', selMerge: 'Seleccionar p/ Unir',
    cancelSel: 'Cancelar', mergeBtn: 'Unir Seleccionadas', splitBtn: 'Separar', freeLbl: 'Libre',
    z1: 'Sala 1', z2: 'Sala 2', z3: 'Terraza', z4: 'Jardín', roomNamePrompt: 'Nombre de sala:'
  },
  fr: {
    invalidWa: 'Numéro WhatsApp invalide', notFound: 'Client introuvable : ',
    ptsAdded: 'points ajoutés à', freeLunch: '6e Déjeuner Gratuit obtenu !', lunchStamp: 'Tampon déjeuner',
    hideQr: 'Masquer QR', showQr: 'Voir QR', trainTitle: 'Formation 15 min :', trainSub: 'Besoin d’aide ?',
    qrTableTitle: '1. QR Code Tables & Réseaux', tableNumPh: 'N° Table optionnel (ex. 5 ou Terrasse)',
    copyLink: 'Copier Lien Client', linkCopied: 'Lien copié !',
    qrStaffTitle: '2. Pass QR Caisse —', qrStaffSub: 'Enregistrer pour ouvrir avec PIN',
    closeCam: 'Fermer Caméra', scanClient: 'Scanner QR Client', selectClient: 'Choisir un client',
    pts: 'Points', lunches: 'Déjeuners', addPts: '+ Points', addLunch: '+ Déjeuner',
    waTitle: 'WhatsApp Anniversaires & Segments', allClients: 'Tous les Clients', bdayToday: '🎂 Anniversaires',
    openChat: 'Ouvrir Chat',
    sendWaBtn: 'Envoyer sur WhatsApp', defaultWa: 'Bonjour ! Nous avons une offre spéciale pour vous chez',
    ordersTitle: 'Commandes (24h)', noOrders: 'Aucune commande ces dernières 24h.',
    markDone: 'Terminer', completed: 'Terminé', archiveBtn: 'Archiver',
    myLocations: 'Mes Établissements', soundOn: 'Son ON', soundOff: 'Son OFF',
    hallBtn: 'Tables en Salle', backBtn: 'Retour', toServe: 'À servir à table', servedOut: 'Sorti',
    alreadyServed: 'Déjà servi à table', tablePay: 'Paiement à table', cash: 'Espèces', card: 'Carte',
    closeFreeTable: 'Clôturer & Libérer', addTbl: '+ Ajouter Table', selMerge: 'Sélectionner p/ Unir',
    cancelSel: 'Annuler', mergeBtn: 'Unir Sélectionnées', splitBtn: 'Séparer', freeLbl: 'Libre',
    z1: 'Salle 1', z2: 'Salle 2', z3: 'Terrasse', z4: 'Jardin', roomNamePrompt: 'Nom de la salle :'
  },
  de: {
    invalidWa: 'Ungültige WhatsApp-Nummer', notFound: 'Kunde nicht gefunden: ',
    ptsAdded: 'Punkte hinzugefügt für', freeLunch: '6. Gratis-Mittagessen eingelöst!', lunchStamp: 'Mittagsstempel',
    hideQr: 'QR ausblenden', showQr: 'QR zeigen', trainTitle: '15 Min. Schulung:', trainSub: 'Hilfe bei der Einrichtung?',
    qrTableTitle: '1. Tisch- & Social-QR-Code', tableNumPh: 'Optionale Tischnr. (z.B. 5 oder Terrasse)',
    copyLink: 'Kundenlink kopieren', linkCopied: 'Link kopiert!',
    qrStaffTitle: '2. Kassen-QR-Pass —', qrStaffSub: 'Speichern für Kasse mit PIN',
    closeCam: 'Kamera schließen', scanClient: 'Kunden-QR scannen', selectClient: 'Kunde wählen',
    pts: 'Punkte', lunches: 'Mittagessen', addPts: '+ Punkte', addLunch: '+ Mittag',
    waTitle: 'WhatsApp Geburtstage & Segmente', allClients: 'Alle Kunden', bdayToday: '🎂 Geburtstage Heute',
    openChat: 'Chat öffnen',
    sendWaBtn: 'Per WhatsApp senden', defaultWa: 'Hallo! Wir haben ein besonderes Angebot für dich bei',
    ordersTitle: 'Letzte 24 Stunden', noOrders: 'Keine Bestellungen in den letzten 24h.',
    markDone: 'Fertig', completed: 'Erledigt', archiveBtn: 'Archivieren',
    myLocations: 'Meine Restaurants', soundOn: 'Ton AN', soundOff: 'Ton AUS',
    hallBtn: 'Tische im Saal', backBtn: 'Zurück', toServe: 'Am Tisch servieren', servedOut: 'Raus',
    alreadyServed: 'Bereits serviert', tablePay: 'Tischzahlung', cash: 'Bar', card: 'Karte',
    closeFreeTable: 'Schließen & Freigeben', addTbl: '+ Tisch hinzufügen', selMerge: 'Zum Verbinden wählen',
    cancelSel: 'Abbrechen', mergeBtn: 'Ausgewählte verbinden', splitBtn: 'Trennen', freeLbl: 'Frei',
    z1: 'Saal 1', z2: 'Saal 2', z3: 'Terrasse', z4: 'Garten', roomNamePrompt: 'Raumname:'
  },
  pl: {
    invalidWa: 'Nieprawidłowy numer WhatsApp', notFound: 'Nie znaleziono klienta: ',
    ptsAdded: 'punktów dodano do', freeLunch: '6. Darmowy Obiad odebrany!', lunchStamp: 'Pieczątka obiadowa',
    hideQr: 'Ukryj QR', showQr: 'Pokaż QR', trainTitle: 'Szkolenie 15 min:', trainSub: 'Pomoc w konfiguracji?',
    qrTableTitle: '1. Kod QR Stolików i Social', tableNumPh: 'Opcjonalny nr stolika (np. 5)',
    copyLink: 'Kopiuj Link Klienta', linkCopied: 'Link skopiowany!',
    qrStaffTitle: '2. Przepustka QR Kasy —', qrStaffSub: 'Zapisz, aby otworzyć kasę PIN-em',
    closeCam: 'Zamknij Kamerę', scanClient: 'Skanuj QR Klienta', selectClient: 'Wybierz klienta',
    pts: 'Punkty', lunches: 'Obiady', addPts: '+ Punkty', addLunch: '+ Obiad',
    waTitle: 'WhatsApp Urodziny i Segmenty', allClients: 'Wszyscy Klienci', bdayToday: '🎂 Urodziny Dziś',
    openChat: 'Otwórz Czat',
    sendWaBtn: 'Wyślij na WhatsApp', defaultWa: 'Cześć! Mamy dla Ciebie specjalną ofertę w',
    ordersTitle: 'Ostatnie 24 godziny', noOrders: 'Brak zamówień z ostatnich 24h.',
    markDone: 'Zakończ', completed: 'Zakończono', archiveBtn: 'Archiwizuj',
    myLocations: 'Moje Lokale', soundOn: 'Dźwięk WŁ', soundOff: 'Dźwięk WYŁ',
    hallBtn: 'Stoliki na Sali', backBtn: 'Wstecz', toServe: 'Do podania do stolika', servedOut: 'Wydano',
    alreadyServed: 'Już podano do stolika', tablePay: 'Płatność przy stoliku', cash: 'Gotówka', card: 'Karta',
    closeFreeTable: 'Zamknij i Zwolnij', addTbl: '+ Dodaj Stolik', selMerge: 'Wybierz do połączenia',
    cancelSel: 'Anuluj', mergeBtn: 'Połącz wybrane', splitBtn: 'Rozdziel', freeLbl: 'Wolny',
    z1: 'Sala 1', z2: 'Sala 2', z3: 'Taras', z4: 'Ogród', roomNamePrompt: 'Nazwa sali:'
  }
};
const COURSE_ORDER = {
  PT: ['bebidas', 'água', 'agua', 'couvert', 'entradas', 'sopas', 'peixe', 'carne', 'sobremesas', 'café', 'cafe'],
  IT: ['bevande', 'acqua', 'antipasti', 'primi', 'secondi', 'contorni', 'dolci', 'caffè', 'caffe'],
  ES: ['bebidas', 'entrantes', 'primeros', 'segundos', 'postres', 'café', 'cafe'],
  FR: ['boissons', 'entrées', 'entrees', 'plats', 'fromages', 'desserts', 'café', 'cafe'],
  DEFAULT: ['drinks', 'starters', 'mains', 'sides', 'desserts', 'coffee']
};

const getCourseRank = (line, countryCode) => {
  const code = (countryCode || 'PT').toUpperCase();
  const orderList = COURSE_ORDER[code] || COURSE_ORDER.DEFAULT;
  const lower = (line || '').toLowerCase();
  const idx = orderList.findIndex((cat) => lower.includes(`[${cat}]`) || lower.startsWith(cat));
  return idx === -1 ? 99 : idx;
};

const sortOrderLinesByCountry = (rawTitle, countryCode) => {
  if (!rawTitle || !rawTitle.includes('\n')) return rawTitle;
  const lines = rawTitle.split('\n').filter(Boolean);
  return [...lines].sort((a, b) => getCourseRank(a, countryCode) - getCourseRank(b, countryCode)).join('\n');
};

import {extractOrderTable,orderBody,dishLines,orderLabels,service,isTakeaway} from './orderView.mjs';

const playOrderBell = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {}
};

const openWa = (rawPhone, text, errMsg) => {
  const link=whatsapp(rawPhone,text);
  if(!link) return alert(errMsg);
  window.location.assign(link);
};

export function BusinessNav({lang,tab,setTab,owner}){
  const l=labelsFor(lang);
  const items=[['home',l.dashboard,LayoutDashboard],['hall',l.hall,Utensils],['menu',l.menu,BookOpen],['clients',l.clients,Users],['wa','WhatsApp',MessageCircle]];
  return <nav style={owner?undefined:{gridTemplateColumns:"repeat(3,1fr)"}} className="business-nav" aria-label="TheYep Business">
    {items.filter(([id])=>owner || !["wa","menu"].includes(id)).map(([id,title,Icon])=><button type="button" key={id} data-section={id}
      aria-current={tab===id?'page':undefined} onClick={()=>{setTab(id);window.scrollTo(0,0)}}>
      <Icon size={21}/>{id==='home'?'TheYep':title}
    </button>)}
  </nav>;
}

// The database keeps the original keys regardless of the display language.
const preferences = [
  ['Almoco','segLunch','🥗'], ['Aperitivo','segAperitivo','🍷'], ['Jantar','segDinner','🍽️']
];
function preferenceKey(value){
  return value==='Almoço'?'Almoco':value;
}
function preferenceLabels(segments,lang,icons=false){
  const translations=T[lang] || T.en;
  return (segments || []).map(value=>{
    const item=preferences.find(([key])=>key===preferenceKey(value));
    return item ? (icons?item[2]+' ':'')+translations[item[1]] : value;
  });
}

import {RouteLink} from './RouteLink';
import {terms as alcoholTerms} from './TakeawayFields';
import {words as catalogueText} from './Catalogue';
import {fulfil,ServicePanel,Estimate} from './Services';
import {VipSettings} from './VipContact';
export function MerchantPanel({ tab,restaurant,items, onBrand, restId, restName, onSwitchRestaurant, reloadItems, setTab, lang = 'en' }) {
  const t = MV_TEXT[lang] || MV_TEXT.en;
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [restCountry, setRestCountry] = useState('PT');
  const [myRestaurants, setMyRestaurants] = useState([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [origin,setOrigin]=useState('');
  const owner=restaurant.id===restId && restaurant.access==='owner';
  const advancedFloor=restaurant.id===restId&&restaurant.premium===true&&(restaurant.until==null||Date.parse(restaurant.until)>Date.now());
  const section=tab==='home'||(!owner && ['menu','wa'].includes(tab))?'orders':tab;
  const [search,setSearch]=useState('');
  const label=labelsFor(lang);
  const [qrTableNum, setQrTableNum] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeClient, setActiveClient] = useState(null);
  const [euro, setEuro] = useState('15');
  const [segFilter, setSegFilter] = useState('ALL');
  const [waText, setWaText] = useState(`${t.defaultWa} ${restName}!`);

  const [activeZone, setActiveZone] = useState('z1');
  const [zoneNames, setZoneNames] = useState({});
  const [floorTables, setFloorTables] = useState([]);
  const [tableBookings,setTableBookings]=useState([]);
  useEffect(()=>{
    if(tab!=='hall'||!owner||!restId)return;
    let active=true;
    async function refresh(){
      try{
        const cfg=await bookingCall('booking_config',restId);
        const day=new Intl.DateTimeFormat('sv-SE',{timeZone:cfg.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
        const rows=await bookingCall('booking_list',restId,{day});
        if(active)setTableBookings(rows.filter(r=>r.status==='confirmed'&&Date.parse(r.end_at)>Date.now()));
      }catch{if(active)setTableBookings([]);}
    }
    refresh();const timer=setInterval(refresh,15000);return()=>{active=false;clearInterval(timer)};
  },[tab,owner,restId]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeList, setMergeList] = useState([]);
  const [servedItemsMap, setServedItemsMap] = useState({});
  const [payMethod, setPayMethod] = useState('card');
  const lastOrderCountRef = useRef(null);
  const dragRef = useRef(null);
  const areaRef = useRef(null);
  const swipeStartRef = useRef(null);
  useEffect(() => { setWaText(`${t.defaultWa} ${restName}!`); }, [lang, restName]);

  const defaultFloor = () => Array.from({ length: 15 }, (_, i) => ({
    id: String(i + 1), label: String(i + 1), members: [String(i + 1)],
    zone: 'z1', x: (i % 5) * 60 + 12, y: Math.floor(i / 5) * 68 + 14
  }));

  useEffect(() => {
    if (!restId) return;
    try {
      const saved = JSON.parse(localStorage.getItem(`theyep_floor_${restId}`) || 'null');
      if (Array.isArray(saved) && saved.length > 0) {
        setFloorTables(saved.map(tb => ({ ...tb, zone: tb.zone || 'z1' })));
      } else { setFloorTables(defaultFloor()); }
      const zn = JSON.parse(localStorage.getItem(`theyep_zones_${restId}`) || '{}');
      if (zn && typeof zn === 'object') setZoneNames(zn);
      const sv = JSON.parse(localStorage.getItem(`theyep_served_${restId}`) || '{}');
      if (sv && typeof sv === 'object') setServedItemsMap(sv);
    } catch { setFloorTables(defaultFloor()); }
  }, [restId]);

  const saveFloor = (next) => {
    setFloorTables(next);
    try { localStorage.setItem(`theyep_floor_${restId}`, JSON.stringify(next)); } catch {}
  };

  const renameZone = (zId, currentLabel) => {
    const val = prompt(t.roomNamePrompt, currentLabel);
    if (val && val.trim()) {
      const next = { ...zoneNames, [zId]: val.trim() };
      setZoneNames(next);
      try { localStorage.setItem(`theyep_zones_${restId}`, JSON.stringify(next)); } catch {}
    }
  };

  useEffect(() => {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('garfo_my_restaurants') || '[]'); } catch {}
    if (Array.isArray(saved) && saved.length > 0) setMyRestaurants(saved);
  }, [restId]);

  const loadClients = async () => {
    if (!restId) return;
    const { data } = await supabase.from('clients').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (Array.isArray(data)) setClients(data);
  };

  const loadOrders = async () => {
    if (!restId) return;
    const { data } = await supabase.from('orders').select('*').eq('restaurant_id', restId).order('created_at', { ascending: false });
    if (Array.isArray(data)) {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      const recent = data.filter((o) => {
        if (o.status === 'Archived') return false;
        const isRecent = !o.created_at || new Date(o.created_at).getTime() >= cutoff;
        const isRealOrder = Boolean(o.client_name) || Number(o.price) > 0 || Boolean(o.items_json);
        return isRecent && isRealOrder;
      });
      if (lastOrderCountRef.current !== null && recent.length > lastOrderCountRef.current && soundEnabled) playOrderBell();
      lastOrderCountRef.current = recent.length;
      setOrders(recent);
    }
  };

  useEffect(() => {
    lastOrderCountRef.current = null;
    setActiveClient(null);
    loadClients();
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, [restId, soundEnabled]);
  const zoneIds = ['z1', 'z2', 'z3', 'z4'];

  const handleAreaPtrDown = (e) => {
    if (dragRef.current) return;
    swipeStartRef.current = e.clientX;
  };

  const handleAreaPtrUp = (e) => {
    if (dragRef.current || swipeStartRef.current === null) return;
    const diff = e.clientX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (Math.abs(diff) > 55) {
      const idx = zoneIds.indexOf(activeZone);
      const nextIdx = diff < 0 ? (idx + 1) % zoneIds.length : (idx - 1 + zoneIds.length) % zoneIds.length;
      setActiveZone(zoneIds[nextIdx]);
      setMergeMode(false);
      setMergeList([]);
    }
  };

  const addNewFloorTable = () => {
    const nums = floorTables.flatMap(t => t.members.map(Number)).filter(n => !isNaN(n));
    const nextNum = String((nums.length ? Math.max(...nums) : floorTables.length) + 1);
    const zoneCount = floorTables.filter(t => (t.zone || 'z1') === activeZone).length;
    saveFloor([...floorTables, {
      id: nextNum, label: nextNum, members: [nextNum], zone: activeZone,
      x: (zoneCount % 5) * 60 + 12, y: Math.floor(zoneCount / 5) * 68 + 14
    }]);
  };

  const deleteFloorTable = async (tblId) => {
    const tbl=floorTables.find(tb=>tb.id===tblId);
    if(!owner || !tbl || orders.some(o=>tbl.members.includes(extractOrderTable(o))) || tableBookings.some(r=>r.table_ids.some(id=>tbl.members.includes(id)))) return;
    const promptText={it:'Eliminare il tavolo',en:'Delete table',pt:'Eliminar mesa',es:'Eliminar mesa',fr:'Supprimer la table',de:'Tisch löschen',pl:'Usunąć stolik'};
    if(!window.confirm((promptText[lang]||promptText.en)+' '+tbl.label+'?'))return;
    const warning={it:'Impossibile eliminare: tavolo prenotato o verifica non riuscita.',en:'Cannot delete: table reserved or check failed.',pt:'Não é possível eliminar: mesa reservada ou falha na verificação.',es:'No se puede eliminar: mesa reservada o fallo de comprobación.',fr:'Suppression impossible : table réservée ou vérification échouée.',de:'Löschen nicht möglich: Tisch reserviert oder Prüfung fehlgeschlagen.',pl:'Nie można usunąć: stolik zarezerwowany lub błąd weryfikacji.'};
    try {
      if(await bookingCall('booking_table_in_use',restId,{ids:tbl.members})!==false){alert(warning[lang]||warning.en);return;}
    } catch {alert(warning[lang]||warning.en);return;}
    saveFloor(floorTables.filter(t => t.id !== tblId)); setSelectedTable(null);
  };

  const mergeSelectedTables = () => {
    if (mergeList.length < 2) return;
    const chosen = mergeList.map(id => floorTables.find(t => t.id === id)).filter(Boolean);
    const first = chosen[0];
    const allMembers = [...new Set(chosen.flatMap(t => t.members))];
    const merged = { id: first.id, label: first.label, members: allMembers, zone: first.zone || activeZone, x: first.x, y: first.y };
    saveFloor([...floorTables.filter(t => !mergeList.includes(t.id)), merged]);
    setMergeList([]); setMergeMode(false);
  };

  const splitMergedTable = (tbl) => {
    const z = tbl.zone || activeZone;
    const restored = tbl.members.map((m, idx) => ({
      id: m, label: m, members: [m], zone: z, x: Math.min(250, tbl.x + idx * 24), y: Math.min(440, tbl.y + idx * 20)
    }));
    saveFloor([...floorTables.filter(t => t.id !== tbl.id), ...restored]);
    setSelectedTable(null);
  };

  const renameFloorTable = (tbl) => {
    const newName = prompt(label.table, tbl.label);
    if (newName && newName.trim()) saveFloor(floorTables.map(t => t.id === tbl.id ? { ...t, label: newName.trim() } : t));
  };

  const handlePtrDown = (e, tbl) => {
    e.stopPropagation();
    if (mergeMode || !advancedFloor) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const boxW = tbl.members.length > 1 ? 86 : 56;
    const maxX = Math.max(220, (areaRef.current?.clientWidth || 340) - boxW - 12);
    const maxY = Math.max(430, (areaRef.current?.clientHeight || 520) - 56 - 12);
    dragRef.current = { id: tbl.id, startX: e.clientX, startY: e.clientY, origX: tbl.x, origY: tbl.y, maxX, maxY, moved: false };
  };

  const handlePtrMove = (e) => {
    if (!dragRef.current) return;
    const { id: dragId, startX, startY, origX, origY, maxX, maxY } = dragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragRef.current.moved = true;
    const nx = Math.max(12, Math.min(maxX, origX + dx));
    const ny = Math.max(12, Math.min(maxY, origY + dy));
    setFloorTables(prev => prev.map(t => t.id === dragId ? { ...t, x: nx, y: ny } : t));
  };


  const handlePtrUp = (e, tbl) => {
    e.stopPropagation();
    const wasMoved = dragRef.current?.moved;
    dragRef.current = null;
    if (wasMoved) { saveFloor(floorTables); return; }
    if (mergeMode && advancedFloor) {
      setMergeList(prev => prev.includes(tbl.id) ? prev.filter(x => x !== tbl.id) : [...prev, tbl.id]);
    } else { setSelectedTable(tbl.id); }
  };
  const changeOrder = async (id,status) => {
    const {data,error}=await supabase.from('orders').update({status}).eq('id',id);
    if(error || data?.[0]?.status!==status) {
      alert(copy[lang][8]);
      return false;
    }
    return true;
  };
  const completeOrder = async id => { await changeOrder(id,'Completed'); await loadOrders(); };
  const archiveOrder = async id => { await changeOrder(id,'Archived'); await loadOrders(); };
  const markLineServed = (itemKey) => {
    setServedItemsMap((prev) => {
      const next = { ...prev, [itemKey]: true };
      try { localStorage.setItem(`theyep_served_${restId}`, JSON.stringify(next)); } catch {}
      return next;
    });
  };
  const closeAndFreeTable = async (tblObj) => {
    const tblOrders = orders.filter((o) => tblObj.members.includes(extractOrderTable(o)));
    for (const o of tblOrders) {
      if(!await changeOrder(o.id,'Archived')) return loadOrders();
    }
    setSelectedTable(null); await loadOrders();
  };
  const handleScanCode = (code) => {
    setScanOpen(false);
    const found = clients.find(c => c.qr_code === code.trim());
    if (found) setActiveClient(found); else alert(t.notFound + code);
  };
  const addPoints = async () => {
    if (!activeClient) return;
    const pts = Math.round(parseFloat(euro) || 0);
    const newPts = activeClient.points + pts;
    const {data,error}=await supabase.from('clients').update({ points: newPts, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    if(error||!data?.length) return alert(copy[lang][8]);
    setActiveClient({ ...activeClient, points: newPts }); loadClients();
    alert(`+${pts} ${t.ptsAdded} ${activeClient.full_name}!`);
  };
  const addLunchStamp = async () => {
    if (!activeClient) return;
    const next = activeClient.lunch_stamps >= 5 ? 0 : activeClient.lunch_stamps + 1;
    const {data,error}=await supabase.from('clients').update({ lunch_stamps: next, last_visit: new Date().toISOString() }).eq('id', activeClient.id);
    if(error||!data?.length) return alert(copy[lang][8]);
    setActiveClient({ ...activeClient, lunch_stamps: next }); loadClients();
    alert(next === 0 ? t.freeLunch : `${t.lunchStamp} (${next}/5)!`);
  };

  useEffect(()=>{
    setScanOpen(false);
    if(tab==='wa'||tab==='clients') loadClients();
    if(tab!=='hall'){setSelectedTable(null);setMergeMode(false);setMergeList([])}
  },[tab]);
  if (tab==='hall') {
    const zoneTables = floorTables.filter(tb => (tb.zone || 'z1') === activeZone);
    const activeTblObj = floorTables.find(tb => tb.id === selectedTable);
    const tblOrders = activeTblObj ? orders.filter((o) => activeTblObj.members.includes(extractOrderTable(o))) : [];
    const tblLines = tblOrders.flatMap((o) => {
      return orderBody(o).split('\n').filter(Boolean).map((line, idx) => ({ key: `${o.id}_${idx}`, text: line }));
    });
    const toServeLines = tblLines.filter((l) => !servedItemsMap[l.key]).sort((a, b) => getCourseRank(a.text, restCountry) - getCourseRank(b.text, restCountry));
    const servedLines = tblLines.filter((l) => servedItemsMap[l.key]);
    const tableTotal = tblOrders.reduce((acc, o) => acc + (Number(o.price) || 0), 0);
    const zonesList = zoneIds.map((id) => ({ id, name: zoneNames[id] || t[id] }));
    const currentZoneObj = zonesList.find(z => z.id === activeZone) || zonesList[0];

    return (
      <div className="stack">
        <div className="row-between">
          <button type="button" onClick={() => { setSelectedTable(null); setMergeMode(false); setMergeList([]); setTab('home'); }} style={{ background: 'transparent', border: 'none', color: '#555', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, padding: 0, cursor: 'pointer' }}>
            <ChevronLeft size={16} /> {t.backBtn}
          </button>
          <strong style={{ fontSize: 14, color: '#1C2420' }}>🪑 {t.hallBtn} ({floorTables.length})</strong>
        </div>

        {owner&&<BookingButton lang={lang} merchant onClick={()=>setTab('reservations')}/>}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          {zonesList.map((z) => {
            const cnt = floorTables.filter(tb => (tb.zone || 'z1') === z.id).length;
            const isAct = activeZone === z.id;
            return (
              <button key={z.id} type="button" onClick={() => { setActiveZone(z.id); setMergeMode(false); setMergeList([]); }}
                style={{ flex: 1, minWidth: 74, padding: '7px 6px', borderRadius: 10, fontSize: 11, fontWeight: 800, border: isAct ? 'none' : '1px solid #CBD5E1', background: isAct ? '#1C2420' : '#fff', color: isAct ? '#fff' : '#1C2420', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                {z.name} ({cnt})
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" disabled={!advancedFloor} onClick={addNewFloorTable} className="btn-dark" style={{ fontSize: 11, padding: '6px 10px' }}>{t.addTbl}</button>
          <button type="button" disabled={!advancedFloor} onClick={() => { setMergeMode(!mergeMode); setMergeList([]); }} style={{ fontSize: 11, padding: '6px 10px', borderRadius: 8, fontWeight: 700, border: '1px solid #355245', background: mergeMode ? '#355245' : '#fff', color: mergeMode ? '#fff' : '#355245' }}>
            {mergeMode ? t.cancelSel : t.selMerge}
          </button>
          {advancedFloor && mergeMode && mergeList.length >= 2 && (
            <button type="button" onClick={mergeSelectedTables} style={{ fontSize: 11, padding: '6px 10px', borderRadius: 8, fontWeight: 800, background: '#C06C52', color: '#fff', border: 'none' }}>
              {t.mergeBtn} ({mergeList.length})
            </button>
          )}
        </div>
        {!advancedFloor&&<small>{pilotText(lang)[10]}</small>}
        <div ref={areaRef} onPointerDown={handleAreaPtrDown} onPointerMove={handlePtrMove} onPointerUp={handleAreaPtrUp}
          style={{ position: 'relative', width: '100%', height: 520, background: '#F6F7F4', border: '2px dashed #CBD5E1', borderRadius: 16, overflow: 'hidden', touchAction: 'none' }}>
          {zoneTables.map((tbl) => {
            const activeCount = orders.filter((o) => tbl.members.includes(extractOrderTable(o))).length;
            const booked=tableBookings.filter(r=>r.table_ids.some(id=>tbl.members.includes(id)));
            const isSel = mergeList.includes(tbl.id);
            const isMerged = tbl.members.length > 1;
            return (
              <div key={tbl.id} onPointerDown={(e) => handlePtrDown(e, tbl)} onPointerUp={(e) => handlePtrUp(e, tbl)}
                style={{
                  position: 'absolute', left: tbl.x, top: tbl.y, width: isMerged ? 86 : 56, height: 56, borderRadius: 12,
                  background: isSel ? '#355245' : activeCount > 0 ? '#FFF7F4' : '#fff',
                  color: isSel ? '#fff' : '#1C2420',
                  border: isSel ? '2px solid #1C2420' : activeCount > 0 ? '2px solid #C06C52' : '1px solid #CBD5E1',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  cursor: 'grab', userSelect: 'none', padding: 4, textAlign: 'center'
                }}>
                <strong style={{ fontSize: 12, lineHeight: 1.1 }}>{tbl.label}</strong>
                <span style={{ fontSize: 9, fontWeight: 700, color: isSel ? '#D5E2DC' : activeCount > 0 ? '#C06C52' : '#888' }}>
                  {isMerged ? `(${tbl.members.length}x)` : activeCount > 0 ? `${activeCount} ord` : t.freeLbl}
                  {booked.length>0&&<b style={{display:'block',color:'#a05239'}}>📅 {booked.length}</b>}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, marginTop: -2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <strong style={{ fontSize: 15, color: '#1C2420' }}>{currentZoneObj.name} ({zoneTables.length})</strong>
            <button type="button" disabled={!advancedFloor} onClick={() => renameZone(currentZoneObj.id, currentZoneObj.name)} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: '#E6ECE8', border: 'none', cursor: 'pointer' }}>✏️</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>
            {zoneIds.map(z => <span key={z} style={{ width: 7, height: 7, borderRadius: 99, background: activeZone === z ? '#1C2420' : '#CBD5E1' }} />)}
          </div>
        </div>

        {activeTblObj && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div className="card-box stack" style={{ width: '100%', maxWidth: 420, maxHeight: '88vh', overflowY: 'auto', background: '#fff', gap: 12 }}>
              <div className="row-between" style={{ borderBottom: '1px solid #eee', paddingBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 16 }}>🪑 {activeTblObj.label}</strong>
                  <button type="button" disabled={!advancedFloor} onClick={() => renameFloorTable(activeTblObj)} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: '#eee', border: 'none' }}>✏️</button>
                  {advancedFloor && activeTblObj.members.length > 1 && (
                    <button type="button" onClick={() => splitMergedTable(activeTblObj)} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: '#FEF3C7', color: '#92400E', border: 'none', fontWeight: 700 }}>{t.splitBtn}</button>
                  )}
                  {owner && advancedFloor && tblOrders.length === 0 && !tableBookings.some(r=>r.table_ids.some(id=>activeTblObj.members.includes(id))) && (
                    <button type="button" onClick={() => deleteFloorTable(activeTblObj.id)} style={{ fontSize: 11, padding: '2px 7px', borderRadius: 6, background: '#FEE2E2', color: '#B91C1C', border: 'none', fontWeight: 700 }}>🗑️</button>
                  )}
                </div>
                <button type="button" onClick={() => setSelectedTable(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
              </div>
              {tableBookings.filter(r=>r.table_ids.some(id=>activeTblObj.members.includes(id))).map(r=><div key={r.id} style={{padding:8,background:'#f4e3d8',borderRadius:8}}>📅 {String(Math.floor(r.service_minute/60)).padStart(2,'0')}:{String(r.service_minute%60).padStart(2,'0')} · {r.party} · {r.clients?.full_name||r.guest_name}</div>)}
              <TableOrder key={restId+':'+activeTblObj.id} rest={restId} table={activeTblObj.members[0]} items={items||[]} lang={lang} onSent={loadOrders}/>
              <div className="stack" style={{ gap: 6 }}>
                <strong style={{ fontSize: 13, color: '#C06C52' }}>{t.toServe} ({toServeLines.length})</strong>
                {toServeLines.length === 0 ? <span style={{ fontSize: 12, opacity: 0.6 }}>—</span> : toServeLines.map((item) => (
                  <div key={item.key} className="row-between" style={{ background: '#F6F7F4', padding: '6px 10px', borderRadius: 8, fontSize: 13 }}>
                    <span>{dishLines(item.text).join(" ")}</span>
                    <button type="button" onClick={() => markLineServed(item.key)} className="btn-dark" style={{ fontSize: 11, padding: '4px 8px' }}>{t.servedOut}</button>
                  </div>
                ))}
              </div>
              <div className="stack" style={{ gap: 4 }}>
                <strong style={{ fontSize: 13, color: '#355245' }}>{t.alreadyServed} ({servedLines.length})</strong>
                {servedLines.length === 0 ? <span style={{ fontSize: 12, opacity: 0.6 }}>—</span> : servedLines.map((item) => (
                  <div key={item.key} style={{ fontSize: 12, opacity: 0.65, textDecoration: 'line-through', paddingLeft: 4 }}>✓ {dishLines(item.text).join(" ")}</div>
                ))}
              </div>
              <div className="stack" style={{ background: '#EBF2EE', padding: 12, borderRadius: 12, gap: 8 }}>
                <div className="row-between">
                  <strong style={{ fontSize: 13 }}>{t.tablePay}</strong>
                  <strong style={{ fontSize: 16, color: '#1C2420' }}>{formatPrice(tableTotal,lang)}</strong>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" onClick={() => setPayMethod('cash')} style={{ flex: 1, padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 700, border: '1px solid #355245', background: payMethod === 'cash' ? '#355245' : '#fff', color: payMethod === 'cash' ? '#fff' : '#355245', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><Banknote size={14} /> {t.cash}</button>
                  <button type="button" onClick={() => setPayMethod('card')} style={{ flex: 1, padding: 8, borderRadius: 8, fontSize: 12, fontWeight: 700, border: '1px solid #355245', background: payMethod === 'card' ? '#355245' : '#fff', color: payMethod === 'card' ? '#fff' : '#355245', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}><CreditCard size={14} /> {t.card}</button>
                </div>
                <button type="button" onClick={() => closeAndFreeTable(activeTblObj)} style={{ width: '100%', padding: 10, borderRadius: 10, background: '#C06C52', color: '#fff', fontWeight: 800, fontSize: 13, border: 'none', cursor: 'pointer' }}>{t.closeFreeTable}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
  const isWL=restaurant.white===true;
  const {tableUrl,staffUrl}=restaurantLinks(process.env.THEYEP_PUBLIC_ORIGIN || (typeof window==='undefined'?'https://localhost':window.location.origin),restId,qrTableNum,isWL);
  const supportMsg = `Hello! I registered "${restName}" on TheYep PRO and would like to schedule the 15-min setup call.`;
  const todayMD = new Intl.DateTimeFormat('sv-SE').format(new Date()).slice(5, 10);
  const campaignsEnabled=restaurant.id===restId && canCampaign(restaurant.tier) && Date.parse(restaurant.until)>Date.now();
  async function campaign(client,message){
    const {data}=await action('wa_recipient',{rest:restId,id:client.id,personalized:segFilter!=='ALL'});
    if(!data?.phone && Date.parse(restaurant.until)<=Date.now()){
      onBrand({...restaurant,tier:'free',white:false});
      return;
    }
    if(!data?.phone){loadClients();return alert(promotionText[lang][4])}
    openWa(data.phone,message,t.invalidWa);
  }
  const filtered = clients.filter(c=>c.restaurant_id===restId && c.wa_consent && (segFilter==='ALL'||c.wa_personalized)).filter(c => segFilter === 'BDAY' ? (c.birth_date && c.birth_date.slice(5, 10) === todayMD) : segFilter === 'ALL' ? true : (c.segments || []).some(value=>preferenceKey(value)===segFilter));

  const matching=clients.filter(c=>[c.full_name,c.phone,c.qr_code].some(v=>String(v||'').toLocaleLowerCase(lang).includes(search.trim().toLocaleLowerCase(lang))));
  const titles={orders:label.dashboard,menu:label.menu,clients:label.clients,wa:'WhatsApp',qr:'QR'};
  return (
    <div className="stack dashboard">
      <div className="stack">
        <div className="row-between">
          <div><small className="business-name">TheYep Business</small><h1>{titles[section]}</h1></div>
          <button type="button" className="refresh" aria-label={label.refresh} onClick={()=>{loadClients();loadOrders();reloadItems()}}><RefreshCw size={17}/></button>
        </div>
        {section==='orders' && <div className="metrics">
          <button onClick={()=>document.getElementById('live-orders')?.scrollIntoView()}><ShoppingBag size={18}/><b>{orders.length}</b>{label.orders}</button>
          <button onClick={()=>setTab('hall')}><Utensils size={18}/><b>{floorTables.length}</b>{label.hall}</button>
          <button onClick={()=>setTab('clients')}><Users size={18}/><b>{clients.length}</b>{label.clients}</button>
        </div>}
        <div className="business-tools">
          <button data-section="qr" onClick={()=>setTab(section==='qr'?'home':'qr')}><QrCode size={18}/> {section==='qr'?t.hideQr:t.showQr}</button>
          <button onClick={()=>setTab('chat')}><MessageCircle size={18}/> {t.openChat}</button>
        </div>
        {owner&&<BookingButton lang={lang} merchant onClick={()=>setTab('reservations')}/>}
        {owner&&section==='orders'&&<div className="card-box stack"><div className="row-between"><strong>{restaurant.tier==='free'?'TheYep FREE':restaurant.white?'White Label':'TheYep PRO'}</strong>{!restaurant.paid&&restaurant.tier!=='free'&&<small>{remainingDays(restaurant.until)} · {pilotText(lang)[4]}</small>}</div><button type="button" className="btn-qr" onClick={()=>{const node=document.getElementById('pilot-subscription');if(node){const parent=node.closest('details');if(parent)parent.open=true;node.scrollIntoView({behavior:'smooth'});}}}>{pilotText(lang)[6]}</button></div>}
        {owner && myRestaurants.length > 1 && (
          <select value={restId} onChange={(e) => { const chosen = myRestaurants.find((r) => String(r.id) === e.target.value); if (chosen && onSwitchRestaurant) onSwitchRestaurant(chosen.id, chosen.name); }} style={{ marginTop: 0, background: '#fff', color: '#1C2420', fontWeight: 700, fontSize: 13, borderRadius: 10, padding: '8px 10px' }}>
            {myRestaurants.map((r) => <option key={r.id} value={r.id}>🏪 {t.myLocations}: {r.name} {String(r.id).startsWith('wl-') ? '(White Label)' : '(PRO)'}</option>)}
          </select>
        )}
      </div>

      {section==='orders' && <>
      {owner && <SetupGuide venue={restaurant} items={items} lang={lang} setTab={setTab}/>}
      {owner && campaignsEnabled && <ServicePanel onOrigin={setOrigin} key={restId} rest={restId} lang={lang}/>}
      <div id="live-orders" className="card-box stack">
        <div className="row-between">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 16 }}><ShoppingBag size={16} color="#C06C52" /> {t.ordersTitle} ({orders.length})</strong>
          <button type="button" onClick={() => { const next = !soundEnabled; setSoundEnabled(next); if (next) playOrderBell(); }} style={{ fontSize: 11, padding: '4px 8px', borderRadius: 8, background: soundEnabled ? '#EBF2EE' : '#eee', color: '#1C2420', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
            {soundEnabled ? <Volume2 size={13} color="#355245" /> : <VolumeX size={13} />} {soundEnabled ? t.soundOn : t.soundOff}
          </button>
        </div>
        {orders.length === 0 ? <span style={{ fontSize: 13, opacity: 0.7 }}>{t.noOrders}</span> : (
          <div className="stack" style={{ maxHeight: 300, overflowY: 'auto', gap: 8 }}>
            {orders.map((o) => {
              const isDone = [t.completed, 'Completed', 'Concluído', 'Completato'].includes(o.status);
              const tableTag=extractOrderTable(o);
              const sortedTitle=dishLines(sortOrderLinesByCountry(orderBody(o),restCountry)).join('\n');
              return (
                <div key={o.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8, gap: 8, alignItems: 'flex-start' }}>
                  <div style={{ fontSize: 13, flex: 1 }}>
                    {tableTag ? <span style={{ display: 'inline-block', background: '#C06C52', color: '#fff', fontSize: 11, fontWeight: 800, padding: '2px 7px', borderRadius: 6, marginRight: 6 }}>🪑 {tableTag}</span> : <small style={{display:"block"}}>{o.fulfilment==='delivery'?fulfil[lang][2]:isTakeaway(o)?service[lang][0]:orderLabels[lang][0]}</small>}
                    <Estimate order={o} lang={lang}/>
                    <RouteLink origin={origin} address={o.delivery_address} postal={o.delivery_postal} lang={lang}/>
                    <strong style={{ whiteSpace: 'pre-line' }}>{sortedTitle}</strong>
                    <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>{o.client_name || ""} • {orderTime(o.created_at,lang)}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {Number(o.price) > 0 && <strong style={{ fontSize: 12 }}>{formatPrice(o.price,lang)}</strong>}
                    <button className="btn-role print-order" onClick={()=>{
                      const slip=document.createElement('pre');
                      slip.className='print-ticket';
                      slip.textContent=[restaurant.name,'#'+o.id.slice(0,8),orderTime(o.created_at,lang,true),tableTag?label.hall+' '+tableTag:o.fulfilment==='delivery'?fulfil[lang][2]:isTakeaway(o)?service[lang][0]:orderLabels[lang][0],
                       o.client_name,orderTime(o.estimated_at,lang,true),o.delivery_address,o.delivery_postal,o.contains_alcohol?'⚠ '+alcoholTerms[lang][2]:'','----------------',sortedTitle,'----------------',o.delivery_fee?fulfil[lang][2]+' '+formatPrice(o.delivery_fee/100,lang):'',orderLabels[lang][3]+' '+formatPrice(o.price,lang)].filter(Boolean).join('\n');
                      document.body.append(slip);
                      try{window.print()}finally{slip.remove()}
                    }}>{catalogueText(lang)[18]}</button>
                    {isDone ? (<><span className="pill-pts" style={{ fontSize: 11 }}>{t.completed}</span><button type="button" onClick={() => archiveOrder(o.id)} style={{ fontSize: 11, padding: '5px 8px', borderRadius: 8, background: '#E6ECE8', color: '#1C2420', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><Archive size={12} /> {t.archiveBtn}</button></>) : (<button type="button" onClick={() => completeOrder(o.id)} className="btn-dark" style={{ fontSize: 11, padding: '5px 8px', display: 'flex', alignItems: 'center', gap: 4 }}><Check size={12} /> {t.markDone}</button>)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {SUPPORT_WA && <div className="card-box row-between" style={{ background: '#EFE6DD', border: '1px solid #E3CBB3', gap: 8 }}>
        <span style={{ fontSize: 12 }}><HelpCircle size={14} color="#C06C52" style={{ verticalAlign: 'middle' }}/> <strong>{t.trainTitle}</strong> {t.trainSub}</span>
        <button type="button" onClick={() => openWa(SUPPORT_WA, supportMsg, t.invalidWa)} style={{ background: '#116443', color: '#fff', padding: '7px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>WhatsApp</button>
      </div>}

      {owner && <>
        <div id="pilot-subscription"><BrandSettings key={restaurant.id} restaurant={restaurant} lang={lang} onChange={onBrand}/></div>
        <TeamAccess key={"team-"+restId} restaurant={restaurant} lang={lang} onChange={onBrand}/>
      </>}
      </>}
      {section==='qr' && (
        <div className="stack">
          <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center', border: '2px dashed #C06C52' }}>
            <strong>{t.qrTableTitle} {isWL ? '(White Label)' : '(TheYep)'}</strong>
            <input type="text" placeholder={t.tableNumPh} maxLength={48} value={qrTableNum} onChange={(e) => setQrTableNum(e.target.value)} style={{ maxWidth: 240, textAlign: 'center', fontSize: 13 }} />
            {qrTableNum.trim() && !tableLabel(qrTableNum) ? <small role="alert">{t.tableNumPh}</small> : <>
            <PrintableQr lang={lang} url={tableUrl} filename={restId+"-menu-"+(qrTableNum.trim()||"QR")}/>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(tableUrl).then(()=>alert(t.linkCopied)).catch(()=>prompt(t.copyLink,tableUrl)) ?? prompt(t.copyLink,tableUrl); }} className="btn-dark" style={{ fontSize: 12 }}><Copy size={13}/> {t.copyLink}</button>
            </>}
          </div>
          <div className="vip-card stack" style={{ textAlign: 'center', alignItems: 'center' }}>
            <strong style={{ color: '#F6F7F4' }}>{t.qrStaffTitle} {restName}</strong>
            <PrintableQr lang={lang} url={staffUrl} filename={restId+"-staff"}/>
            <span style={{ fontSize: 11, color: '#D5E2DC' }}>{teamText(lang)[5]}</span>
          </div>
        </div>
      )}

      {section==='clients' && <div className="card-box stack">
        <button onClick={() => setScanOpen(!scanOpen)} className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}><Camera size={16}/> {scanOpen ? t.closeCam : t.scanClient}</button>
        {scanOpen && <QrScanner lang={lang} onScan={handleScanCode} />}
        <input type="search" value={search} placeholder={label.search} onChange={e=>{setSearch(e.target.value);setActiveClient(null)}}/>
        <select onChange={e => setActiveClient(clients.find(c => c.id === e.target.value))} value={activeClient?.id || ''}>
          <option value="">-- {t.selectClient} ({matching.length}) --</option>
          {matching.map(c => <option key={c.id} value={c.id}>{c.full_name} · {c.points} {t.pts}</option>)}
        </select>
        {activeClient && (
          <div className="c-sage-light" style={{ padding: 12, borderRadius: 12 }}>
            <strong>{activeClient.full_name}</strong> — {t.pts}: <strong>{activeClient.points}</strong> | {t.lunches}: <strong>{activeClient.lunch_stamps}/5</strong>
            <p className="vip-preferences">{preferenceLabels(activeClient.segments,lang,true).join(' · ')}</p>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <input type="number" value={euro} onChange={e => setEuro(e.target.value)} style={{ width: 65, marginTop: 0 }} />
              <button onClick={addPoints} className="btn-dark">{t.addPts}</button>
              <button onClick={addLunchStamp} className="btn-qr">{t.addLunch}</button>
            </div>
          </div>
        )}
      </div>}

      {owner && <div hidden={section!=='menu'}><MerchantForms restId={restId} reloadItems={reloadItems} lang={lang} /></div>}

      {section==='wa' && restaurant.id===restId && <VipSettings key={restId} restaurant={restaurant} lang={lang} onChange={onBrand}/>}
      {section==='wa' && restaurant.id===restId && restaurant.tier && !campaignsEnabled &&
        <section className="card-box stack" id="whatsapp">
          <strong>TheYep PRO · White Label</strong>
          <span>{planBenefits(lang)[1]}</span>
          <small>TheYep Free · {planBenefits(lang)[0]}</small>
        </section>}
      {section==='wa' && campaignsEnabled && <div className="card-box stack">
        <strong id="whatsapp">{t.waTitle} ({filtered.length})</strong>
        <small>{promotionText[lang][5]}</small>
        <select value={segFilter} onChange={e => setSegFilter(e.target.value)}>
          <option value="ALL">{t.allClients}</option><option value="BDAY">{t.bdayToday}</option>
          {preferences.map(([key,label,icon])=><option key={key} value={key}>{icon} {(T[lang]||T.en)[label]}</option>)}
        </select>
        <input type="text" value={waText} onChange={e => setWaText(e.target.value)} />
        {filtered.map(c => {
          const interests=preferenceLabels(c.segments,lang).join(', ');
          const isBday = c.birth_date && c.birth_date.slice(5, 10) === todayMD;
          const finalMsg = isBday && segFilter === 'BDAY' ? `🎂 ${c.full_name}! ${waText}` : waText;
          return (
            <div key={c.id} className="row-between" style={{ borderTop: '1px solid #eee', paddingTop: 8, gap: 8, flexWrap:'wrap' }}>
              <span style={{ fontSize: 13, overflowWrap:'anywhere' }}><strong>{c.full_name}</strong>{interests && ' ('+interests+')'}</span>
              <button type="button" onClick={() => campaign(c, finalMsg)} style={{ background: '#116443', color: '#fff', padding: '7px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', border: 'none', cursor: 'pointer' }}>{t.sendWaBtn}</button>
            </div>
          );
        })}
      </div>}


    </div>
  );
}



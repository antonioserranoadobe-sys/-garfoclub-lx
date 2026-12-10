'use client';

import React, { useState } from 'react';
import {
  QrCode,
  Gift,
  UtensilsCrossed,
  Sparkles,
  MessageCircle,
  Tag,
  ArrowLeft,
  ShoppingBag,
  CheckCircle2,
  X,
  Trophy,
  Clock,
} from 'lucide-react';
import LunchSection from './LunchBox';
import { supabase } from './db';
import { FULL_CAT_KEYS, getCatLabel, formatDishTitle } from './menuConfig';

const UI_TEXT = {
  en: {
    offers: 'Offers',
    myCard: 'My Card',
    bonus: 'Rewards',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    all: 'All',
    orderNow: 'Order Now',
    redeem: 'Redeem',
    notEnoughPts: 'Not enough points',
    redeemedOk: 'Reward redeemed! Show it at the cashier.',
    orderSent: 'Order sent to the kitchen/cashier!',
    noItems: 'No items available at the moment.',
    noOrders: 'No orders yet.',
    spinTitle: 'Try Your Luck!',
    spinDesc: 'Tap the button to win from 5 to 19 instant loyalty points.',
    spinBtn: 'Spin & Win Points',
    spinning: 'Spinning...',
    wonMsg: 'Congratulations! You won',
    alreadySpun: 'You already played this session! Come back later.',
    close: 'Close',
    vipMember: 'VIP MEMBER',
    yourOrders: 'My Orders',
  },
  pt: {
    offers: 'Ofertas',
    myCard: 'Cartão',
    bonus: 'Prémios',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    all: 'Todos',
    orderNow: 'Pedir Agora',
    redeem: 'Resgatar',
    notEnoughPts: 'Pontos insuficientes',
    redeemedOk: 'Prémio resgatado! Mostre no caixa.',
    orderSent: 'Pedido enviado para o restaurante!',
    noItems: 'Nenhum item disponível no momento.',
    noOrders: 'Ainda não há pedidos.',
    spinTitle: 'Tente a sua Sorte!',
    spinDesc: 'Toque no botão para ganhar de 5 a 19 pontos instantâneos.',
    spinBtn: 'Girar e Ganhar Pontos',
    spinning: 'A girar...',
    wonMsg: 'Parabéns! Ganhou',
    alreadySpun: 'Já jogou nesta sessão! Volte mais tarde.',
    close: 'Fechar',
    vipMember: 'MEMBRO VIP',
    yourOrders: 'Os Meus Pedidos',
  },
  it: {
    offers: 'Offerte',
    myCard: 'Tessera',
    bonus: 'Premi',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    all: 'Tutti',
    orderNow: 'Ordina Ora',
    redeem: 'Riscatta',
    notEnoughPts: 'Punti insufficienti',
    redeemedOk: 'Premio riscattato! Mostralo in cassa.',
    orderSent: 'Ordine inviato in cassa!',
    noItems: 'Nessun articolo disponibile al momento.',
    noOrders: 'Nessun ordine effettuato.',
    spinTitle: 'Tenta la Fortuna!',
    spinDesc: 'Premi il pulsante per vincere da 5 a 19 punti immediati.',
    spinBtn: 'Gioca e Vinci Punti',
    spinning: 'Estrazione...',
    wonMsg: 'Complimenti! Hai vinto',
    alreadySpun: 'Hai già giocato in questa sessione! Riprova più tardi.',
    close: 'Chiudi',
    vipMember: 'CLIENTE VIP',
    yourOrders: 'I Miei Ordini',
  },
  es: {
    offers: 'Ofertas',
    myCard: 'Tarjeta',
    bonus: 'Premios',
    menu: 'Menú',
    instaWin: 'InstaWin',
    chat: 'Chat',
    all: 'Todos',
    orderNow: 'Pedir Ahora',
    redeem: 'Canjear',
    notEnoughPts: 'Puntos insuficientes',
    redeemedOk: '¡Premio canjeado! Muéstralo en caja.',
    orderSent: '¡Pedido enviado a caja!',
    noItems: 'No hay artículos disponibles en este momento.',
    noOrders: 'Aún no tienes pedidos.',
    spinTitle: '¡Prueba tu Suerte!',
    spinDesc: 'Pulsa el botón para ganar de 5 a 19 puntos al instante.',
    spinBtn: 'Jugar y Ganar Puntos',
    spinning: 'Girando...',
    wonMsg: '¡Felicidades! Has ganado',
    alreadySpun: '¡Ya jugaste en esta sesión! Vuelve más tarde.',
    close: 'Cerrar',
    vipMember: 'MIEMBRO VIP',
    yourOrders: 'Mis Pedidos',
  },
  fr: {
    offers: 'Offres',
    myCard: 'Carte',
    bonus: 'Cadeaux',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Chat',
    all: 'Tous',
    orderNow: 'Commander',
    redeem: 'Échanger',
    notEnoughPts: 'Points insuffisants',
    redeemedOk: 'Récompense échangée ! Présentez-la en caisse.',
    orderSent: 'Commande envoyée en caisse !',
    noItems: 'Aucun article disponible pour le moment.',
    noOrders: 'Aucune commande pour le moment.',
    spinTitle: 'Tentez votre Chance !',
    spinDesc: 'Appuyez pour gagner de 5 à 19 points instantanés.',
    spinBtn: 'Jouer et Gagner des Points',
    spinning: 'Tirage...',
    wonMsg: 'Félicitations ! Vous avez gagné',
    alreadySpun: 'Vous avez déjà joué ! Revenez plus tard.',
    close: 'Fermer',
    vipMember: 'MEMBRE VIP',
    yourOrders: 'Mes Commandes',
  },
  de: {
    offers: 'Angebote',
    myCard: 'Karte',
    bonus: 'Prämien',
    menu: 'Menü',
    instaWin: 'InstaWin',
    chat: 'Chat',
    all: 'Alle',
    orderNow: 'Jetzt Bestellen',
    redeem: 'Einlösen',
    notEnoughPts: 'Nicht genügend Punkte',
    redeemedOk: 'Prämie eingelöst! Bitte an der Kasse vorzeigen.',
    orderSent: 'Bestellung an die Kasse gesendet!',
    noItems: 'Derzeit keine Artikel verfügbar.',
    noOrders: 'Noch keine Bestellungen.',
    spinTitle: 'Versuche dein Glück!',
    spinDesc: 'Tippe auf den Button und gewinne 5 bis 19 Sofort-Punkte.',
    spinBtn: 'Drehen & Punkte gewinnen',
    spinning: 'Dreht...',
    wonMsg: 'Glückwunsch! Du hast gewonnen:',
    alreadySpun: 'Du hast bereits gespielt! Komm später wieder.',
    close: 'Schließen',
    vipMember: 'VIP-MITGLIED',
    yourOrders: 'Meine Bestellungen',
  },
  pl: {
    offers: 'Oferty',
    myCard: 'Karta',
    bonus: 'Nagrody',
    menu: 'Menu',
    instaWin: 'InstaWin',
    chat: 'Czat',
    all: 'Wszystkie',
    orderNow: 'Zamów Teraz',
    redeem: 'Odbierz',
    notEnoughPts: 'Za mało punktów',
    redeemedOk: 'Nagroda odebrana! Pokaż ją przy kasie.',
    orderSent: 'Zamówienie wysłane do kasy!',
    noItems: 'Brak dostępnych pozycji.',
    noOrders: 'Brak zamówień.',
    spinTitle: 'Spróbuj Szczęścia!',
    spinDesc: 'Kliknij, aby wygrać od 5 do 19 natychmiastowych punktów.',
    spinBtn: 'Zakręć i Wygraj Punkty',
    spinning: 'Losowanie...',
    wonMsg: 'Gratulacje! Wygrałeś',
    alreadySpun: 'Już grałeś w tej sesji! Wróć później.',
    close: 'Zamknij',
    vipMember: 'KLIENT VIP',
    yourOrders: 'Moje Zamówienia',
  },
};
export function ClientHome({
  client,
  restName,
  restId,
  items = [],
  setTab,
  loadAll,
  t = {},
  lang = 'en',
}) {
  const ui = UI_TEXT[lang] || UI_TEXT.en;
  const lunchItem = items.find((i) => i.category === 'lunch_today');

  const handleOrderLunch = async () => {
    if (!lunchItem || !client) return;
    const dishTitle = formatDishTitle(lunchItem.title, 'lunch_today', lang);
    const { error } = await supabase.from('orders').insert([
      {
        restaurant_id: restId || client.restaurant_id,
        client_qr: client.qr_code,
        client_name: client.name,
        item_title: dishTitle,
        price: lunchItem.price || 0,
        status: t.pending || 'Pending',
      },
    ]);
    if (!error) {
      if (loadAll) await loadAll();
      setTab('orders');
    }
  };

  const gridButtons = [
    { id: 'offers', label: t.offers || ui.offers, icon: Tag, color: 'from-rose-500 to-orange-500' },
    { id: 'card', label: t.myCard || ui.myCard, icon: QrCode, color: 'from-amber-500 to-yellow-600' },
    { id: 'bonus', label: t.bonus || ui.bonus, icon: Gift, color: 'from-emerald-500 to-teal-600' },
    { id: 'menu', label: t.menu || ui.menu, icon: UtensilsCrossed, color: 'from-blue-500 to-indigo-600' },
    { id: 'instawin', label: t.instaWin || ui.instaWin, icon: Sparkles, color: 'from-purple-500 to-fuchsia-600' },
    { id: 'chat', label: t.chat || ui.chat, icon: MessageCircle, color: 'from-cyan-500 to-sky-600' },
  ];

  return (
    <div className="space-y-5 pb-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-900 via-neutral-900 to-amber-950 border border-amber-500/30 p-5 text-white shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-block rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-amber-300 border border-amber-400/30">
              {ui.vipMember}
            </span>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
              {restName || 'Restaurant VIP'}
            </h2>
            <p className="text-sm text-zinc-300 mt-0.5">{client?.name}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-extrabold text-amber-400">
              {client?.points ?? 0}
            </div>
            <div className="text-xs uppercase tracking-wider text-amber-200/80">
              {t.pts || 'PTS'}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
          <span className="font-mono text-xs text-zinc-400">
            ID: {client?.qr_code}
          </span>
          <button
            onClick={() => setTab('card')}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 shadow hover:bg-amber-400 transition"
          >
            <QrCode className="h-4 w-4" />
            {t.showQr || 'Show QR'}
          </button>
        </div>
      </div>

      {lunchItem && (
        <LunchSection
          lunch={lunchItem}
          onOrder={handleOrderLunch}
          t={t}
          lang={lang}
        />
      )}

      <div className="grid grid-cols-3 gap-3">
        {gridButtons.map((btn) => {
          const IconComponent = btn.icon;
          return (
            <button
              key={btn.id}
              onClick={() => setTab(btn.id)}
              className="flex flex-col items-center justify-center rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 text-center shadow-md hover:border-amber-500/40 active:scale-95 transition"
            >
              <div className={`mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br \${btn.color} text-white shadow`}>
                <IconComponent className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-zinc-200">{btn.label}</span>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setTab('orders')}
        className="w-full flex items-center justify-between rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-200 hover:border-zinc-700 transition"
      >
        <span className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-amber-400" />
          {t.myOrders || ui.yourOrders}
        </span>
        <span className="text-xs text-amber-400">→</span>
      </button>
    </div>
  );
}
export function SubTabs({
  tab,
  setTab,
  client,
  items = [],
  orders = [],
  loadAll,
  t = {},
  lang = 'en',
}) {
  const ui = UI_TEXT[lang] || UI_TEXT.en;
  const [selectedCat, setSelectedCat] = useState('all');
  const [selectedDish, setSelectedDish] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [wonPoints, setWonPoints] = useState(null);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleOrderItem = async (item) => {
    if (!client || busy) return;
    setBusy(true);
    const title = formatDishTitle(item.title, item.category, lang);
    const { error } = await supabase.from('orders').insert([
      {
        restaurant_id: client.restaurant_id,
        client_qr: client.qr_code,
        client_name: client.name,
        item_title: title,
        price: item.price || 0,
        status: t.pending || 'Pending',
      },
    ]);
    setBusy(false);
    if (!error) {
      setSelectedDish(null);
      showToast(ui.orderSent);
      if (loadAll) await loadAll();
    }
  };

  const handleRedeemBonus = async (bonusItem) => {
    if (!client || busy) return;
    const reqPts = Number(bonusItem.points_required || 0);
    const currentPts = Number(client.points || 0);
    if (currentPts < reqPts) {
      showToast(ui.notEnoughPts);
      return;
    }

    setBusy(true);
    const newPts = currentPts - reqPts;

    const { error: updErr } = await supabase
      .from('clients')
      .update({ points: newPts })
      .eq('id', client.id);

    if (!updErr) {
      await supabase.from('orders').insert([
        {
          restaurant_id: client.restaurant_id,
          client_qr: client.qr_code,
          client_name: client.name,
          item_title: 'BONUS: ' + bonusItem.title,
          price: 0,
          status: t.activeCash || 'Active at Cashier',
        },
      ]);
      showToast(ui.redeemedOk);
      if (loadAll) await loadAll();
    }
    setBusy(false);
  };

  const handleInstaWin = async () => {
    if (!client || spinning || wonPoints !== null) return;
    setSpinning(true);
    const prize = Math.floor(Math.random() * 15) + 5;

    setTimeout(async () => {
      const updatedPoints = Number(client.points || 0) + prize;
      const { error } = await supabase
        .from('clients')
        .update({ points: updatedPoints })
        .eq('id', client.id);

      setSpinning(false);
      if (!error) {
        setWonPoints(prize);
        if (loadAll) await loadAll();
      }
    }, 1200);
  };

  const getHeaderTitle = () => {
    if (tab === 'offers') return t.offers || ui.offers;
    if (tab === 'bonus') return t.bonus || ui.bonus;
    if (tab === 'menu') return t.menu || ui.menu;
    if (tab === 'orders') return t.myOrders || ui.yourOrders;
    if (tab === 'instawin') return t.instaWin || ui.instaWin;
    return '';
  };

  const offerItems = items.filter((i) => i.category === 'offer');
  const bonusItems = items.filter((i) => i.category === 'bonus');
  const menuItems = items.filter(
    (i) => i.category !== 'offer' && i.category !== 'bonus' && i.category !== 'lunch_today'
  );

  const availableCats = FULL_CAT_KEYS.filter((k) =>
    menuItems.some((item) => item.category === k)
  );

  const filteredMenu =
    selectedCat === 'all' ? menuItems : menuItems.filter((i) => i.category === selectedCat);

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <button
          onClick={() => setTab('home')}
          className="flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition"
        >
          <ArrowLeft className="h-4 w-4 text-amber-400" />
          <span>{t.back || 'Back'}</span>
        </button>
        <h2 className="text-lg font-bold text-white">{getHeaderTitle()}</h2>
        <div className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-400">
          {client?.points ?? 0} {t.pts || 'PTS'}
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {tab === 'offers' && (
        <div className="space-y-3">
          {offerItems.length === 0 ? (
            <p className="text-center text-sm text-zinc-400 py-8">{ui.noItems}</p>
          ) : (
            offerItems.map((item) => (
              <div key={item.id} className="rounded-2xl bg-zinc-900 border border-rose-500/30 p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-rose-400">{getCatLabel('offer', lang)}</span>
                    <h3 className="text-base font-bold text-white">{formatDishTitle(item.title, item.category, lang)}</h3>
                  </div>
                  {Number(item.price) > 0 && (
                    <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-sm font-bold text-rose-300">
                      €{Number(item.price).toFixed(2)}
                    </span>
                  )}
                </div>
                {item.description && <p className="text-xs text-zinc-300 leading-relaxed">{item.description}</p>}
                <button
                  disabled={busy}
                  onClick={() => handleOrderItem(item)}
                  className="mt-2 w-full rounded-xl bg-rose-600 py-2 text-xs font-bold text-white hover:bg-rose-500 transition"
                >
                  {ui.orderNow}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'bonus' && (
        <div className="space-y-3">
          {bonusItems.length === 0 ? (
            <p className="text-center text-sm text-zinc-400 py-8">{ui.noItems}</p>
          ) : (
            bonusItems.map((b) => {
              const req = Number(b.points_required || 0);
              const canRedeem = Number(client?.points || 0) >= req;
              return (
                <div key={b.id} className="rounded-2xl bg-zinc-900 border border-emerald-500/30 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-emerald-400">{getCatLabel('bonus', lang)}</span>
                      <h3 className="text-base font-bold text-white">{b.title}</h3>
                    </div>
                    <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                      {req} {t.pts || 'PTS'}
                    </span>
                  </div>
                  {b.description && <p className="text-xs text-zinc-300">{b.description}</p>}
                  <button
                    disabled={!canRedeem || busy}
                    onClick={() => handleRedeemBonus(b)}
                    className={`mt-2 w-full rounded-xl py-2 text-xs font-bold transition ${
                      canRedeem ? 'bg-emerald-600 text-white hover:bg-emerald-500' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    {canRedeem ? ui.redeem : ui.notEnoughPts}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
      {tab === 'menu' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedCat('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedCat === 'all' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
              }`}
            >
              {ui.all}
            </button>
            {availableCats.map((catKey) => (
              <button
                key={catKey}
                onClick={() => setSelectedCat(catKey)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedCat === catKey ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                }`}
              >
                {getCatLabel(catKey, lang)}
              </button>
            ))}
          </div>

          {filteredMenu.length === 0 ? (
            <p className="text-center text-sm text-zinc-400 py-8">{ui.noItems}</p>
          ) : (
            <div className="space-y-2.5">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedDish(item)}
                  className="cursor-pointer rounded-2xl bg-zinc-900 border border-zinc-800 p-4 hover:border-amber-500/40 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium text-amber-400/90">{getCatLabel(item.category, lang)}</span>
                      <h3 className="text-sm font-bold text-white mt-0.5">{formatDishTitle(item.title, item.category, lang)}</h3>
                      {item.description && <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{item.description}</p>}
                    </div>
                    <span className="shrink-0 rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-bold text-amber-400">
                      €{Number(item.price || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedDish && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
              <div className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700 p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-semibold text-amber-400">{getCatLabel(selectedDish.category, lang)}</span>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      {formatDishTitle(selectedDish.title, selectedDish.category, lang)}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedDish(null)}
                    className="rounded-lg bg-zinc-800 p-1.5 text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {selectedDish.description && (
                  <p className="text-sm text-zinc-300 leading-relaxed">{selectedDish.description}</p>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                  <span className="text-lg font-extrabold text-amber-400">
                    €{Number(selectedDish.price || 0).toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedDish(null)}
                      className="rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300"
                    >
                      {ui.close}
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => handleOrderItem(selectedDish)}
                      className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition"
                    >
                      {ui.orderNow}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-2.5">
          {orders.length === 0 ? (
            <p className="text-center text-sm text-zinc-400 py-8">{ui.noOrders}</p>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="flex items-center justify-between rounded-2xl bg-zinc-900 border border-zinc-800 p-4">
                <div>
                  <h4 className="text-sm font-bold text-white">{ord.item_title}</h4>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-1">
                    <Clock className="h-3 w-3" />
                    <span>{ord.created_at ? new Date(ord.created_at).toLocaleString() : ''}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    {ord.status}
                  </span>
                  {Number(ord.price) > 0 && (
                    <div className="text-xs font-bold text-zinc-300 mt-1">€{Number(ord.price).toFixed(2)}</div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'instawin' && (
        <div className="rounded-2xl bg-zinc-900 border border-purple-500/30 p-6 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-lg">
            <Trophy className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-extrabold text-white">{ui.spinTitle}</h3>
          <p className="text-xs text-zinc-300 max-w-xs mx-auto">{ui.spinDesc}</p>
          {wonPoints !== null ? (
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 p-4">
              <p className="text-base font-extrabold text-emerald-300">
                {ui.wonMsg} +{wonPoints} {t.pts || 'PTS'}!
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">{ui.alreadySpun}</p>
            </div>
          ) : (
            <button
              disabled={spinning}
              onClick={handleInstaWin}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95 transition"
            >
              {spinning ? ui.spinning : ui.spinBtn}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

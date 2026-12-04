'use client';
import React, { useState } from 'react';
import { Store, Smartphone, LogIn, QrCode, ArrowLeft } from 'lucide-react';
import { SetupRestaurant } from './SetupRest';
import { supabase } from './db';

export function PartnerPortal({ lang = 'pt', onLoginSuccess, onGoClient }) {
  const [tab, setTab] = useState('register');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const en = lang === 'en';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.from('restaurants').select('*').order('name', { ascending: true });
      setLoading(false);
      if (error) return alert('Erro DB: ' + error.message);
      const inputClean = contact.trim().toLowerCase();
      const inputDigits = contact.replace(/[^0-9]/g, '').slice(-8);
      const found = (data || []).find(r => {
        if ((r.staff_pin || '').trim() !== pin.trim()) return false;
        const dbContact = (r.owner_contact || '').toLowerCase();
        const dbName = (r.name || '').toLowerCase();
        const dbDigits = dbContact.replace(/[^0-9]/g, '').slice(-8);
        return (inputDigits.length >= 6 && dbDigits === inputDigits) || dbContact.includes(inputClean) || dbName.includes(inputClean);
      });
      if (!found) return alert(en ? 'Restaurant not found or wrong PIN.' : 'Restaurante não encontrado ou PIN incorreto.');
      localStorage.setItem('garfo_rest_id', found.id);
      localStorage.setItem('garfo_rest_name', found.name);
      onLoginSuccess(found.id, found.name);
    } catch (err) {
      setLoading(false);
      alert('Erro: ' + err.message);
    }
  };

  return (
    <div className="stack">
      <button type="button" onClick={onGoClient} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#355245', background: 'transparent', padding: 0 }}>
        <ArrowLeft size={16}/> {en ? 'Back to Client Card' : 'Voltar ao Cartão Cliente'}
      </button>
      <div className="card-box" style={{ background: '#1C2420', color: '#fff' }}>
        <strong style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Store size={20} color="#E3CBB3"/> {en ? 'GarfoClub LX — For Restaurants' : 'GarfoClub LX — Para Restaurantes'}
        </strong>
        <p style={{ fontSize: 12, color: '#D0D7D4', marginTop: 6 }}>
          {en ? 'Digital VIP Card, QR Code for tables, daily menus and automatic loyalty.' : 'Cartão VIP digital, QR Code para mesas, menus diários e fidelização automática.'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: '#E3CBB3' }}>
          <Smartphone size={14}/> {en ? 'Save to Home Screen to manage with 1 tap.' : 'Guarda no ecrã inicial para gerir tudo com 1 toque.'}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setTab('register')} style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: tab === 'register' ? '#355245' : '#E6ECE8', color: tab === 'register' ? '#fff' : '#1C2420' }}>{en ? 'New Restaurant' : 'Novo Restaurante'}</button>
        <button type="button" onClick={() => setTab('login')} style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: tab === 'login' ? '#355245' : '#E6ECE8', color: tab === 'login' ? '#fff' : '#1C2420' }}>{en ? 'I have an account' : 'Já tenho conta'}</button>
      </div>
      {tab === 'register' ? (
        <SetupRestaurant lang={lang} onComplete={onLoginSuccess} />
      ) : (
        <form onSubmit={handleLogin} className="card-box stack">
          <h2 style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}><LogIn size={18} color="#C06C52"/> {en ? 'Restaurant Login' : 'Entrar no Painel'}</h2>
          <input type="text" placeholder={en ? 'WhatsApp or Restaurant Name' : 'WhatsApp ou Nome do Restaurante'} value={contact} onChange={e => setContact(e.target.value)} required />
          <input type="password" placeholder="PIN / Password" value={pin} onChange={e => setPin(e.target.value)} required />
          <button type="submit" disabled={loading} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>{loading ? 'A entrar...' : (en ? 'Enter Dashboard' : 'Entrar no Painel')}</button>
        </form>
      )}
    </div>
  );
}

export function ClientNoQrGate({ lang = 'pt', onLoginClient, onGoPartner }) {
  const [phone, setPhone] = useState('');
  const en = lang === 'en';
  const handleCheck = async (e) => {
    e.preventDefault();
    const digits = phone.replace(/[^0-9]/g, '').slice(-8);
    if (digits.length < 6) return;
    const { data, error } = await supabase.from('clients').select('*').order('full_name', { ascending: true });
    const found = (data || []).find(c => (c.phone || '').replace(/[^0-9]/g, '').slice(-8) === digits);
    if (error || !found) return alert(en ? 'No VIP Card found. Scan a restaurant QR Code!' : 'Nenhum cartão encontrado. Lê o QR Code num restaurante parceiro!');
    onLoginClient(found);
  };
  return (
    <div className="stack">
      <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
        <div style={{ padding: 14, background: '#F6F7F4', borderRadius: 16 }}><QrCode size={42} color="#355245"/></div>
        <h2 style={{ fontSize: 18 }}>{en ? 'Exclusive VIP Card' : 'Cartão VIP Exclusivo'}</h2>
        <p style={{ fontSize: 13, color: '#4A5550' }}>{en ? 'To activate your free VIP Card, scan the QR Code inside a partner restaurant.' : 'Para ativar o teu Cartão VIP gratuito, lê com a câmara o QR Code num restaurante parceiro.'}</p>
      </div>
      <form onSubmit={handleCheck} className="card-box stack">
        <strong style={{ fontSize: 14 }}>{en ? 'Already have a VIP Card? Enter your number:' : 'Já tens Cartão VIP? Entra com o teu número:'}</strong>
        <input type="tel" placeholder="WhatsApp (ex. +351 912345678)" value={phone} onChange={e => setPhone(e.target.value)} required />
        <button type="submit" className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}>{en ? 'Access My Card' : 'Aceder ao Meu Cartão'}</button>
      </form>
      <button type="button" onClick={onGoPartner} style={{ fontSize: 12, color: '#4A5550', textDecoration: 'underline', background: 'transparent', textAlign: 'center' }}>{en ? 'Restaurant owner? Access here' : 'És proprietário de um restaurante? Acede aqui'}</button>
    </div>
  );
}

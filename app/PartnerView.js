'use client';
import React, { useState } from 'react';
import { Store, Smartphone, LogIn, QrCode } from 'lucide-react';
import { SetupRestaurant } from './SetupRest';
import { supabase } from './db';

export function PartnerPortal({ onLoginSuccess, onGoClient }) {
  const [tab, setTab] = useState('register');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .ilike('owner_contact', `%${contact.trim()}%`)
      .eq('staff_pin', pin.trim())
      .limit(1)
      .single();
    if (error || !data) return alert('Restaurante não encontrado ou PIN incorreto.');
    localStorage.setItem('garfo_rest_id', data.id);
    localStorage.setItem('garfo_rest_name', data.name);
    onLoginSuccess(data.id, data.name);
  };

  return (
    <div className="stack">
      <div className="card-box" style={{ background: '#1C2420', color: '#fff' }}>
        <strong style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Store size={20} color="#E3CBB3"/> GarfoClub LX — Para Restaurantes
        </strong>
        <p style={{ fontSize: 12, color: '#D0D7D4', marginTop: 6 }}>
          Cartão VIP digital, QR Code para mesas, menus diários e fidelização automática.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: '#E3CBB3' }}>
          <Smartphone size={14}/> Guarda no ecrã inicial para gerir tudo com 1 toque.
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setTab('register')} style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: tab === 'register' ? '#355245' : '#E6ECE8', color: tab === 'register' ? '#fff' : '#1C2420' }}>Novo Restaurante</button>
        <button type="button" onClick={() => setTab('login')} style={{ flex: 1, padding: 10, borderRadius: 10, fontWeight: 700, background: tab === 'login' ? '#355245' : '#E6ECE8', color: tab === 'login' ? '#fff' : '#1C2420' }}>Já tenho conta</button>
      </div>

      {tab === 'register' ? (
        <SetupRestaurant onComplete={onLoginSuccess} />
      ) : (
        <form onSubmit={handleLogin} className="card-box stack">
          <h2 style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}><LogIn size={18} color="#C06C52"/> Entrar no Painel</h2>
          <input type="text" placeholder="WhatsApp ou Email do registo" value={contact} onChange={e => setContact(e.target.value)} required />
          <input type="password" placeholder="PIN / Password" value={pin} onChange={e => setPin(e.target.value)} required />
          <button type="submit" className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>Entrar no Painel</button>
        </form>
      )}
    </div>
  );
}

export function ClientNoQrGate({ onLoginClient, onGoPartner }) {
  const [phone, setPhone] = useState('+351 ');
  const handleCheck = async (e) => {
    e.preventDefault();
    if (phone.trim().length < 6) return;
    const { data, error } = await supabase.from('clients').select('*').ilike('phone', `%${phone.trim()}%`).order('created_at', { ascending: false }).limit(1).single();
    if (error || !data) return alert('Nenhum cartão encontrado. Lê o QR Code num restaurante parceiro!');
    onLoginClient(data);
  };
  return (
    <div className="stack">
      <div className="card-box stack" style={{ textAlign: 'center', alignItems: 'center' }}>
        <div style={{ padding: 14, background: '#F6F7F4', borderRadius: 16 }}><QrCode size={42} color="#355245"/></div>
        <h2 style={{ fontSize: 18 }}>Cartão VIP Exclusivo</h2>
        <p style={{ fontSize: 13, color: '#4A5550' }}>Para ativar o teu Cartão VIP gratuito, lê com a câmara o QR Code num restaurante parceiro.</p>
      </div>
      <form onSubmit={handleCheck} className="card-box stack">
        <strong style={{ fontSize: 14 }}>Já tens Cartão VIP? Entra com o teu número:</strong>
        <input type="tel" placeholder="WhatsApp (ex. +351 912345678)" value={phone} onChange={e => setPhone(e.target.value)} required />
        <button type="submit" className="btn-qr" style={{ width: '100%', padding: 12, justifyContent: 'center' }}>Aceder ao Meu Cartão</button>
      </form>
      <button type="button" onClick={onGoPartner} style={{ fontSize: 12, color: '#4A5550', textDecoration: 'underline', background: 'transparent', textAlign: 'center' }}>És proprietário de um restaurante? Acede aqui</button>
    </div>
  );
}

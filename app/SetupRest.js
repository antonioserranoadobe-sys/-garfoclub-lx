'use client';
import React, { useState } from 'react';
import { Store, CheckCircle2, Sparkles } from 'lucide-react';
import { supabase } from './db';

export function SetupRestaurant({ onComplete }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (pin.trim().length < 4) return alert('Escolhe um PIN com pelo menos 4 caracteres!');
    setLoading(true);
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const { error } = await supabase.from('restaurants').insert([{
      id,
      name: name.trim(),
      owner_contact: contact.trim(),
      staff_pin: pin.trim()
    }]);
    setLoading(false);
    if (error) return alert('Erro: ' + error.message);
    localStorage.setItem('garfo_rest_id', id);
    localStorage.setItem('garfo_rest_name', name.trim());
    onComplete(id, name.trim());
  };

  return (
    <form onSubmit={handleCreate} className="card-box stack">
      <div style={{ background: '#EFE6DD', padding: '10px 12px', borderRadius: 10, fontSize: 12, color: '#1C2420', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Sparkles size={18} color="#C06C52" />
        <span><strong>14 dias grátis:</strong> Cria o teu QR Code, menu e cartão VIP agora. Formação de 15 min incluída!</span>
      </div>
      <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Store size={20} color="#C06C52"/> Criar Conta do Restaurante
      </h2>
      <input type="text" placeholder="Nome do Restaurante (ex. Tasca da Alfama)" value={name} onChange={e => setName(e.target.value)} required />
      <input type="tel" placeholder="WhatsApp do Proprietário (ex. +351 912345678)" value={contact} onChange={e => setContact(e.target.value)} required />
      <input type="text" placeholder="Cria o teu PIN de Acesso (mín. 4 dígitos)" value={pin} onChange={e => setPin(e.target.value)} required />
      <button type="submit" disabled={loading} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>
        <CheckCircle2 size={16}/> {loading ? 'A ativar...' : 'Começar Teste Grátis & Criar QR'}
      </button>
    </form>
  );
}

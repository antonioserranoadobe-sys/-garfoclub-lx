'use client';
import React, { useState } from 'react';
import { Store, CheckCircle2 } from 'lucide-react';
import { supabase } from './db';

export function SetupRestaurant({ onComplete }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (pin.trim().length < 4) return alert('Escolhe um PIN/Password com pelo menos 4 caracteres!');
    setLoading(true);
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const { error } = await supabase.from('restaurants').insert([{ id, name: name.trim(), owner_contact: contact.trim(), staff_pin: pin.trim() }]);
    setLoading(false);
    if (error) return alert('Erro: ' + error.message);
    localStorage.setItem('garfo_rest_id', id);
    localStorage.setItem('garfo_rest_name', name.trim());
    onComplete(id, name.trim());
  };

  return (
    <form onSubmit={handleCreate} className="card-box stack">
      <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}><Store size={20} color="#C06C52"/> Ativar Novo Restaurante</h2>
      <p style={{ fontSize: 13, color: '#4A5550' }}>Cria a conta do restaurante e define a tua password pessoal de acesso à caixa.</p>
      <input type="text" placeholder="Nome do Restaurante (ex. Tasca da Alfama)" value={name} onChange={e => setName(e.target.value)} required />
      <input type="text" placeholder="WhatsApp ou Email do Proprietário" value={contact} onChange={e => setContact(e.target.value)} required />
      <input type="text" placeholder="Cria o teu PIN / Password (mín. 4 dígitos)" value={pin} onChange={e => setPin(e.target.value)} required />
      <button type="submit" disabled={loading} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>
        <CheckCircle2 size={16}/> {loading ? 'A criar...' : 'Criar Conta & Entrar no Painel'}
      </button>
    </form>
  );
}

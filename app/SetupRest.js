'use client';
import React, { useState } from 'react';
import { Store, CheckCircle2, Sparkles, ExternalLink } from 'lucide-react';
import { supabase } from './db';

const PARTNER_PREFIXES = [
  { code: '351', label: '🇵🇹 +351' },
  { code: '39', label: '🇮🇹 +39' },
  { code: '34', label: '🇪🇸 +34' },
  { code: '33', label: '🇫🇷 +33' },
  { code: '49', label: '🇩🇪 +49' },
  { code: '48', label: '🇵🇱 +48' },
  { code: '44', label: '🇬🇧 +44' },
];

export function SetupRestaurant({ onComplete }) {
  const [name, setName] = useState('');
  const [prefix, setPrefix] = useState('351');
  const [contact, setContact] = useState('');
  const [pin, setPin] = useState('');
  const [plan, setPlan] = useState('pro');
  const [createdId, setCreatedId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (pin.trim().length < 4) return alert('Escolhe um PIN com pelo menos 4 caracteres!');
    setLoading(true);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const id = plan === 'whitelabel' ? `wl-${slug}` : slug;
    const cleanPhone = '+' + prefix + contact.replace(/[^0-9]/g, '').replace(/^0+/, '');
    const { error } = await supabase.from('restaurants').insert([{
      id, name: name.trim(), owner_contact: cleanPhone, staff_pin: pin.trim()
    }]);
    setLoading(false);
    if (error) return alert('Erro: ' + error.message);
    localStorage.setItem('garfo_rest_id', id);
    localStorage.setItem('garfo_rest_name', name.trim());
    setCreatedId(id);
  };

  if (createdId) {
    const wlUrl = `/r/${createdId}?name=${encodeURIComponent(name.trim())}`;
    return (
      <div className="card-box stack" style={{ textAlign: 'center' }}>
        <CheckCircle2 size={36} color="#355245" style={{ margin: '0 auto' }} />
        <h2 style={{ fontSize: 18 }}>Conta Criada com Sucesso!</h2>
        <p style={{ fontSize: 13, color: '#555' }}>
          {plan === 'whitelabel' ? 'A tua App White Label está pronta. Abre o teu link exclusivo e instala o ícone personalizado:' : 'O teu painel TheYep PRO está pronto:'}
        </p>
        {plan === 'whitelabel' && (
          <a href={wlUrl} className="btn-qr" style={{ justifyContent: 'center', padding: 14, textDecoration: 'none' }}>
            <ExternalLink size={16} /> Abrir App White Label ({name.trim()})
          </a>
        )}
        <button onClick={() => onComplete(createdId, name.trim())} style={{ padding: 12, borderRadius: 10, border: '1px solid #ccc', background: '#fff' }}>
          Ir para o Painel de Gestão
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleCreate} className="card-box stack">
      <div style={{ background: '#EFE6DD', padding: '10px 12px', borderRadius: 10, fontSize: 12, color: '#1C2420', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Sparkles size={18} color="#C06C52" />
        <span><strong>14 dias grátis:</strong> Cria o teu QR Code, menu e cartão VIP agora!</span>
      </div>
      <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Store size={20} color="#C06C52"/> Criar Conta do Restaurante
      </h2>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setPlan('pro')} style={{ flex: 1, padding: 10, borderRadius: 10, border: plan === 'pro' ? '2px solid #355245' : '1px solid #ddd', background: plan === 'pro' ? '#EBF2EE' : '#fff', fontSize: 12, fontWeight: 700 }}>
          TheYep PRO (Basic)
        </button>
        <button type="button" onClick={() => setPlan('whitelabel')} style={{ flex: 1, padding: 10, borderRadius: 10, border: plan === 'whitelabel' ? '2px solid #C06C52' : '1px solid #ddd', background: plan === 'whitelabel' ? '#EFE6DD' : '#fff', fontSize: 12, fontWeight: 700 }}>
          White Label (Logo Próprio)
        </button>
      </div>
      <input type="text" placeholder="Nome do Restaurante (ex. Tasca da Alfama)" value={name} onChange={e => setName(e.target.value)} required />
      <div style={{ display: 'flex', gap: 6 }}>
        <select value={prefix} onChange={e => setPrefix(e.target.value)} style={{ width: 105, marginTop: 0 }}>
          {PARTNER_PREFIXES.map(p => <option key={p.code} value={p.code}>{p.label}</option>)}
        </select>
        <input type="tel" placeholder="WhatsApp (ex. 912345678)" value={contact} onChange={e => setContact(e.target.value)} style={{ flex: 1, marginTop: 0 }} required />
      </div>
      <input type="text" placeholder="Cria o teu PIN de Acesso (mín. 4 dígitos)" value={pin} onChange={e => setPin(e.target.value)} required />
      <button type="submit" disabled={loading} className="btn-qr" style={{ width: '100%', padding: 14, justifyContent: 'center' }}>
        <CheckCircle2 size={16}/> {loading ? 'A ativar...' : 'Começar Teste Grátis'}
      </button>
    </form>
  );
}

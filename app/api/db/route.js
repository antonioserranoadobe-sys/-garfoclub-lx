import { NextResponse } from 'next/server';

const KEY = 'sb_publishable_ZRy8rpk7h8paIfr6EKnVaw_UqsWIBPN';
const H = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

const sbFetch = async (table, method = 'GET', query = '', body = null) => {
  const q = query ? (query.startsWith('?') ? query : '?' + query) : '';
  const url = `https://supabase.co{table}${q}`;
  const res = await fetch(url, { method, headers: H, body: body ? JSON.stringify(body) : null });
  const text = await res.text();
  if (!res.ok) return { data: null, error: { message: `HTTP ${res.status} (${table}): ${text.slice(0, 60)}` } };
  if (!text) return { data: [], error: null };
  try { return { data: JSON.parse(text), error: null }; } catch { return { data: [], error: null }; }
};

export async function POST(req) {
  try {
    const { action, contact, pin, phone, table, method, query, body, single } = await req.json();

    if (action === 'partner_login') {
      const { data, error } = await sbFetch('restaurants', 'GET', '?select=id,name,owner_contact,staff_pin');
      if (error) return NextResponse.json({ data: null, error });
      const clean = (contact || '').trim().toLowerCase();
      const digits = (contact || '').replace(/[^0-9]/g, '').slice(-8);
      const found = (data || []).find(r => (r.staff_pin || '').trim() === (pin || '').trim() && (
        (digits.length >= 6 && (r.owner_contact || '').replace(/[^0-9]/g, '').slice(-8) === digits) ||
        (r.owner_contact || '').toLowerCase().includes(clean) || (r.name || '').toLowerCase().includes(clean)
      ));
      return NextResponse.json({ data: found ? { id: found.id, name: found.name } : null, error: null });
    }

    if (action === 'client_login') {
      const digits = (phone || '').replace(/[^0-9]/g, '').slice(-8);
      if (digits.length < 6) return NextResponse.json({ data: null, error: null });
      const { data, error } = await sbFetch('clients', 'GET', '?select=*');
      if (error) return NextResponse.json({ data: null, error });
      const found = (data || []).find(c => (c.phone || '').replace(/[^0-9]/g, '').slice(-8) === digits);
      return NextResponse.json({ data: found || null, error: null });
    }

    if (table === 'clients' && method === 'GET' && !(query || '').includes('restaurant_id=eq.')) {
      return NextResponse.json({ data: [], error: { message: 'Acesso não autorizado' } });
    }

    const res = await sbFetch(table, method, query, body);
    if (table === 'restaurants' && Array.isArray(res.data)) {
      res.data = res.data.map(({ staff_pin, owner_contact, ...safe }) => safe);
    }
    return NextResponse.json({ data: single ? (Array.isArray(res.data) ? res.data[0] : res.data) : res.data, error: res.error });
  } catch (e) {
    return NextResponse.json({ data: null, error: { message: e.message } });
  }
}

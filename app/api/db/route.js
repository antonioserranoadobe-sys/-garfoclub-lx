import { NextResponse } from 'next/server';

const KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  'sb_publishable_ZRy8rpk7h8paIfr6EKnVaw_UqsWIBPN';

const H = {
  apikey: KEY,
  Authorization: 'Bearer ' + KEY,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

async function runSb(table, method, query, body) {
  const url =
    ['https:', '', 'bberhpcwqmaurifebswe.supabase.co', 'rest', 'v1', table].join('/') +
    (query || '');
  const res = await fetch(url, {
    method,
    headers: H,
    body: body ? JSON.stringify(body) : null,
  });
  const text = await res.text();
  let json = [];
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = [];
    }
  }
  if (!res.ok) {
    return {
      data: null,
      error: { message: json?.message || json?.hint || 'HTTP ' + res.status },
    };
  }
  return { data: json, error: null };
}

export async function POST(req) {
  try {
    const { action, contact, pin, phone, password, table, method, query, body, single } =
      await req.json();

    if (action === 'partner_login') {
      const { data, error } = await runSb('restaurants', 'GET', '?select=*', null);
      if (error) return NextResponse.json({ data: null, error });
      const clean = (contact || '').trim().toLowerCase();
      const digits = (contact || '').replace(/[^0-9]/g, '').slice(-8);
      const found = (data || []).find(
        (r) =>
          (r.staff_pin || '').trim() === (pin || '').trim() &&
          (r.id === (contact || '').trim() ||
            (digits.length >= 6 &&
              (r.owner_contact || '').replace(/[^0-9]/g, '').slice(-8) === digits) ||
            (r.owner_contact || '').toLowerCase().includes(clean) ||
            (r.name || '').toLowerCase().includes(clean))
      );
      return NextResponse.json({
        data: found ? { id: found.id, name: found.name } : null,
        error: null,
      });
    }

    if (action === 'client_login') {
      const digits = (phone || '').replace(/[^0-9]/g, '').slice(-8);
      if (digits.length < 6 || !(password || '').trim()) {
        return NextResponse.json({ data: null, error: null });
      }
      const { data, error } = await runSb('clients', 'GET', '?select=*', null);
      if (error) return NextResponse.json({ data: null, error });
      const found = (data || []).find(
        (c) =>
          (c.phone || '').replace(/[^0-9]/g, '').slice(-8) === digits &&
          (c.password || '').trim() === (password || '').trim()
      );
      if (!found) return NextResponse.json({ data: null, error: null });
      const { password: _pwd, ...safeClient } = found;
      return NextResponse.json({ data: safeClient, error: null });
    }

    if (
      table === 'clients' &&
      method === 'GET' &&
      !(query || '').includes('restaurant_id=eq.') &&
      !(query || '').includes('qr_code=eq.')
    ) {
      return NextResponse.json({ data: [], error: { message: 'Unauthorized access' } });
    }

    let res = await runSb(table, method, query, body);

    if (res.error && method === 'POST' && Array.isArray(body) && body.length > 0) {
      const row = body[0];
      if (table === 'orders') {
        res = await runSb(table, method, query, [{
          restaurant_id: row.restaurant_id,
          client_qr: row.client_qr,
          item_title: row.item_title,
          price: row.price ?? 0,
          status: row.status || 'Pending',
        }]);
      } else if (table === 'messages') {
        const attempts = [
          { restaurant_id: row.restaurant_id, client_qr: row.client_qr, sender: row.sender, text: row.message },
          { restaurant_id: row.restaurant_id, qr_code: row.client_qr, sender: row.sender, message: row.message },
          { restaurant_id: row.restaurant_id, qr_code: row.client_qr, sender: row.sender, text: row.message },
        ];
        for (const attempt of attempts) {
          const retry = await runSb(table, method, query, [attempt]);
          if (!retry.error) {
            res = retry;
            break;
          }
        }
      }
    }

    if (table === 'messages' && Array.isArray(res.data)) {
      res.data = res.data.map((m) => ({
        ...m,
        client_qr: m.client_qr || m.qr_code || '',
        message: m.message || m.text || m.content || '',
        sender: m.sender || m.role || 'client',
      }));
    }

    if (table === 'restaurants' && Array.isArray(res.data)) {
      res.data = res.data.map(({ staff_pin, owner_contact, ...safe }) => safe);
    }
    if (table === 'clients' && Array.isArray(res.data)) {
      res.data = res.data.map(({ password: _pwd, ...safe }) => safe);
    }

    let out = single ? (Array.isArray(res.data) ? res.data[0] : res.data) : res.data;
    if (!out && method === 'POST' && body) {
      const first = Array.isArray(body) ? body[0] : body;
      const { password: _pwd, staff_pin: _pin, ...safeFirst } = first;
      out = safeFirst;
    }

    return NextResponse.json({ data: out, error: res.error });
  } catch (e) {
    return NextResponse.json({
      data: null,
      error: { message: e.cause?.message || e.message },
    });
  }
}

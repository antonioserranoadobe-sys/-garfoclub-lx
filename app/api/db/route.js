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

const extractEmail = (r) =>
  (r?.owner_email || (r?.owner_contact || '').split('|')[1] || '').trim().toLowerCase();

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
      if (typeof contact !== 'string' || !contact.trim() || typeof pin !== 'string' || !pin.trim()) return NextResponse.json({data:null,error:{message:'Invalid credentials'}},{status:400});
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
            extractEmail(r) === clean ||
            (r.name || '').toLowerCase().includes(clean))
      );

      if (!found) {
        return NextResponse.json({ data: null, error: null });
      }

      const ownerDigits = (found.owner_contact || '').replace(/[^0-9]/g, '').slice(-8);
      const ownerEmail = extractEmail(found);

      const myRestaurants = (data || [])
        .filter((r) => {
          const rDigits = (r.owner_contact || '').replace(/[^0-9]/g, '').slice(-8);
          const rEmail = extractEmail(r);
          const samePhone = ownerDigits.length >= 6 && rDigits === ownerDigits;
          const sameEmail = ownerEmail.includes('@') && rEmail === ownerEmail;
          return r.id === found.id || samePhone || sameEmail;
        })
        .map((r) => ({ id: r.id, name: r.name }));

      return NextResponse.json({
        data: { id: found.id, name: found.name, myRestaurants },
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

    if (!['clients','restaurants','items','orders','messages'].includes(table) || !['GET','POST','PATCH','DELETE'].includes(method)) return NextResponse.json({data:null,error:{message:'Invalid operation'}},{status:400});
    if (['PATCH','DELETE'].includes(method) && !/^\?[^&=]+[=]eq\.[^&]+/.test(query || '')) return NextResponse.json({data:null,error:{message:'Missing mutation filter'}},{status:400});
    let res = await runSb(table, method, query, body);

    if (res.error && method === 'POST' && Array.isArray(body) && body.length > 0) {
      const row = body[0];
      if (table === 'orders') {
        const minimalOrder = {
          restaurant_id: row.restaurant_id,
          client_qr: row.client_qr,
          item_title: row.item_title,
          price: row.price ?? 0,
          status: row.status || 'Pending',
        };
        res = await runSb(table, method, query, [minimalOrder]);
      } else if (table === 'messages') {
        const altMsg = {
          restaurant_id: row.restaurant_id,
          client_qr: row.client_qr,
          sender: row.sender,
          message: row.message,
        };
        res = await runSb(table, method, query, [altMsg]);
      }
    }

    if (table === 'restaurants' && Array.isArray(res.data)) {
      res.data = res.data.map(({ staff_pin, owner_contact, ...safe }) => ({
        ...safe,
        owner_email: extractEmail({ owner_email: safe.owner_email, owner_contact }),
      }));
    }
    if (table === 'clients' && Array.isArray(res.data)) {
      res.data = res.data.map(({ password: _pwd, ...safe }) => safe);
    }

    let out = single ? (Array.isArray(res.data) ? res.data[0] : res.data) : res.data;
    if (!res.error && !out && method === 'POST' && body) {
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

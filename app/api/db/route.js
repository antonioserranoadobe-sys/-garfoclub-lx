import { NextResponse } from 'next/server';

const KEY = 'sb_publishable_ZRy8rpk7h8paIfr6EKnVaw_UqsWIBPN';
const H = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

export async function POST(req) {
  try {
    const { table, method, query, body, single } = await req.json();
    const u = new URL('https://bberhpcwqmaurifebswe.supabase.co');
    u.pathname = ['rest', 'v1', table].join('/');
    u.search = query || '';
    const res = await fetch(u.toString(), { method, headers: H, body: body ? JSON.stringify(body) : null });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { return NextResponse.json({ data: null, error: { message: 'HTTP ' + res.status + ': ' + text.slice(0, 80) } }); }
    if (!res.ok) return NextResponse.json({ data: null, error: { message: json?.message || 'Errore DB' } });
    return NextResponse.json({ data: single ? (Array.isArray(json) ? json[0] : json) : json, error: null });
  } catch (e) {
    return NextResponse.json({ data: null, error: { message: (e.cause?.message || e.message) } });
  }
}

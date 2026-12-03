import { NextResponse } from 'next/server';

const KEY = 'eyJhbGciOiJIUzI1NiIsInJlZiI6ImJiZXJocGN3cW1hdXJpZmVic3dlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTA2NzUsImV4cCI6MjExMTgyNjY3NX0.8_RuHPphJRDSVDbf5gIFYEYqDG7VKO0XIQhWWWQVKkU';
const H = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

export async function POST(req) {
  try {
    const { table, method, query, body, single } = await req.json();
    const u = new URL('https://supabase.co');
    u.pathname = ['rest', 'v1', table].join('/');
    u.search = query || '';
    const res = await fetch(u.toString(), { method, headers: H, body: body ? JSON.stringify(body) : null });
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) return NextResponse.json({ data: null, error: { message: json?.message || text || 'Errore DB' } });
    return NextResponse.json({ data: single ? (Array.isArray(json) ? json[0] : json) : json, error: null });
  } catch (e) {
    return NextResponse.json({ data: null, error: { message: (e.cause?.message || e.message) } });
  }
}

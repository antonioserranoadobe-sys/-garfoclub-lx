const URL = 'https://supabase.co';
const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJiZXJocGN3cW1hdXJpZmVic3dlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTA2NzUsImV4cCI6MjExMTgyNjY3NX0.8_RuHPphJRDSVDbf5gIFYEYqDG7VKO0XIQhWWWQVKkU';
const H = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

const run = async (table, method, query = '', body = null, single = false) => {
  try {
    const res = await fetch(URL + table + query, { method, headers: H, body: body ? JSON.stringify(body) : null });
    const json = await res.json();
    if (!res.ok) return { data: null, error: { message: json.message || 'Errore API' } };
    return { data: single ? (Array.isArray(json) ? json[0] : json) : json, error: null };
  } catch (e) {
    return { data: null, error: { message: e.message || 'Errore rete' } };
  }
};

export const supabase = {
  from: (t) => ({
    select: () => ({
      order: (col, opt) => run(t, 'GET', `?select=*&order=${col}.${opt?.ascending ? 'asc' : 'desc'}`),
      eq: (col, val) => ({ single: () => run(t, 'GET', `?select=*&${col}=eq.${encodeURIComponent(val)}`, null, true) })
    }),
    insert: (rows) => {
      const p = run(t, 'POST', '', rows);
      p.select = () => ({ single: () => run(t, 'POST', '', rows, true) });
      return p;
    },
    update: (obj) => ({ eq: (col, val) => run(t, 'PATCH', `?${col}=eq.${encodeURIComponent(val)}`, obj) }),
    delete: () => ({ eq: (col, val) => run(t, 'DELETE', `?${col}=eq.${encodeURIComponent(val)}`) })
  })
};

const run = async (table, method, query = '', body = null, single = false) => {
  try {
    const res = await fetch('/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table, method, query, body, single })
    });
    return {...await res.json(),status:res.status};
  } catch (e) {
    return { data: null, error: { message: e.message || 'Errore rete' } };
  }
};

const mutation = (table, method, body, filters = []) => ({
  eq: (col, val) => mutation(table, method, body, [...filters, `${encodeURIComponent(col)}=eq.${encodeURIComponent(val)}`]),
  then: (resolve, reject) => run(table, method, '?' + filters.join('&'), body).then(resolve, reject)
});

export const supabase = {
  from: (t) => ({
    select: () => ({
      order: (col, opt) => run(t, 'GET', `?select=*&order=${col}.${opt?.ascending ? 'asc' : 'desc'}`),
      eq: (col, val) => ({
        single: () => run(t, 'GET', `?select=*&${col}=eq.${encodeURIComponent(val)}`, null, true),
        maybeSingle: () => run(t, 'GET', `?select=*&${col}=eq.${encodeURIComponent(val)}`, null, true),
        order: (c2, opt) => run(t, 'GET', `?select=*&${col}=eq.${encodeURIComponent(val)}&order=${c2}.${opt?.ascending ? 'asc' : 'desc'}`)
      })
    }),
    insert: (rows) => ({
      then: (cb) => run(t, 'POST', '', rows).then(cb),
      select: () => ({ single: () => run(t, 'POST', '', rows, true) })
    }),
    update: (obj) => mutation(t, 'PATCH', obj),
    delete: () => mutation(t, 'DELETE', null)
  })
};

export async function action(action,fields={}) {
  try {
    const res=await fetch('/api/db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})});
    return await res.json();
  } catch {
    return {data:null,error:true};
  }
}

// A previous table may only be restored for the restaurant that issued it.
export function entry(params, pathRestaurant, saved, session) {
  const explicit = pathRestaurant || params.get('r') || params.get('rest') || '';
  const rest = explicit || saved.rest || '';
  const table = params.get('table') || params.get('tavolo') || params.get('t') ||
    (!explicit && saved.tableRest === rest ? saved.table : '') || '';
  const qr = session?.role === 'client' && session.rest === rest ? session.qr : '';
  return {rest, table, qr, explicit};
}

// A QR only suggests a plan. The restaurant can still change it before signup.
export function partnerPlan(search) {
  const params=new URLSearchParams(search);
  return params.get('pro')==='1' && params.get('plan')==='whitelabel' ? 'whitelabel' : 'pro';
}

// Resolve the scanned URL before considering a saved merchant workspace.
export function destination(params,pathRestaurant=''){
  const rest=pathRestaurant || params.get('r') || params.get('rest');
  if(rest) return {screen:params.get('staff')==='1'?'staff':'guest',rest};
  if(params.get('pro')==='1') return {screen:'signup'};
  if(params.has('qr') || params.has('c')) return {screen:'guest'};
  return {screen:'resume'};
}

// A link may override the language for this visit without changing device preferences.
export function entryLanguage(params, saved, languages, supported) {
  for (const tag of [params.get('lang'), saved, ...(languages || [])]) {
    const code = tag?.toLowerCase().split('-')[0];
    if (code && Object.hasOwn(supported, code)) return code;
  }
  return 'pt';
}

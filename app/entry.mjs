// A table belongs to the current QR link, never to a previous visit.
export function tableLabel(raw){
  if(typeof raw!=='string' || raw.length>48 || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\[\]]/u.test(raw))return '';
  const label=raw.trim();
  return /[\p{L}\p{N}]/u.test(label) ? label : '';
}

export function entry(params, pathRestaurant, saved, session) {
  const explicit = pathRestaurant || params.get('r') || params.get('rest') || '';
  const rest = explicit || saved.rest || '';
  const labels=['table','tavolo','t'].flatMap(key=>params.getAll(key));
  const table=explicit && labels.length===1 ? tableLabel(labels[0]) : '';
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


// A legacy Home Screen shortcut may still open /r/<venue>. Recognize it
// only for a previously remembered iOS merchant installation and venue. Never override
// a table QR, VIP link, client identity, or explicit customer link in Safari.
export function merchantLaunch(route,params,saved,session,legacyIOS=false){
  const remembered=saved.merchant==='1'||saved.deviceRole==='restaurant';
  const signed=session?.role==='merchant'&&session.rest?session.rest:'';
  const customerLink=['table','tavolo','t','vip','qr','c'].some(key=>params.has(key));
  const legacy=legacyIOS && route.screen==='guest' && route.rest && !customerLink &&
    remembered && saved.rest===route.rest && (!session || signed===route.rest);
  if(route.screen==='staff')return {screen:signed===route.rest&&session.remember?'merchant':'login',rest:route.rest};
  if(route.screen==='resume' && params.get('business')==='1')
    return {screen:signed?'merchant':'login',rest:signed|| (remembered?saved.rest:'')||''};
  if(legacy)return {screen:signed===route.rest?'merchant':'login',rest:route.rest};
  if(route.screen!=='resume')return null;
  if(signed)return {screen:'merchant',rest:signed};
  if(remembered)return {screen:'login',rest:saved.rest||''};
  return null;
}

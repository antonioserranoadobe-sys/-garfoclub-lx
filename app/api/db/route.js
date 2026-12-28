import {tableLabel} from '../../entry.mjs';
import {firstCharge} from '../../checkoutTerms.mjs';
import {incident,operation} from '../operations.mjs';
import {businessProfile,langs,premium} from '../../pilot.mjs';
import {trialEnd,membership,canCampaign} from '../../plans.mjs';
import {drivingMeters} from './distance.mjs';
import {published,priceFor,normalize,visibleOrder,executive} from '../../catalogue.mjs';
import {alcoholAllowed,alcoholic,validGroup,validClock,validZone} from '../../takeaway.mjs';
import {rules,quote} from '../../delivery.mjs';
import {renderLogo} from '../manifest/brand.mjs';
import {testConfig,provider,paymentLink,billingSummary,checkoutOptions} from '../billing/service.mjs';
import {db} from './store.mjs';
import {booking,bookingActions} from './booking.mjs';
import {inbox} from './inbox.mjs';
import {settings as pushSettings,dispatch as pushDispatch,revoke as pushRevoke} from '../push/service.mjs';
import {enabled as pushConfig} from '../push/transport.mjs';
import {emailReset,vipEmailKey} from './email-reset.mjs';
import { NextResponse, after } from 'next/server';
import { randomUUID, randomBytes } from 'node:crypto';
import { check, field, filters, hash, mac, matches, publicRestaurant, scope, sign, verify } from './access.mjs';
import { welcome } from './welcome.mjs';
import { COURSE_TAG_MAP } from '../../courses.mjs';

const clientCols = 'id,restaurant_id,qr_code,full_name,phone,birth_date,segments,points,lunch_stamps,last_visit,created_at,wa_consent,wa_personalized';
const restaurantCols = 'id,name,created_at,plan,paid_until,color,logo,public_whatsapp';
const fail = status => NextResponse.json({data:null,error:{message:'Request rejected'}},{status,headers:{'Cache-Control':'private, no-store',...(status===429?{'Retry-After':'300'}:{})}});
const reply = data => NextResponse.json({data,error:null},{headers:{'Cache-Control':'private, no-store'}});
const eq = value => 'eq.'+field(value);
const phone = value => {
  const number=field(value,32).replace(/[ ()-]/g,'').replace(/^00/,'+');
  check(/^\+?[1-9]\d{6,14}$/.test(number));
  return number.startsWith('+')?number:'+'+number;
};
const rpc=(name,args)=>db('rpc/'+name,'POST',{},args);
const notify=venue=>{if(pushConfig())after(async()=>{try{await pushDispatch(venue)}catch{incident('database')}})};
function session(data,user,remember=false) {
  const res=reply(data);
  const ttl=!user?0:user.role==='cashier'?28800:remember?2592000:user.role==='merchant'?28800:604800;
  res.cookies.set('theyep',user?sign({version:0,remember,...user},ttl):'',{
    httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:ttl
  });
  return res;
}
const teamKey=(id,code)=>mac(JSON.stringify(['team-v1',id,code]));
async function teamAccess(input,user){
  if(user?.role!=='merchant'||user.access!=='owner'||user.rest!==input.rest)return fail(403);
  check(['rotate','revoke'].includes(input.operation));
  if(!await rpc('take_slot',{k:mac('team:'+user.rest),maximum:6}))return fail(429);
  const q={id:eq(user.rest),session_version:eq(String(user.version))};
  const [owner]=await db('restaurants','GET',{...q,select:'staff_pin,team_version'});
  if(!owner || !await matches(field(input.password,256),owner.staff_pin))return fail(401);
  const code=input.operation==='rotate'?'TY-'+randomBytes(12).toString('hex'):null;
  const rows=await db('restaurants','PATCH',{...q,team_version:eq(owner.team_version),select:'id'},
    {team_digest:code?teamKey(user.rest,code):null,team_version:randomUUID()});
  return rows.length===1?reply({enabled:Boolean(code),code}):fail(409);
}
async function login(input) {
  const merchant=input.action==='partner_login';
  const contact=merchant?field(input.contact):phone(input.phone);
  if(merchant && input.target) check(input.target===contact);
  const secret=field(merchant?input.pin:input.password,256);
  if(!await rpc('take_slot',{k:mac('login:'+contact.toLowerCase()),maximum:8})) return fail(429);
  const table=merchant?'restaurants':'clients';
  const column=merchant?'staff_pin':'password';
  const candidates=merchant
    ? input.target
      ? await db('restaurants','GET',{id:eq(input.target),select:'id,name,staff_pin'})
      : await rpc('partner_candidates',{contact})
    :
    await db(table,'GET',{phone:eq(contact),select:clientCols+',password,session_version',limit:5,
      ...(input.rest?{restaurant_id:eq(input.rest)}:{})});
  let limited=false;
  for(const candidate of candidates) {
    // All login aliases share a ceiling. Never skip to a different venue on a targeted request.
    const bucket=mac(JSON.stringify(['account-login',table,candidate.id]));
    if(!await rpc('take_slot',{k:bucket,maximum:12})){
      limited=true;
      continue;
    }
    const [row]=merchant ? await db(table,'GET',{id:eq(candidate.id),select:'id,name,staff_pin,session_version,team_digest,team_version'}) : [candidate];
    if(!row)continue;
    if(merchant && input.target && row.team_digest && await matches(teamKey(row.id,secret),row.team_digest)){
      return session({id:row.id,name:row.name},{role:'cashier',access:'team',rest:row.id,
        version:row.session_version,teamVersion:row.team_version});
    }
    if(!await matches(secret,row[column])) continue;
    if(!row[column].startsWith('scrypt$')) {
      const changed=await db(table,'PATCH',{id:eq(row.id),session_version:eq(String(row.session_version)),select:'id'},{[column]:await hash(secret)});
      if(!changed.length)continue;
    }
    delete row[column];
    const version=row.session_version;
    delete row.session_version;
    return session(merchant?{id:row.id,name:row.name}:row,merchant?{role:'merchant',access:'owner',version,rest:row.id}:{role:'client',version,id:row.id,qr:row.qr_code,rest:row.restaurant_id},input.remember===true);
  }
  return fail(limited?429:401);
}
async function register(table,row) {
  const merchant=table==='restaurants';
  const to=field(merchant?row.owner_email:row.email,254);
  check(/^[^\s@,;<>|]+@[^\s@,;<>|]+\.[^\s@,;<>|]+$/.test(to));
  const secret=field(merchant?row.staff_pin:row.password,256);
  check(secret.length>=(merchant?10:8));
  let data,user,notice;
  if(merchant) {
    const id=field(row.id);
    check(/^[a-z0-9-]+$/.test(id));
    check(row.plan===undefined || row.plan==='pro');
    const plan='pro';
    const profile=row.business_profile===undefined?null:businessProfile(row.business_profile);
    check(row.business_profile===undefined||profile);
    [data]=await db(table,'POST',{select:'id,name,created_at'},{
      id,name:field(row.name),owner_contact:phone(row.owner_contact)+' | '+to,staff_pin:await hash(secret),plan,...(profile?{business_profile:profile,trial_lang:langs.includes(row.lang)?row.lang:'en'}:{})
    });
    user={role:'merchant',access:'owner',rest:id};
    notice={type:'welcome_merchant',restaurantName:data.name,restaurantId:id,plan,trialEndsAt:new Date(trialEnd({...data,plan})).toISOString()};
  } else {
    const rest=field(row.restaurant_id);
    const [restaurant]=await db('restaurants','GET',{id:eq(rest),select:'name'});
    const existing=await db('clients','GET',{restaurant_id:eq(rest),phone:eq(phone(row.phone)),select:'id',limit:1});
    check(!existing.length);
    check(restaurant && Array.isArray(row.segments) && row.segments.length<=12);
    [data]=await db(table,'POST',{select:clientCols},{
      restaurant_id:rest,qr_code:'GC-'+randomUUID(),full_name:field(row.full_name),
      vip_email_key:vipEmailKey(to,phone(row.phone)),phone:phone(row.phone),birth_date:row.birth_date||null,segments:row.segments.map(x=>field(x,40)),
      password:await hash(secret),points:0,lunch_stamps:0
    });
    user={role:'client',id:data.id,rest,qr:data.qr_code};
    notice={type:'welcome_client',name:data.full_name,restaurantName:restaurant.name,restaurantId:rest};
  }
  if(merchant && testConfig()?.portal)data.billingTest=true;
  data.emailSent=await welcome({...notice,to,lang:row.lang}).catch(()=>false);
  if(!data.emailSent)incident('welcome_email');
  return session(merchant?[data]:data,user);
}

function receipt({request_key,request_digest,...visible}) {
  return visible;
}
async function previousOrder(data) {
  const [saved]=await db('orders','GET',{
    restaurant_id:eq(data.restaurant_id),request_key:eq(data.request_key)
  });
  if(!saved) return null;
  check(saved.request_digest===data.request_digest);
  return receipt(saved);
}
const switches='takeaway_open,delivery_open,takeaway_minutes,delivery_minutes';
const serviceCols=switches+',delivery_fee,delivery_minimum,delivery_free,delivery_zones,delivery_revision,alcohol_start,alcohol_end,alcohol_zone,route_origin,route_limit';
async function availability(rest){
  const [settings]=await db('restaurants','GET',{id:eq(rest),select:serviceCols+',plan,created_at,paid_until'});
  check(settings);
  const {plan,created_at,paid_until,...visible}=settings;
  return premium(settings)?visible:{...visible,takeaway_open:false,delivery_open:false};
}
function proof(user,s,address,postal,metres,expires){
  return mac(JSON.stringify(['route',user.id,user.rest,s.route_origin,s.route_limit,address,postal||'',metres,expires]));
}
async function order(row,user) {
  const rest=field(row.restaurant_id);
  const table=tableLabel(row.table_number)||null;
  check(row.table_number==null || table);
  const client=user?.role==='client' && rest===user.rest;
  const data={restaurant_id:rest,table_number:table};
  if(['CHAT_CLIENT','CHAT_MERCHANT'].includes(row.status)) {
    check(client || (user?.role==='merchant' && user.rest===rest));
    data.client_qr=client?user.qr:field(row.client_qr);
    const [recipient]=await db('clients','GET',{restaurant_id:eq(rest),qr_code:eq(data.client_qr),select:'id'});
    check(recipient);
    data.item_title=field(row.item_title,2000);
    data.status=client?'CHAT_CLIENT':'CHAT_MERCHANT';
    data.price=0;
  } else {
    const delivery=row.service==='delivery';
    const takeaway=delivery || row.service==='takeaway';
    const channel=takeaway?row.service:row.service==='offer'?'offer':'room';
    if(takeaway){
      data.fulfilment=row.service;
      if(row.quoted_minutes!=null){
        check(Number.isInteger(row.quoted_minutes));
        data.quoted_minutes=row.quoted_minutes;
      }
    }
    if(delivery){
      data.delivery_address=field(row.delivery_address,250);
      check(data.delivery_address.length>=5);
      if(row.delivery_postal){
        data.delivery_postal=field(row.delivery_postal,16).toUpperCase();
        check(/^[A-Z0-9 -]+$/.test(data.delivery_postal));
      }
    }
    check(['standard','offer','delivery','takeaway'].includes(row.service??'standard'));
    check(takeaway ? client && !table : table);
    const staffExecutive=row.executive;
    if(staffExecutive!==undefined){
      check(staffExecutive && typeof staffExecutive==='object' && user?.role==='merchant' && user.rest===rest && channel==='room' &&
        Array.isArray(staffExecutive.choices) && [3,4].includes(staffExecutive.choices.length) &&
        staffExecutive.choices.every(c=>typeof c==='string' && c.length>0 && c.length<=250 && !/[\r\n]/.test(c)) &&
        Number.isInteger(staffExecutive.qty) && staffExecutive.qty>=1 && staffExecutive.qty<=99);
    }
    check(Array.isArray(row.lines) && (row.lines.length||staffExecutive) && row.lines.length<=60);
    data.client_qr=client?user.qr:'TAVOLO-'+table;
    if(row.request_id!==undefined) {
      check(typeof row.request_id==='string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(row.request_id));
      data.request_key=mac(JSON.stringify(['order',rest,row.request_id]));
      data.request_digest=mac(JSON.stringify([delivery?['delivery',data.delivery_address,...(data.delivery_postal?[data.delivery_postal]:[])]:takeaway?'takeaway':channel==='offer'?'offer':'cart',client?user.id:null,table,row.lines.map(({id,qty})=>[id,qty]),row.notes||'',...(staffExecutive?[[staffExecutive.choices,staffExecutive.qty]]:[])]));
      // A retry must still work if the menu changed after the first commit.
      const saved=await previousOrder(data);
      if(saved) {notify(rest);return reply(saved);}
    }
    let settings;
    if(takeaway){
      settings=await availability(rest);
      if(!settings[row.service+'_open'] || (data.quoted_minutes!=null && data.quoted_minutes!==settings[row.service+'_minutes'])) return fail(409);
    }
    data.client_name=client?(await db('clients','GET',{id:eq(user.id),restaurant_id:eq(rest),select:'full_name'}))[0].full_name:'Tavolo '+table;
    const menu=await db('items','GET',{restaurant_id:eq(rest),select:'id,category,title,description,price,alcoholic,takeaway_group,catalogue'});
    let cents=0;
    const lines=row.lines.map(({id,qty})=>{
      const item=menu.find(i=>i.id===id);
      check(item && !['bonus','lunch_today'].includes(item.category) && Number.isInteger(qty) && qty>=1 && qty<=99);
      check(published(item,channel));
      item.price=priceFor(item,channel);
      if(takeaway && (item.alcoholic || alcoholic(item.takeaway_group)))data.contains_alcohol=true;
      check(item.price!=null && Number(item.price)>=0);
      cents+=Math.round(Number(item.price)*100)*qty;
      return '['+(takeaway?'takeaway':COURSE_TAG_MAP[item.category]||item.category)+'] '+qty+'x '+item.title;
    });
    if(staffExecutive){
      const lunch=executive(menu);
      check(lunch && lunch.price!=null && Number.isFinite(Number(lunch.price)) && Number(lunch.price)>=0 && staffExecutive.choices.length===(lunch.choices[3].length?4:3) &&
        staffExecutive.choices.every((choice,i)=>lunch.choices[i].includes(choice)));
      cents+=Math.round(Number(lunch.price)*100)*staffExecutive.qty;
      lines.push('[lunch_today] '+staffExecutive.qty+'x Executive · '+staffExecutive.choices.join(' + '));
    }
    if(row.notes) lines.push('📝 '+field(row.notes,500).replace(/[\r\n]/g,' '));
    data.item_title=(table?'[Tavolo '+table+'] ':'')+lines.join('\n');
    if(delivery){
      if(data.contains_alcohol && !alcoholAllowed(settings))return fail(409);
      if(settings.route_limit){
        const {metres,expires,token}=row.route||{};
        if(!Number.isInteger(metres)||metres>settings.route_limit||!Number.isInteger(expires)||expires<=Date.now()||
           token!==proof(user,settings,data.delivery_address,data.delivery_postal,metres,expires))return fail(409);
      }
      const cost=quote(settings,cents,data.delivery_postal);
      if(!cost.ok || (row.delivery_revision??null)!==settings.delivery_revision ||
        (row.quoted_total!==undefined && row.quoted_total!==cost.total) ||
        (settings.delivery_revision && row.quoted_total===undefined))return fail(409);
      data.delivery_revision=settings.delivery_revision;
      data.delivery_fee=cost.fee;
      cents=cost.total;
    }
    if(!delivery && row.quoted_total!==undefined && row.quoted_total!==cents)return fail(409);
    data.price=cents/100;
    data.status='Pending';
  }
  try {
    const saved=receipt((await db('orders','POST',{},data))[0]);
    notify(rest);
    return reply(saved);
  } catch(error) {
    // A concurrent insert or a lost database response may have already committed.
    const saved=data.request_key && await previousOrder(data);
    if(saved) {notify(rest);return reply(saved);}
    if(data.fulfilment){
      const settings=await availability(rest);
      if(data.fulfilment==='delivery' && data.contains_alcohol && !alcoholAllowed(settings))return fail(409);
      if(data.fulfilment==='delivery' && settings.delivery_revision!==data.delivery_revision)return fail(409);
      if(!settings[data.fulfilment+'_open'] || (data.quoted_minutes!=null && data.quoted_minutes!==settings[data.fulfilment+'_minutes'])) return fail(409);
    }
    throw error;
  }
}

async function currentUser(token){
  const user=verify(token);
  if(!user || !Number.isInteger(user.version))return null;
  // Keep the signed role distinct so older builds cannot treat staff as owners.
  const cashier=user.role==='cashier';
  if(!cashier && user.role!=='client' && user.role!=='merchant')return null;
  const merchant=cashier || user.role==='merchant';
  const [account]=await db(merchant?'restaurants':'clients','GET',{
    id:eq(merchant?user.rest:user.id),select:merchant?'session_version,team_version,team_digest':'session_version',
    ...(!merchant?{restaurant_id:eq(user.rest)}:{})
  });
  if(account?.session_version!==user.version)return null;
  if(!merchant)return user;
  if(!cashier)return user.access==='owner'?user:null;
  return user.access==='team' && account.team_digest && account.team_version===user.teamVersion?{...user,role:'merchant'}:null;
}
async function recovery(input,user){
  const merchant=input.role==='merchant';
  check(merchant || input.role==='client');
  if(input.action==='link_vip_email'){
    check(!merchant && user?.role==='client');
    const q={id:eq(user.id),restaurant_id:eq(user.rest),session_version:eq(String(user.version))};
    const [account]=await db('clients','GET',{...q,select:'password,phone'});
    if(!account || !await matches(field(input.password,256),account.password))return fail(401);
    const key=vipEmailKey(field(input.email,254),phone(account.phone));
    const changed=await db('clients','PATCH',{...q,select:'id'},{vip_email_key:key});
    check(changed.length===1);
    return reply({linked:true});
  }
  if(input.action==='issue_code'){
    check(user?.role===input.role);
    const table=merchant?'restaurants':'clients';
    const column=merchant?'staff_pin':'password';
    const q={id:eq(merchant?user.rest:user.id),session_version:eq(String(user.version))};
    const [account]=await db(table,'GET',{...q,select:column});
    if(!account || !await matches(field(input.password,256),account[column]))return fail(401);
    const code=randomBytes(20).toString('hex');
    const changed=await db(table,'PATCH',{...q,select:'id'},{recovery_digest:mac('recovery:'+input.role+':'+code)});
    check(changed.length===1);
    return reply({code:code.match(/.{5}/g).join('-')});
  }
  const code=field(input.code,80).toLowerCase().replace(/[- ]/g,'');
  const password=field(input.password,256);
  check(/^[0-9a-f]{40}$/.test(code) && password.length>=12);
  const ok=await rpc('recover_account',{merchant,digest_key:mac('recovery:'+input.role+':'+code),new_hash:await hash(password)});
  return ok?session(null,null):fail(401);
}

export async function POST(req) {
  let area='database';
  try {
    check(req.headers.get('content-type')?.split(';')[0]==='application/json');
    const origin=req.headers.get('origin');
    check(!origin || origin===new URL(req.url).origin || origin===(process.env.THEYEP_PUBLIC_ORIGIN || process.env.APP_ORIGIN));
    const raw=await req.text();
    check(raw.length<150000);
    const input=JSON.parse(raw);
    if(!input || typeof input!=='object' || Array.isArray(input))return fail(400);
    area=operation(input);
    const {action,table,method,query,body,single}=input;
    check(action==null || typeof action==='string');
    if(action==='logout') {
      if(input.endpoint && pushConfig()){
        const logged=await currentUser(req.cookies.get('theyep')?.value);
        await pushRevoke(logged,input.endpoint);
      }
      return session(null,null);
    }
    mac('config');
    const byMail=['request_email_reset','finish_email_reset'].includes(action);
    const recovering=byMail || ['issue_code','recover','link_vip_email'].includes(action);
    if(recovering){
      const ip=req.headers.get('x-real-ip') || 'local';
      if(!await rpc('take_slot',{k:mac('recovery-ip:'+ip),maximum:10}))return fail(429);
    }
    if(byMail){
      if(input.role==='client')input.phone=phone(input.phone);
      const answer=await emailReset(input,rpc,after);
      if(action==='request_email_reset')return reply(answer);
      return answer?session(null,null):fail(401);
    }
    if(action==='services')return reply({...await availability(input.rest),routing:Boolean(process.env.THEYEP_ROUTES_KEY)});
    const user=await currentUser(req.cookies.get('theyep')?.value);
    if(bookingActions.includes(action)){
      if(!['booking_config','booking_list','booking_slots'].includes(action) && user && !await rpc('take_slot',{k:mac('booking:'+user.role+':'+(user.id||user.rest)),maximum:60}))return fail(429);
      const result=await booking(input,user);
      if(result.status===200 && ['booking_request','booking_decide'].includes(action))notify(user.rest);
      return result.status===200?reply(result.data):fail(result.status);
    }
    if(['business_profile','pilot_plan'].includes(action)){
      if(user?.role!=='merchant'||user.access!=='owner'||user.rest!==input.rest)return fail(403);
      if(action==='business_profile'){
        if(input.value===undefined){const [row]=await db('restaurants','GET',{id:eq(user.rest),select:'business_profile'});return reply(row?.business_profile||{});}
        const profile=businessProfile(input.value);if(!profile)return fail(400);
        const [row]=await db('restaurants','PATCH',{id:eq(user.rest),select:'business_profile'},{business_profile:profile});return reply(row?.business_profile);
      }
      if(input.plan!=='pro'||testConfig())return fail(403);
      const changed=await rpc('pilot_change_plan',{venue:user.rest,target:input.plan});
      return changed?reply(true):fail(403);
    }
    if(['set_origin','set_alcohol','set_delivery_rules','set_service'].includes(action)||(action==='vip'&&input.operation==='draw')){
      if(!user)return fail(403);
      const [venue]=await db('restaurants','GET',{id:eq(user.rest),select:'plan,created_at,paid_until'});
      if(!premium(venue))return fail(403);
    }
    if(action==='team_access')return await teamAccess(input,user);
    if(['inbox_list','inbox_read','inbox_read_all'].includes(action)){
      const result=await inbox(input,user);
      return result.status===200?reply(result.data):fail(result.status);
    }
    if(['push_config','push_status','push_subscribe','push_disable','push_test'].includes(action)){
      if(!user || user.access==='team')return fail(403);
      if(!['push_config','push_status'].includes(action) && !await rpc('take_slot',{k:mac('push:'+user.role+':'+(user.id||user.rest)),maximum:20}))return fail(429);
      const result=await pushSettings(input,user);
      return result.status===200?reply(result.data):fail(result.status);
    }
    if(action==='staff_table_order'){
      if(user?.role!=='merchant'||!['owner','team'].includes(user.access)||input.rest!==user.rest)return fail(403);
      if(!await rpc('take_slot',{k:mac('staff-order:'+user.rest),maximum:180}))return fail(429);
      const row=input.order||{};
      check(typeof row.request_id==='string' && row.table_number!=null);
      return await order({restaurant_id:user.rest,table_number:row.table_number,service:'standard',lines:row.lines,notes:row.notes,quoted_total:row.quoted_total,request_id:row.request_id,executive:row.executive},user);
    }
    if(user?.access==='team'){
      // Cashier sessions can operate the register but cannot configure the restaurant.
      if(action && !['session','partner_login','client_login'].includes(action))return fail(403);
      if(table==='items' && method!=='GET')return fail(403);
    }
    if(recovering)return await recovery(input,user);
    if(action==='session') return reply(user?{role:user.role,access:user.access,rest:user.rest,remember:user.remember,qr:user.role==='client'?user.qr:undefined}:null);
    if(action?.endsWith('_login') || method==='POST' || action==='vip') {
      const ip=req.headers.get('x-real-ip') || 'local';
      const sensitive=action?.endsWith('_login') || ['clients','restaurants'].includes(table);
      if(!await rpc('take_slot',{k:mac((sensitive?'auth:':'write:')+ip),maximum:sensitive?30:180})) return fail(429);
    }
    if(['partner_login','client_login'].includes(action)) return await login(input);
    if(action==='vip_export'||action==='vip_erase'){
      check(user?.role==='client' && input.id===user.id && input.rest===user.rest);
      const erase=action==='vip_erase';
      check(!erase || input.confirm===true);
      if(!await rpc('take_slot',{k:mac('privacy:'+user.id),maximum:8}))return fail(429);
      const [account]=await db('clients','GET',{id:eq(user.id),restaurant_id:eq(user.rest),
        session_version:eq(String(user.version)),select:'password'});
      if(!account || !await matches(field(input.password,256),account.password))return fail(401);
      const result=await rpc('vip_privacy',{venue:user.rest,member_id:user.id,
        expected_version:user.version,operation:erase?'erase':'export'});
      if(!result)return fail(401);
      if(!erase)return reply(result);
      if(result.blocked)return fail(409);
      check(result.deleted===true);
      return session({deleted:true},null);
    }
    if(action==='wa_choice'){
      check(user?.role==='client' && user.rest===input.rest && user.id===input.id);
      const {key,value,lang}=input;
      check(['wa_consent','wa_personalized'].includes(key) && typeof value==='boolean' &&
        ['it','pt','en','fr','de','es','pl'].includes(lang));
      const q={id:eq(user.id),restaurant_id:eq(user.rest),session_version:eq(String(user.version)),select:'wa_consent,wa_personalized'};
      if(key==='wa_personalized' && value)q.wa_consent='eq.true';
      const changes={[key]:value,wa_language:lang};
      if(key==='wa_consent' && !value)changes.wa_personalized=false;
      const [saved]=await db('clients','PATCH',q,changes);
      return saved?reply(saved):fail(409);
    }
    if(action==='wa_recipient'){
      check(user?.role==='merchant' && user.rest===input.rest && typeof input.personalized==='boolean');
      const [venue]=await db('restaurants','GET',{id:eq(user.rest),select:'plan,created_at,paid_until'});
      if(!venue || !canCampaign(membership(venue).tier))return fail(403);
      const [recipient]=await db('clients','GET',{restaurant_id:eq(user.rest),id:eq(input.id),wa_consent:'eq.true',
        ...(input.personalized?{wa_personalized:'eq.true'}:{}),select:'phone'});
      return recipient?reply(recipient):fail(409);
    }
    if(action==='vip') {
      check(user?.role==='client' && ['draw','bonus','lunch'].includes(input.operation));
      const table=tableLabel(input.table_number);
      if(input.operation==='lunch')check(table);
      const result=await rpc('vip_action',{rid:user.rest,cid:user.id,operation:input.operation,
        item:input.item||null,note:input.operation==='lunch'?'[Tavolo '+table+'] Executive · '+field(input.note,800):null});
      notify(user.rest);
      return reply(result);
    }
    if(['billing','billing_summary','billing_options'].includes(action)){
      check(user?.role==='merchant' && input.rest===user.rest);
      const config=testConfig();
      if(!config)return fail(503);
      if(!await rpc('take_slot',{k:mac('billing:'+user.rest),maximum:10}))return fail(429);
      if(action==='billing_options'){
        const [row]=await db('restaurants','GET',{id:eq(user.rest),select:'plan,created_at,paid_until'});
        const options=await checkoutOptions(provider(config),config);
        const first=firstCharge(row);
        return reply({...options,firstCharge:first,waiting:first>0 && first<=Date.now()/1000+49*3600});
      }
      if(action==='billing_summary')return reply(await billingSummary(provider(config),db,user.rest,config));
      if(input.target==='whitelabel')return fail(403);
      const url=await paymentLink(provider(config),db,config,user.rest,input.lang,input.target,input.quote??null);
      check(['https://checkout.stripe.com','https://billing.stripe.com'].includes(new URL(url).origin));
      return reply({url});
    }
    if(action==='distance'){
      check(user?.role==='client'&&input.rest===user.rest&&process.env.THEYEP_ROUTES_KEY);
      const s=await availability(user.rest);
      check(s.route_origin&&s.route_limit&&s.delivery_open);
      const address=field(input.address,250),postal=input.postal?field(input.postal,16).toUpperCase():'';
      if(!await rpc('take_slot',{k:mac('distance:'+user.id),maximum:5}))return fail(429);
      const metres=await drivingMeters(s.route_origin,[address,postal].filter(Boolean).join(', '),process.env.THEYEP_ROUTES_KEY);
      const expires=Date.now()+600000;
      return reply({metres,expires,token:proof(user,s,address,postal,metres,expires)});
    }
    if(action==='set_origin'){
      check(user?.role==='merchant' && input.rest===user.rest);
      const {origin,limit}=input.value;
      check(limit===null||(origin&&process.env.THEYEP_ROUTES_KEY&&Number.isInteger(limit)&&limit>0&&limit<=500000));
      const [settings]=await db('restaurants','PATCH',{id:eq(user.rest),select:serviceCols},{route_origin:origin?field(origin,240):null,route_limit:limit,delivery_revision:randomUUID()});
      return reply({...settings,routing:Boolean(process.env.THEYEP_ROUTES_KEY)});
    }
    if(action==='set_alcohol'){
      check(user?.role==='merchant' && input.rest===user.rest);
      const {start,end,zone}=input.value||{};
      check(validZone(zone) && ((start===null&&end===null)||(validClock(start)&&validClock(end)&&start!==end)));
      const [settings]=await db('restaurants','PATCH',{id:eq(user.rest),select:serviceCols},
        {alcohol_zone:zone,alcohol_start:start,alcohol_end:end});
      return reply({...settings,routing:Boolean(process.env.THEYEP_ROUTES_KEY)});
    }
    if(action==='set_delivery_rules'){
      check(user?.role==='merchant' && input.rest===user.rest);
      const changes=rules(input.value);
      check(changes);
      const [settings]=await db('restaurants','PATCH',{id:eq(user.rest),select:serviceCols},
        {...changes,delivery_revision:randomUUID()});
      return reply({...settings,routing:Boolean(process.env.THEYEP_ROUTES_KEY)});
    }
    if(action==='set_service'){
      check(user?.role==='merchant' && input.rest===user.rest);
      const {key,value}=input;
      check(typeof key==='string' && switches.split(',').includes(key));
      check(key.endsWith('_open')?typeof value==='boolean':Number.isInteger(value)&&value>=1&&value<=360);
      const [settings]=await db('restaurants','PATCH',{id:eq(user.rest),select:serviceCols},{[key]:value});
      return reply({...settings,routing:Boolean(process.env.THEYEP_ROUTES_KEY)});
    }
    if(action==='public_whatsapp'){
      check(user?.role==='merchant' && input.rest===user.rest);
      const number=input.number===''?null:phone(input.number).slice(1);
      if(!await rpc('take_slot',{k:mac('wa:'+user.rest),maximum:10}))return fail(429);
      const [row]=await db('restaurants','PATCH',{id:eq(user.rest),select:'public_whatsapp'},{public_whatsapp:number});
      return reply({number:row.public_whatsapp});
    }
    if(action==='branding') {
      check(user?.role==='merchant' && (input.rest==null || input.rest===user.rest));
      const [r]=await db('restaurants','GET',{id:eq(user.rest),select:restaurantCols});
      check(publicRestaurant(r).white && /^#[0-9a-f]{6}$/i.test(input.color));
      check(input.logo===null || (typeof input.logo==='string' && input.logo.length<130000 && /^data:image\/(png|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(input.logo)));
      if(input.logo) {
        try { await renderLogo(input.logo,192); } catch { return fail(400); }
      }
      return reply(publicRestaurant((await db('restaurants','PATCH',{id:eq(user.rest),select:restaurantCols},{logo:input.logo,color:input.color}))[0]));
    }
    if(method==='POST') {
      check(Array.isArray(body) && body.length===1);
      const row=body[0];
      if(['restaurants','clients'].includes(table)) return await register(table,row);
      if(table==='orders') return await order(row,user);
      check(table==='items' && user?.role==='merchant' && user.rest===row.restaurant_id);
    }
    const q=method==='POST'?{}:scope(table,method,filters(query),user);
    let payload;
    if(method==='PATCH' || method==='POST') {
      const row=method==='POST'?body[0]:body;
      if(table==='items') {
        check(Number.isFinite(row.price) && row.price>=0 && Number.isInteger(row.points_required) && row.points_required>=0);
        payload={restaurant_id:user.rest,title:field(row.title,250),description:row.description||'',category:field(row.category),price:row.price,points_required:row.points_required};
        if(row.catalogue){
          check(payload.category!=='lunch_today' && payload.category!=='bonus' && payload.category!=='offer' && payload.category!=='takeaway');
          payload.catalogue=normalize(row.catalogue);
          if(payload.catalogue.menus.includes('bonus'))check(row.points_required>0);
        }
        if(payload.category==='takeaway'||payload.catalogue){
          const group=row.takeaway_group??'other';
          check(validGroup(group) && (row.alcoholic===undefined||typeof row.alcoholic==='boolean'));
          if(method==='POST'||row.takeaway_group!==undefined)payload.takeaway_group=group;
          if(row.alcoholic!==undefined||alcoholic(group))payload.alcoholic=alcoholic(group)||row.alcoholic||['birre','vino_bianco','vino_rosso','amari','superalcolici','liquori'].includes(payload.category);
        }else{
          payload.takeaway_group='other';
          payload.alcoholic=false;
        }
      } else if(table==='orders') {
        check(['Archived','Completed'].includes(row.status));
        payload={status:row.status,...(row.status==='Archived'?{delivery_address:null,delivery_postal:null}:{})};
      } else {
        const key='points' in row?'points':'lunch_stamps';
        check(Number.isInteger(row[key]) && row[key]>=0);
        payload={[key]:row[key],last_visit:new Date().toISOString()};
      }
    }
    if(table==='clients') q.select=user?.access==='team'?'id,restaurant_id,qr_code,full_name,points,lunch_stamps':clientCols;
    if(table==='restaurants') q.select=restaurantCols+(user?.access==='owner'?',team_digest':'');
    let rows=await db(table,method,q,payload);
    if(table==='orders' && method==='PATCH' && rows.length)notify(user.rest);
    if(table==='clients' && user?.role==='merchant'){
      rows=rows.map(c=>c.wa_personalized?c:{...c,birth_date:null,segments:[]});
    }
    if(table==='orders' && user?.role==='client')rows=rows.filter(o=>o.status?.startsWith('CHAT_')||visibleOrder(o));
    if(table==='orders') rows=rows.map(receipt);
    if(table==='restaurants') rows=rows.map(r=>{
      const safe=publicRestaurant(r);
      if(user?.role==='merchant' && user.rest===r.id) {
        safe.access=user.access;
        if(user.access!=='owner')return safe;
        safe.teamEnabled=Boolean(r.team_digest);
        safe.plan=r.plan;
        safe.billingTest=Boolean(testConfig()?.portal);
        Object.assign(safe,membership(r));
      }
      return safe;
    });
    return reply(single?rows[0]||null:rows);
  } catch(e) {
    if(e instanceof RangeError || e instanceof SyntaxError)return fail(400);
    incident(area);
    return fail(503);
  }
}




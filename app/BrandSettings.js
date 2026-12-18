'use client';
import SubscriptionCheckout from './SubscriptionCheckout';
import {planLabels,planBenefits} from './plans.mjs';
import {useState} from 'react';
import {billingLabels,billingActions} from './billingLabels.mjs';
import {orderTime} from './format.mjs';
import {action,supabase} from './db';
import {copy} from './links.mjs';

export default function BrandSettings({restaurant,lang,onChange}) {
  const [logo,setLogo]=useState(restaurant.logo);
  const [color,setColor]=useState(restaurant.color||'#355245');
  const [busy,setBusy]=useState(false);
  const [report,setReport]=useState(null);
  const text=billingLabels(lang);
  const controls=billingActions(lang);
  const plans={pro:'TheYep PRO',whitelabel:'White Label'};
  const newSubscription=['none','cancelled'].includes(report?.state);
  const renewable=['active','trial'].includes(report?.state);
  const remaining=Date.parse(restaurant.until)-Date.now();
  const waiting=newSubscription && remaining>0 && !restaurant.paid && remaining<=49*3600000;
  async function checkRenewal(){
    setBusy(true);
    const {data}=await action('billing_summary',{rest:restaurant.id});
    if(data){
      const updated=await supabase.from('restaurants').select().eq('id',restaurant.id).maybeSingle();
      if(updated.data?.plan)onChange(updated.data);
    }
    setReport(data||null);
    setBusy(false);
    if(!data)alert(words[8]);
  }
  const labels={
    it:['Prova gratuita','Attivo','Gestisci abbonamento · Test'],
    pt:['Teste gratuito','Ativo','Gerir subscrição · Teste'],
    en:['Free trial','Active','Manage subscription · Test'],
    fr:['Essai gratuit','Actif','Gérer l’abonnement · Test'],
    es:['Prueba gratuita','Activo','Gestionar suscripción · Prueba'],
    de:['Testphase','Aktiv','Abo verwalten · Test'],
    pl:['Okres próbny','Aktywny','Zarządzaj subskrypcją · Test']
  }[lang];
  async function billing(target){
    setBusy(true);
    const {data}=await action('billing',{lang,rest:restaurant.id,target});
    setBusy(false);
    if(!data?.url)return alert(controls.error);
    window.location.assign(data.url);
  }
  const words=copy[lang];
  function upload(e) {
    const file=e.target.files[0];
    if(!file) return;
    if(file.size>92160 || !['image/png','image/jpeg'].includes(file.type)) return alert(words[10]);
    const reader=new FileReader();
    reader.onload=()=>setLogo(reader.result);
    reader.readAsDataURL(file);
  }
  async function save(){
    const {data}=await action('branding',{logo,color});
    if(!data) return alert(words[8]);
    onChange({...restaurant,...data});
  }
  if(!restaurant.plan) return null;
  const free=restaurant.tier==='free' || !restaurant.until || Date.parse(restaurant.until)<=Date.now();
  return <section className="card-box stack">
    <div className="row-between">
      <strong>{free?'TheYep':restaurant.plan==='pro'?'TheYep PRO':'White Label'}</strong>
      <span className="btn-role" style={{minHeight:28}}>{free?planLabels(lang)[0]:labels[restaurant.paid?1:0]}</span>
    </div>
    {!free && <small>{words[5]} {new Date(restaurant.until).toLocaleDateString(lang)}</small>}
    {!free && !restaurant.paid && <small>{planLabels(lang)[1]}</small>}
    <details>
      <summary>TheYep Free · PRO · White Label</summary>
      {planBenefits(lang).map((text,index)=><p key={index}>
        <strong>{['Free','PRO','White Label'][index]}</strong> · {index===1?'Free + ':index===2?'PRO + ':''}{text}
      </p>)}
    </details>
    {restaurant.billingTest && <strong>{labels[2]}</strong>}
    {restaurant.billingTest && <>
      <button type="button" className="bar-btn c-sage-light" disabled={busy} onClick={checkRenewal}>{text.summary}</button>
      {report && <div role="status" className="stack">
        <strong>{text[report.state]}</strong>
        {report.periodEnd && <small>{orderTime(report.periodEnd,lang,true)}</small>}
        {renewable && report.renewalPlan && <span>{controls.next} · {plans[report.renewalPlan]}</span>}
        {waiting && <small>{controls.wait}</small>}
        {newSubscription && !waiting && !restaurant.paid &&
          <SubscriptionCheckout rest={restaurant.id} lang={lang} plans={plans}/>}
        {renewable && <>
          <small>{controls.notice}</small>
          {Object.entries(plans).filter(([id])=>id!==report.renewalPlan).map(([id,name])=>
            <button type="button" className="btn-dark" key={id} disabled={busy} onClick={()=>billing(id)}>{name} · Stripe</button>)}
        </>}
        {!newSubscription && report.state!=='review' &&
          <button type="button" className="bar-btn c-sage-light" disabled={busy} onClick={()=>billing('manage')}>{labels[2]}</button>}
        {renewable && <button type="button" className="bar-btn" disabled={busy} onClick={()=>billing('cancel')}>{controls.cancel}</button>}
        {!!report.history.length && <small>{text.history}</small>}
        {report.history.map((item,i)=><div className="row-between" key={i}>
          <span>{text[item.event_kind]}</span><small>{orderTime(item.occurred_at,lang,true)}</small>
        </div>)}
      </div>}
    </>}
    {!free && restaurant.white && <details data-brand>
      <summary>{words[10]}</summary>
      <div className="stack">
        <input type="file" accept="image/png,image/jpeg" onChange={upload}/>
        {logo && <img width="80" src={logo} alt="Logo"/>}
        <input type="color" aria-label="RGB" value={color} onChange={e=>setColor(e.target.value)}/>
        <button className="btn-dark" type="button" onClick={save}>{words[4]}</button>
      </div>
    </details>}
  </section>;
}

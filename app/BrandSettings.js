'use client';
import SubscriptionCheckout from './SubscriptionCheckout';
import PilotFields from './PilotFields';
import {pilotText} from './pilot.mjs';
import {planLabels,planBenefits} from './plans.mjs';
import {useState,useEffect} from 'react';
import {billingLabels,billingActions} from './billingLabels.mjs';
import {orderTime} from './format.mjs';
import {action,supabase} from './db';
import {copy} from './links.mjs';
import {compressBrandLogo} from './dish-photo.mjs';

const brandingText={
 it:['Personalizza logo e colore','Scegli una nuova immagine (JPG, PNG o WebP, max 16 MB). Compressione automatica.','Anteprima','Ripristina logo TheYep','Logo non valido. Prova con un’altra immagine.','Personalizzazione salvata.','Colore del ristorante','Per vedere la nuova icona sulla Home, potrebbe essere necessario aggiungere nuovamente l’app.'],
 en:['Customize logo and color','Choose a new image (JPG, PNG or WebP, max 16 MB). Automatic compression.','Preview','Restore TheYep logo','Invalid logo. Try another image.','Branding saved.','Restaurant color','To see the new Home Screen icon, you may need to add the app again.'],
 pt:['Personalizar logótipo e cor','Escolhe uma nova imagem (JPG, PNG ou WebP, máx. 16 MB). Compressão automática.','Pré-visualização','Restaurar logótipo TheYep','Logótipo inválido. Tenta outra imagem.','Personalização guardada.','Cor do restaurante','Para ver o novo ícone, poderá ser necessário adicionar novamente a app ao ecrã principal.'],
 es:['Personalizar logotipo y color','Elige otra imagen (JPG, PNG o WebP, máx. 16 MB). Compresión automática.','Vista previa','Restaurar logotipo TheYep','Logotipo no válido. Prueba otra imagen.','Personalización guardada.','Color del restaurante','Para ver el nuevo icono, quizá debas añadir de nuevo la app a la pantalla de inicio.'],
 fr:['Personnaliser logo et couleur','Choisissez une image (JPG, PNG ou WebP, max. 16 Mo). Compression automatique.','Aperçu','Restaurer le logo TheYep','Logo invalide. Essayez une autre image.','Personnalisation enregistrée.','Couleur du restaurant','Pour afficher la nouvelle icône, il peut être nécessaire de rajouter l’app à l’écran d’accueil.'],
 de:['Logo und Farbe anpassen','Wähle ein Bild (JPG, PNG oder WebP, max. 16 MB). Automatische Komprimierung.','Vorschau','TheYep-Logo wiederherstellen','Ungültiges Logo. Versuche ein anderes Bild.','Design gespeichert.','Restaurantfarbe','Für das neue Symbol muss die App ggf. erneut zum Startbildschirm hinzugefügt werden.'],
 pl:['Dostosuj logo i kolor','Wybierz obraz (JPG, PNG lub WebP, maks. 16 MB). Automatyczna kompresja.','Podgląd','Przywróć logo TheYep','Nieprawidłowe logo. Wypróbuj inny obraz.','Personalizacja zapisana.','Kolor restauracji','Aby zobaczyć nową ikonę, może być konieczne ponowne dodanie aplikacji do ekranu głównego.']
};

export default function BrandSettings({restaurant,lang,onChange}) {
  const [logo,setLogo]=useState(restaurant.logo||null);
  const [logoBusy,setLogoBusy]=useState(false),[logoNotice,setLogoNotice]=useState('');
  const brand=brandingText[lang]||brandingText.en;
  const [color,setColor]=useState(restaurant.color||'#355245');
  useEffect(()=>{setLogo(restaurant.logo||null);setColor(restaurant.color||'#355245')},[restaurant.logo,restaurant.color]);
  const [busy,setBusy]=useState(false);
  const [report,setReport]=useState(null);
  const [profile,setProfile]=useState({company:'',tax:'',address:'',country:''});
  const w=pilotText(lang);
  useEffect(()=>{let active=true;action('business_profile',{rest:restaurant.id}).then(({data})=>{if(active&&data)setProfile({company:'',tax:'',address:'',country:'',...data})});return()=>{active=false};},[restaurant.id]);
  async function changePilot(plan){
    if(!window.confirm(w[9]))return;
    setBusy(true);
    const {data}=await action('pilot_plan',{rest:restaurant.id,plan});
    if(data){const result=await supabase.from('restaurants').select().eq('id',restaurant.id).maybeSingle();if(result.data)onChange(result.data);}
    else alert(words[8]);
    setBusy(false);
  }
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
  async function upload(e) {
    const file=e.target.files[0];e.target.value='';
    if(!file||logoBusy)return;
    setLogoBusy(true);setLogoNotice('');
    try{setLogo(await compressBrandLogo(file));}
    catch{setLogoNotice('invalid');}
    finally{setLogoBusy(false);}
  }
  async function save(){
    if(logoBusy||busy)return;
    setBusy(true);setLogoNotice('');
    try{
      const {data}=await action('branding',{rest:restaurant.id,logo,color});
      if(!data)throw Error();
      onChange({...restaurant,...data});setLogoNotice('saved');
    }catch{setLogoNotice('error');}
    finally{setBusy(false);}
  }
  if(!restaurant.plan) return null;
  const free=restaurant.tier==='free' || !restaurant.until || Date.parse(restaurant.until)<=Date.now();
  return <section className="card-box stack">
    <div className="row-between">
      <strong>{free?'TheYep':restaurant.plan==='pro'?'TheYep PRO':'White Label'}</strong>
      <span className="btn-role" style={{minHeight:28}}>{free?planLabels(lang)[0]:labels[restaurant.paid?1:0]}</span>
    </div>
    {!free && <small>{words[5]} {new Date(restaurant.until).toLocaleDateString(lang)}</small>}
    {!free && !restaurant.paid && <small>{restaurant.billingTest?planLabels(lang)[1]:w[5]}</small>}
    <details>
      <summary>TheYep Free · PRO · White Label</summary>
      {planBenefits(lang).map((text,index)=><p key={index}>
        <strong>{['Free','PRO','White Label'][index]}</strong> · {index===1?'Free + ':index===2?'PRO + ':''}{text}
      </p>)}
    </details>
    {!restaurant.billingTest&&!restaurant.paid&&!free&&<button type="button" className="btn-dark" disabled={busy} onClick={()=>changePilot(restaurant.white?'pro':'whitelabel')}>{w[restaurant.white?8:7]}</button>}
    {free&&!restaurant.billingTest&&<small>{w[11]}</small>}
    <details><summary>{w[12]}</summary><form className="stack" onSubmit={async e=>{e.preventDefault();const node=e.currentTarget;setBusy(true);const {data}=await action('business_profile',{rest:restaurant.id,value:profile});setBusy(false);if(data){setProfile(data);node.closest('details').open=false;}else alert(words[8]);}}><PilotFields value={profile} onChange={setProfile} lang={lang}/><button className="btn-dark" disabled={busy}>{w[12]}</button></form></details>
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
      <summary>{brand[0]}</summary>
      <div className="stack">
        <label>{brand[1]}<input type="file" accept="image/*" disabled={logoBusy||busy} onChange={upload}/></label>
        <div className="row-between"><small>{brand[2]}</small><img width="80" height="80" style={{objectFit:'contain',borderRadius:12,background:'#f6f7f4'}} src={logo||'/apple-touch-icon.png'} alt={brand[2]}/></div>
        {logo&&<button type="button" className="btn-role" disabled={logoBusy||busy} onClick={()=>{setLogo(null);setLogoNotice('')}}>{brand[3]}</button>}
        <label>{brand[6]}<input type="color" value={color} disabled={busy} onChange={e=>{setColor(e.target.value);setLogoNotice('')}}/></label>
        <button className="btn-dark" type="button" disabled={logoBusy||busy} onClick={save}>{logoBusy||busy?'…':words[4]}</button>
        {logoNotice&&<small role="status">{logoNotice==='saved'?brand[5]:logoNotice==='invalid'?brand[4]:words[8]}</small>}
        <small>{brand[7]}</small>
      </div>
    </details>}
  </section>;
}


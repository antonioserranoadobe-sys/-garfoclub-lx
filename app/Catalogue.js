'use client';
import {useState,useEffect} from 'react';
import {compressDishPhoto} from './dish-photo.mjs';
import {photoText} from './DishPhoto';
import {channels,menus,normalize,executive} from './catalogue.mjs';
import {TakeawayFields,takeawayData,groupName} from './TakeawayFields';
import {supabase} from './db';
import {copy} from './links.mjs';
import {euro} from './format.mjs';
import {amount} from './delivery.mjs';

export const labels={
 it:'Alla carta|Ritiro|Consegna|Executive|Offerte|Premi VIP|Tutti|Cerca prodotto|Nuovo prodotto|Pubblica in|Prezzo base|Punti|Allergeni|Foto|Disponibile|In pausa|Dolci|Resta connesso 30 giorni su questo dispositivo personale|Stampa|Indirizzo del ristorante|Percorso su Google Maps|Solo|Prezzo base se vuoto|Elimina da tutti i menu?',
 en:'Dine in|Pickup|Delivery|Executive|Offers|VIP rewards|All|Search products|New product|Publish to|Base price|Points|Allergens|Photo|Available|Paused|Desserts|Stay signed in for 30 days on this personal device|Print|Restaurant address|Route on Google Maps|Only|Blank uses base price|Delete from all menus?',
 pt:'À carta|Levantamento|Entrega|Executive|Ofertas|Prémios VIP|Todos|Procurar produto|Novo produto|Publicar em|Preço base|Pontos|Alergénios|Foto|Disponível|Em pausa|Sobremesas|Manter sessão por 30 dias neste dispositivo pessoal|Imprimir|Morada do restaurante|Trajeto no Google Maps|Só|Em branco usa o preço base|Eliminar de todos os menus?',
 es:'A la carta|Recogida|Entrega|Executive|Ofertas|Premios VIP|Todos|Buscar producto|Nuevo producto|Publicar en|Precio base|Puntos|Alérgenos|Foto|Disponible|En pausa|Postres|Mantener sesión 30 días en este dispositivo personal|Imprimir|Dirección del restaurante|Ruta en Google Maps|Solo|En blanco usa el precio base|¿Eliminar de todos los menús?',
 fr:'À la carte|Retrait|Livraison|Executive|Offres|Récompenses VIP|Tous|Rechercher|Nouveau produit|Publier dans|Prix de base|Points|Allergènes|Photo|Disponible|En pause|Desserts|Rester connecté 30 jours sur cet appareil personnel|Imprimer|Adresse du restaurant|Itinéraire Google Maps|Uniquement|Vide pour le prix de base|Supprimer de tous les menus ?',
 de:'Vor Ort|Abholung|Lieferung|Executive|Angebote|VIP-Prämien|Alle|Produkt suchen|Neues Produkt|Veröffentlichen in|Grundpreis|Punkte|Allergene|Foto|Verfügbar|Pausiert|Desserts|Auf diesem persönlichen Gerät 30 Tage angemeldet bleiben|Drucken|Restaurantadresse|Route in Google Maps|Nur|Leer für Grundpreis|Aus allen Menüs löschen?',
 pl:'Na miejscu|Odbiór|Dostawa|Executive|Oferty|Nagrody VIP|Wszystkie|Szukaj produktu|Nowy produkt|Publikuj w|Cena bazowa|Punkty|Alergeny|Zdjęcie|Dostępny|Wstrzymano|Desery|Pozostań zalogowany przez 30 dni na tym urządzeniu osobistym|Drukuj|Adres restauracji|Trasa Google Maps|Tylko|Puste pole oznacza cenę bazową|Usunąć ze wszystkich menu?'
};
export const words=lang=>(labels[lang]||labels.en).split('|');
const editorText={
 it:['Categoria menu in sala','Categoria asporto / consegna','Portata Executive','Seleziona uno o più menu.','Seleziona un menu'],
 en:['Dine-in category','Pickup / delivery category','Executive course','Select one or more menus.','Select a menu'],
 pt:['Categoria de sala','Categoria de levantamento / entrega','Prato Executive','Escolhe um ou mais menus.','Escolhe um menu'],
 es:['Categoría de sala','Categoría de recogida / entrega','Plato Executive','Selecciona uno o varios menús.','Selecciona un menú'],
 fr:['Catégorie en salle','Catégorie retrait / livraison','Service Executive','Sélectionnez un ou plusieurs menus.','Sélectionnez un menu'],
 de:['Kategorie vor Ort','Kategorie Abholung / Lieferung','Executive-Gang','Wähle ein oder mehrere Menüs.','Wähle ein Menü'],
 pl:['Kategoria na miejscu','Kategoria odbioru / dostawy','Danie Executive','Wybierz co najmniej jedno menu.','Wybierz menu']
};
function Editor({item,items,cats,lang,ui,save,close}){
 const w=words(lang), eText=editorText[lang]||editorText.en, c=item.catalogue||{}, photoUi=photoText[lang]||photoText.en;
 const [active,set]=useState(menus(item));
 const [photo,pic]=useState(c.photo||'');
 const [busy,lock]=useState(false);
 const [category,select]=useState(cats[item.category]&&!['offer','bonus','takeaway'].includes(item.category)?item.category:'menu');
 const outside=active.includes('takeaway')||active.includes('delivery');
 async function submit(e){
  e.preventDefault();
  const f=new FormData(e.currentTarget);
  lock(true);
  try{
   const prices={...c.prices};
   for(const k of ['takeaway','delivery','offer'])if(active.includes(k)){if(f.get(k))prices[k]=amount(f.get(k))/100;else delete prices[k];}
   const catalogue=normalize({menus:active,course:active.includes('executive')?Number(f.get('course')):(c.course??1),prices,paused:!f.has('available'),allergens:f.get('allergens'),photo});
   const price=amount(f.get('base')||'0')/100;
   if(!Number.isFinite(price))throw Error();
   await save({title:f.get('title').trim(),description:f.get('description').trim(),category,price,catalogue,
     points_required:active.includes('bonus')?Number(f.get('points')||0):(item.points_required||0),...(outside?takeawayData(e.currentTarget):{takeaway_group:item.takeaway_group||"other",alcoholic:!!item.alcoholic})},item.id);
   close();
  }catch{alert(copy[lang][8])}finally{lock(false)}
 }
 return <form className="card-box stack product-editor" onSubmit={submit}>
  <div className="row-between"><strong>{item.id?ui.editH:w[8]}</strong><button type="button" className="btn-role" onClick={close}>✕</button></div>
  <input name="title" type="text" required maxLength={250} placeholder={ui.name} defaultValue={item.title}/>
  <input name="description" type="text" placeholder={ui.desc} defaultValue={item.description}/>
  <label>{w[10]} €<input name="base" type="text" inputMode="decimal" required defaultValue={item.price}/></label>
  <strong>{w[9]}</strong><small>{eText[3]}</small>
  <div className="product-tabs">{channels.map((k,i)=><button type="button" key={k} aria-pressed={active.includes(k)} onClick={()=>set(active.includes(k)?active.filter(m=>m!==k):[...active,k])}>{active.includes(k)?'✓ ':''}{w[i]}</button>)}</div>
  <label style={{display:active.includes('room')?undefined:'none'}}>{eText[0]}<select name="category" value={category} onChange={e=>select(e.target.value)}>
   {Object.keys(cats).filter(k=>!['takeaway','bonus','offer'].includes(k)).map(k=><option value={k} key={k}>{cats[k][lang]}</option>)}
  </select></label>
  <fieldset className="stack" style={{display:outside?undefined:'none'}} disabled={!outside}><strong>{eText[1]}</strong><TakeawayFields items={items} lang={lang} item={item}/></fieldset>
  {['takeaway','delivery','offer'].map(k=><label key={k} style={{display:active.includes(k)?undefined:'none'}}>{w[channels.indexOf(k)]} €<input name={k} inputMode="decimal" placeholder={w[22]} defaultValue={c.prices?.[k]}/></label>)}
  <label style={{display:active.includes('bonus')?undefined:'none'}}>{w[11]}<input name="points" type="number" disabled={!active.includes('bonus')} min="1" required defaultValue={item.points_required||''}/></label>
  <label style={{display:active.includes('executive')?undefined:'none'}}>{eText[2]}<select name="course" defaultValue={c.course??1}>{[ui.starters,ui.mains,ui.drink,w[16]].map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
  <label>{w[12]}<input name="allergens" maxLength={500} defaultValue={c.allergens}/></label>
  <label>{w[13]}<input type="file" accept="image/*" disabled={busy} onChange={async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return;lock(true);
   try{pic(await compressDishPhoto(file))}catch{alert(photoUi[3])}finally{lock(false)}
  }}/><small>{photoUi[2]}</small></label>
  {photo&&<button type="button" disabled={busy} onClick={()=>pic('')}><img src={photo} width="70" alt=""/> {photoUi[4]} ✕</button>}
  <label className="alcohol-check"><input name="available" type="checkbox" defaultChecked={!c.paused}/>{w[14]}</label>
  <button type="submit" className="btn-dark" disabled={busy||!active.length}>{ui.savePub}</button>
 </form>
}
export function Catalogue({restId,reloadItems,lang,ui,cats,lunchTitle}){
 const w=words(lang);
 const [items,set]=useState([]),[edit,open]=useState(null),[filter,show]=useState(''),[search,find]=useState('');
 const lunch=items.find(i=>i.category==='lunch_today');
 const products=items.filter(i=>i.category!=='lunch_today');
 const visible=products.filter(i=>(!filter||menus(i).includes(filter))&&[i.title,i.description].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 async function load(){
  const {data}=await supabase.from('items').select('*').eq('restaurant_id',restId).order('created_at',{ascending:false});
  if(data)set(data);
 }
 useEffect(()=>{load()},[restId]);
 async function save(row,id){
  const db=supabase.from('items');
  const {error}=await(id?db.update(row).eq('id',id):db.insert([{...row,restaurant_id:restId}]));
  if(error)throw Error();
  await load();await reloadItems?.();
 }
 async function publish(e){
  e.preventDefault();
  const f=new FormData(e.currentTarget);
  const row={category:'lunch_today',title:lunchTitle,price:amount(f.get('price'))/100,points_required:0,
   description:[0,1,2,3].map(n=>f.get('part'+n).trim()).join(' | ')};
  if(!executive([...products,row])||!Number.isFinite(row.price))return alert(copy[lang][8]);
  try{await save(row,lunch?.id)}catch{alert(copy[lang][8])}
 }
 function start(item){open(item);window.scrollTo(0,0)}
 async function remove(i){
  if(!confirm(w[23]))return;
  const {error}=await supabase.from('items').delete().eq('id',i.id);
  if(error)return alert(copy[lang][8]);
  await load();await reloadItems?.();
 }
 if(edit)return <Editor item={edit} items={products} cats={cats} lang={lang} ui={ui} save={save} close={()=>open(null)}/>;
 return <div className="stack catalogue">
  <button className="btn-dark" onClick={()=>start({category:'menu'})}>＋ {w[8]}</button>
  <details className="card-box"><summary>Executive {lunch&&' · '+euro(lunch.price,lang)}</summary>
   <form key={lunch?.id||'new'} className="stack" onSubmit={publish}>
    <input required inputMode="decimal" name="price" placeholder={ui.price} defaultValue={lunch?.price}/>
    {[ui.starters,ui.mains,ui.drink,w[16]].map((title,n)=><label key={n}>{title}
     <input name={'part'+n} defaultValue={lunch?.description?.split('|')[n]?.trim()}/>
     <small>{products.filter(i=>publishedHere(i,n)).map(i=>i.title).join(' · ')}</small>
    </label>)}
    <button className="btn-dark">{ui.saveLunch}</button>
    {lunch&&<button type="button" className="btn-role" onClick={()=>remove(lunch)}>✕ Executive</button>}
   </form>
  </details>
  <input type="search" placeholder={w[7]} value={search} onChange={e=>find(e.target.value)}/>
  <div className="product-tabs">{['',...channels].map(k=><button key={k} aria-pressed={filter===k} onClick={()=>show(k)}>{k?w[channels.indexOf(k)]:w[6]}</button>)}</div>
  <strong>{visible.length} / {products.length}</strong>
  {visible.map(i=><article className="card-box stack menu-group" key={i.id}>
   <strong>{i.title} · {euro(i.price,lang)}</strong>
   <small>{menus(i).map(k=>w[channels.indexOf(k)]).join(' · ')} {i.takeaway_group!=='other'&&groupName(i.takeaway_group,lang)}</small>
   <div className="row-between"><button className="btn-role" onClick={()=>start(i)}>{ui.editH}</button>
    <button className={i.catalogue?.paused?'btn-role':'btn-dark'} onClick={async()=>{
      try{await save({...i,catalogue:{...(i.catalogue||{menus:menus(i),course:1,prices:{},photo:'',allergens:''}),paused:!i.catalogue?.paused},
       category:['takeaway','offer','bonus'].includes(i.category)?'menu':i.category},i.id)}catch{alert(copy[lang][8])}
    }}>{i.catalogue?.paused?w[15]:w[14]}</button>
    <button className="btn-role" aria-label={w[23]} onClick={()=>remove(i)}>✕</button>
   </div>
  </article>)}
 </div>
}
function publishedHere(i,n){return menus(i).includes('executive')&&!i.catalogue.paused&&i.catalogue.course===n}

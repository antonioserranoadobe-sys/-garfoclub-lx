'use client';
import {useState} from 'react';
import {groups,alcoholic} from './takeaway.mjs';

const names={
 it:['Altro','Bevande analcoliche','Birra','Vino','Altri alcolici','Pizza e pinsa romana','Fritti e sfiziosità','Hamburger','Dolci'],
 en:['Other','Soft drinks','Beer','Wine','Other alcohol','Pizza and Roman pinsa','Fried snacks & bites','Burgers','Desserts'],
 pt:['Outros','Bebidas sem álcool','Cerveja','Vinho','Outras bebidas alcoólicas','Pizza e pinsa romana','Fritos e petiscos','Hambúrgueres','Sobremesas'],
 es:['Otros','Bebidas sin alcohol','Cerveza','Vino','Otras bebidas alcohólicas','Pizza y pinsa romana','Fritos y aperitivos','Hamburguesas','Postres'],
 fr:['Autres','Boissons sans alcool','Bière','Vin','Autres alcools','Pizza et pinsa romaine','Fritures et en-cas','Burgers','Desserts'],
 de:['Sonstiges','Alkoholfreie Getränke','Bier','Wein','Weitere alkoholische Getränke','Pizza und römische Pinsa','Frittiertes und Snacks','Burger','Desserts'],
 pl:['Inne','Napoje bezalkoholowe','Piwo','Wino','Inne alkohole','Pizza i pinsa rzymska','Przekąski smażone','Burgery','Desery']
};
export const terms={
 it:['Categoria','Nuova categoria','Contiene alcol','Consegna di alcolici','Abilita nella fascia oraria','Dalle','Fino alle (escluse)','Fuso del locale','Alcolici non consegnabili in questa fascia. Rimuovili per continuare.','Verifica norme locali ed età alla consegna.','Salvato','Scegli due orari diversi'],
 en:['Category','New category','Contains alcohol','Alcohol delivery','Enable during these hours','From','Until (exclusive)','Venue time zone','Alcohol cannot be delivered at this time. Remove it to proceed.','Check local rules and age on delivery.','Saved','Choose different times'],
 pt:['Categoria','Nova categoria','Contém álcool','Entrega de bebidas alcoólicas','Ativar neste horário','Das','Até às (exclusive)','Fuso horário do restaurante','Álcool indisponível neste horário. Retire-o para continuar.','Verifique as regras locais e a idade na entrega.','Guardado','Escolha horas diferentes'],
 es:['Categoría','Nueva categoría','Contiene alcohol','Entrega de alcohol','Activar en esta franja','Desde','Hasta (excluida)','Zona horaria del local','No se puede entregar alcohol a esta hora. Retíralo para continuar.','Verifica la normativa local y la edad en la entrega.','Guardado','Elige horas diferentes'],
 fr:['Catégorie','Nouvelle catégorie','Contient de l’alcool','Livraison d’alcool','Activer sur ce créneau','De','À (heure exclue)','Fuseau du restaurant','Livraison d’alcool indisponible. Retirez les alcools pour continuer.','Vérifiez les règles locales et l’âge à la livraison.','Enregistré','Choisissez deux heures différentes'],
 de:['Kategorie','Neue Kategorie','Enthält Alkohol','Alkohollieferung','Im Zeitfenster aktivieren','Von','Bis (exklusiv)','Zeitzone des Lokals','Alkohol kann jetzt nicht geliefert werden. Bitte entfernen.','Lokale Vorschriften und Alter bei Lieferung prüfen.','Gespeichert','Verschiedene Zeiten wählen'],
 pl:['Kategoria','Nowa kategoria','Zawiera alkohol','Dostawa alkoholu','Włącz w tych godzinach','Od','Do (bez tej godziny)','Strefa czasowa lokalu','Dostawa alkoholu niedostępna. Usuń alkohol, aby kontynuować.','Sprawdź lokalne przepisy i wiek przy dostawie.','Zapisano','Wybierz różne godziny']
};
export function groupName(key,lang){
 return key?.startsWith('custom:')?key.slice(7):names[lang][groups.indexOf(key)]||names[lang][0];
}
export function TakeawayFields({items,lang,item}){
 const t=terms[lang];
 const [key,set]=useState(item?.takeaway_group||'other');
 const custom=[...new Set(items.map(i=>i.takeaway_group).filter(k=>k?.startsWith('custom:')))];
 return <>
   <label>{t[0]}<select name="group" value={key} onChange={e=>set(e.target.value)}>
    {[...groups,...custom].map(k=><option key={k} value={k}>{groupName(k,lang)}</option>)}
    <option value="new">+ {t[1]}</option>
   </select></label>
   {key==='new' && <input name="custom" required maxLength={60} pattern=".*\S.*" placeholder={t[1]}/>}
   <label className="alcohol-check"><input key={key} type="checkbox" name="alcohol" disabled={alcoholic(key)}
     defaultChecked={alcoholic(key)||!!item?.alcoholic}/>{t[2]}</label>
 </>;
}
export function takeawayData(form){
 const values=new FormData(form);
 const key=values.get('group');
 return {takeaway_group:key==='new'?'custom:'+values.get('custom').trim():key,alcoholic:alcoholic(key)||values.has('alcohol')};
}
export function AlcoholWindow({s,lang,busy,save,submitLabel}){
 const t=terms[lang];
 const [enabled,toggle]=useState(!!s.alcohol_start);
 const [message,set]=useState(null);
 async function submit(e){
   e.preventDefault();
   const form=new FormData(e.currentTarget);
   const start=form.get('start'),end=form.get('end');
   if(enabled && start===end)return set(11);
   const ok=await save('alcohol',{start,end,zone:form.get('zone')});
   set(ok?10:null);
 }
 return <details className="delivery-settings alcohol-hours">
   <summary>{t[3]} · {s.alcohol_start?s.alcohol_start+' – '+s.alcohol_end+' '+s.alcohol_zone:'OFF'}</summary>
   <form onSubmit={submit} className="stack" onChange={()=>set(null)}>
     <label className="alcohol-check"><input type="checkbox" checked={enabled} onChange={e=>toggle(e.target.checked)}/>{t[4]}</label>
     <label>{t[7]}<select name="zone" required defaultValue={s.alcohol_zone||Intl.DateTimeFormat().resolvedOptions().timeZone}>
       {['UTC',...Intl.supportedValuesOf('timeZone')].map(z=><option key={z}>{z}</option>)}
     </select></label>
     {enabled && <><label>{t[5]}<input type="time" required name="start" defaultValue={s.alcohol_start||''}/></label>
     <label>{t[6]}<input type="time" required name="end" defaultValue={s.alcohol_end||''}/></label></>}
     <small>{t[9]}</small>
     <button className="btn-dark" disabled={busy}>{submitLabel}</button>
     {message && <span role="status">{t[message]}</span>}
   </form>
 </details>
}

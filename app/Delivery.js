'use client';
import {useState} from 'react';
import {amount,rules} from './delivery.mjs';
import {euro} from './format.mjs';

const labels={
 it:['Condizioni di consegna','Costo di consegna','Ordine minimo','Consegna gratuita da','CAP serviti','Separa i CAP con virgole. Usa * per un prefisso. Vuoto = tutte le zone.','CAP','Zona non servita','Mancano al minimo','Subtotale','Gratis','Salvato','Controlla importi e CAP. La soglia deve essere almeno pari al minimo.','Facoltativo'],
 en:['Delivery terms','Delivery fee','Minimum order','Free delivery from','Postal codes served','Separate codes with commas. Use * for a prefix. Blank = all areas.','Postal code','Outside delivery area','Still needed for minimum','Subtotal','Free','Saved','Check prices and codes. Threshold must meet the minimum.','Optional'],
 pt:['Condições de entrega','Taxa de entrega','Pedido mínimo','Entrega gratuita a partir de','Códigos postais abrangidos','Separe com vírgulas. Use * para um prefixo. Em branco = todas as zonas.','Código postal','Fora da zona de entrega','Falta para o mínimo','Subtotal','Grátis','Guardado','Verifique os valores e os códigos. O limite não pode ser inferior ao mínimo.','Opcional'],
 es:['Condiciones de entrega','Gastos de envío','Pedido mínimo','Envío gratis desde','Códigos postales admitidos','Sepáralos con comas. Usa * para un prefijo. En blanco = todas las zonas.','Código postal','Fuera de la zona de entrega','Falta para el mínimo','Subtotal','Gratis','Guardado','Revisa importes y códigos. El umbral debe alcanzar el mínimo.','Opcional'],
 fr:['Conditions de livraison','Frais de livraison','Commande minimale','Livraison offerte dès','Codes postaux desservis','Séparez par des virgules. Utilisez * pour un préfixe. Vide = toutes les zones.','Code postal','Zone non desservie','Manque pour le minimum','Sous-total','Offerte','Enregistré','Vérifiez les montants et les codes. Le seuil doit atteindre le minimum.','Facultatif'],
 de:['Lieferbedingungen','Lieferkosten','Mindestbestellwert','Kostenlose Lieferung ab','Belieferte Postleitzahlen','Mit Kommas trennen. * für Präfixe. Leer = alle Gebiete.','Postleitzahl','Außerhalb des Liefergebiets','Zum Mindestwert fehlen','Zwischensumme','Kostenlos','Gespeichert','Beträge und PLZ prüfen. Die Schwelle muss den Mindestwert erreichen.','Optional'],
 pl:['Warunki dostawy','Koszt dostawy','Minimalna wartość','Darmowa dostawa od','Obsługiwane kody pocztowe','Oddziel przecinkami. Użyj * dla prefiksu. Puste = wszystkie strefy.','Kod pocztowy','Poza strefą dostawy','Brakuje do minimum','Suma częściowa','Bezpłatnie','Zapisano','Sprawdź kwoty i kody. Próg nie może być niższy niż minimum.','Opcjonalnie']
};
export function DeliveryForm({s,lang,busy,save,submitLabel}){
 const t=labels[lang];
 const [message,set]=useState('');
 async function submit(e){
   e.preventDefault();
   const values=new FormData(e.currentTarget);
   const payload=rules({delivery_fee:amount(values.get('fee')),delivery_minimum:amount(values.get('minimum')),
     delivery_free:values.get('free').trim()?amount(values.get('free')):null,delivery_zones:values.get('zones')});
   if(!payload)return set(12);
   set(await save('rules',payload)?11:'');
 }
 return <details className="delivery-settings">
   <summary>{t[0]}</summary>
   <form onSubmit={submit} className="stack" onChange={()=>set('')}>
    {['fee','minimum','free'].map((key,i)=>{
      const value=s['delivery_'+key];
      return <label key={key}>{t[i+1]} (€)
       <input name={key} inputMode="decimal" maxLength={8} required={i<2} disabled={busy}
         defaultValue={value==null?'':(value/100).toFixed(2)} placeholder={t[13]}/>
      </label>
    })}
    <label>{t[4]}<textarea name="zones" maxLength={3000} placeholder="1050*, 00100" defaultValue={s.delivery_zones} disabled={busy}/></label>
    <small>{t[5]}</small>
    <button className="btn-dark" disabled={busy}>{submitLabel}</button>
    <strong role="status">{message?t[message]:''}</strong>
   </form>
 </details>
}
export function Terms({lang,s}){
 const t=labels[lang];
 return <small style={{overflowWrap:'anywhere'}}>{t[1]} · {s.delivery_fee?euro(s.delivery_fee/100,lang):t[10]}
   {s.delivery_minimum>0 && <> · {t[2]} {euro(s.delivery_minimum/100,lang)}</>}
   {s.delivery_free!=null && <> · {t[3]} {euro(s.delivery_free/100,lang)}</>}
   {s.delivery_zones && <details><summary>{t[4]}</summary>{s.delivery_zones.split(',').join(', ')}</details>}
 </small>
}
export function Breakdown({lang,fee,total}){
 const t=labels[lang];
 return <div style={{fontSize:14}}>
  <div className="row-between">{t[9]}<span>{euro((total-fee)/100,lang)}</span></div>
  <div className="row-between">{t[1]}<span>{fee?euro(fee/100,lang):t[10]}</span></div>
 </div>
}
export function DeliveryReview({lang,s,cost,postal,update,busy}){
 const t=labels[lang];
 return <>
  {s.delivery_zones && <label>{t[6]}<input required value={postal} autoComplete="postal-code"
   disabled={busy} maxLength={16} onChange={e=>update(e.target.value)}/></label>}
  <div role="status" style={{color:'#ffd5ab'}}>
   {!cost.zoneOK && postal && <div>{t[7]}</div>}
   {cost.missing>0 && <div>{t[8]} · {euro(cost.missing/100,lang)}</div>}
   {cost.fee>0 && s.delivery_free!=null && <div>{t[3]} {euro(s.delivery_free/100,lang)}</div>}
  </div>
  <Breakdown lang={lang} fee={cost.fee} total={cost.total}/>
 </>
}

'use client';
import {useState,useEffect} from 'react';
import {CLIENT_PREFIXES,prefixForLanguage} from './prefixes';
import {registration} from './links.mjs';

const words={
 it:['Prefisso internazionale','Altro'],en:['Country code','Other'],pt:['Indicativo internacional','Outro'],
 es:['Prefijo internacional','Otro'],fr:['Indicatif international','Autre'],de:['Ländervorwahl','Andere'],pl:['Numer kierunkowy','Inny']
};
export default function VipPhone({lang,id,initialPhone="",onEdit}){
 const dial=CLIENT_PREFIXES.find(p=>initialPhone.startsWith('+'+p.code));
 const [prefix,setPrefix]=useState(dial?.code||prefixForLanguage(lang));
 const [value,setValue]=useState(dial?initialPhone.slice(dial.code.length+1):initialPhone);
 useEffect(()=>{if(!value.trim()&&!initialPhone)setPrefix(prefixForLanguage(lang));},[lang]);
 const [label,other]=words[lang];
 const phone=registration(lang).phonePlaceholder;
 const full=value.trim().replace(/^00/,'+');
 const international=full.startsWith('+');
 return <div className="phone-row">
   <select aria-label={label} value={international?'':prefix} onChange={e=>{
     onEdit?.();
     if(international)setValue('');
     setPrefix(e.target.value);
   }}>
     {CLIENT_PREFIXES.map(p=><option key={p.code} value={p.code}>{p.label}</option>)}
     <option value="">+ {other}</option>
   </select>
   <input id={id} type="tel" required aria-label={phone} maxLength={26}
     value={value} onChange={e=>{onEdit?.();setValue(e.target.value)}}
     name={id==='mobile'?'username':undefined} autoComplete={id==='mobile'?'username':prefix&&!international?'tel-national':'tel'}
     placeholder={prefix?phone:'+…'} />
   <input type="hidden" name="vipPhone" value={international?full:'+'+prefix+full}/>
 </div>;
}

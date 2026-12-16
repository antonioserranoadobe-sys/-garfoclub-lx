'use client';
import {useState} from 'react';
import {MessageCircle} from 'lucide-react';
import {action} from './db';
import {copy} from './links.mjs';

const words={
 it:['Scrivi su WhatsApp','Numero WhatsApp pubblico sulla Carta VIP','Inserisci il numero del locale con prefisso internazionale. Per rimuoverlo, svuota il campo e salva.','Salvato'],
 en:['Chat on WhatsApp','Public WhatsApp number on the VIP card','Enter the business number with country code. Clear and save to remove it.','Saved'],
 pt:['Enviar mensagem por WhatsApp','Número público de WhatsApp no cartão VIP','Indique o número do restaurante com indicativo internacional. Para remover, apague o número e guarde.','Guardado'],
 es:['Escribir por WhatsApp','Número público de WhatsApp en la tarjeta VIP','Introduce el número del local con prefijo internacional. Para quitarlo, borra el número y guarda.','Guardado'],
 fr:['Écrire sur WhatsApp','Numéro WhatsApp public sur la carte VIP','Saisissez le numéro du restaurant avec indicatif international. Pour le retirer, effacez le numéro et enregistrez.','Enregistré'],
 de:['Auf WhatsApp schreiben','Öffentliche WhatsApp-Nummer auf der VIP-Karte','Geben Sie die Nummer des Restaurants mit Ländervorwahl ein. Zum Entfernen das Feld leeren und speichern.','Gespeichert'],
 pl:['Napisz na WhatsApp','Publiczny numer WhatsApp na karcie VIP','Wpisz numer restauracji z numerem kierunkowym kraju. Aby go usunąć, wyczyść pole i zapisz.','Zapisano']
};

export function VipContact({number,lang}){
  if(!/^[1-9]\d{6,14}$/.test(number))return null;
  return <a className="vip-contact" href={'https://wa.me/'+number} target="_blank" rel="noopener noreferrer">
    <MessageCircle size={19} aria-hidden="true"/>{words[lang][0]}
  </a>;
}

export function VipSettings({restaurant,lang,onChange}){
  const [value,setValue]=useState(restaurant.public_whatsapp?'+'+restaurant.public_whatsapp:'');
  const [status,setStatus]=useState('');
  async function save(e){
    e.preventDefault();
    setStatus('busy');
    try {
      const {data}=await action('public_whatsapp',{number:value.trim(),rest:restaurant.id});
      if(!data)throw Error();
      onChange({...restaurant,public_whatsapp:data.number});
      setStatus('saved');
    }catch{setStatus('error')}
  }
  return <form className="card-box stack" onSubmit={save}>
    <label htmlFor="wa-public"><strong>{words[lang][1]}</strong></label>
    <p id="wa-info">{words[lang][2]}</p>
    <input id="wa-public" type="tel" autoComplete="off" placeholder="+…" aria-describedby="wa-info"
      pattern="[+]?[1-9][0-9 ]{6,25}" maxLength={28} value={value} disabled={status==='busy'}
      onChange={e=>{setValue(e.target.value);setStatus('')}}/>
    <button className="btn-dark" disabled={status==='busy'}>{copy[lang][4]}</button>
    <span role="status">{status==='saved'?words[lang][3]:status==='error'?copy[lang][8]:''}</span>
  </form>;
}

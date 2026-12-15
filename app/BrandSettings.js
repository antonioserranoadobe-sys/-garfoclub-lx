'use client';
import {useState} from 'react';
import {action} from './db';
import {copy} from './links.mjs';

export default function BrandSettings({restaurant,lang,onChange}) {
  const [logo,setLogo]=useState(restaurant.logo);
  const [color,setColor]=useState(restaurant.color||'#355245');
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
  return <section className="card-box stack">
    <strong>{restaurant.plan==='pro'?'TheYep PRO':'White Label'} · {Date.parse(restaurant.until)>Date.now()?words[5]:words[6]} {new Date(restaurant.until).toLocaleDateString(lang)}</strong>
    {restaurant.white && <details>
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

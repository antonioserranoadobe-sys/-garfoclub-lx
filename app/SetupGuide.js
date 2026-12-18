'use client';
import {setupGuide} from './setupGuide.mjs';
import {restaurantLinks} from './links.mjs';
import {CheckCircle2,ChevronRight,ExternalLink,QrCode} from 'lucide-react';

export default function SetupGuide({venue,items,lang,setTab}){
 const guide=setupGuide(venue,items,lang);
 if(!guide)return null;
 const {tableUrl}=restaurantLinks(process.env.THEYEP_PUBLIC_ORIGIN || (typeof window==='undefined'?'https://localhost':window.location.origin),venue.id,'',venue.white);
 function open(key){
   if(key==='brand'||key==='team'){
     const panel=document.querySelector(key==='team'?'details[data-team]':'details[data-brand]');
     if(!panel)return;
     panel.open=true;
     panel.querySelector('summary')?.focus({preventScroll:true});
     panel.scrollIntoView({block:'center'});
     return;
   }
   setTab(key);
   window.scrollTo(0,0);
 }
 const row={display:'flex',alignItems:'center',gap:10,textAlign:'left',padding:12,
   borderRadius:14,background:'#EEF3EF',color:'#254438',width:'100%',minHeight:48,whiteSpace:'normal'};
 return <details className="card-box" data-guide>
   <summary style={{fontWeight:700,cursor:'pointer'}}>{guide.title}</summary>
   <div className="stack" style={{marginTop:12}}>
     {guide.steps.map(step=><button type="button" key={step.key} style={row}
       data-step={step.key} data-done={step.done} onClick={()=>open(step.key)}>
       {step.done && <CheckCircle2 size={18} aria-hidden="true"/>}
       <span style={{flex:1}}><strong>{step.title}</strong><br/><small>{step.status}</small></span>
       <ChevronRight size={18} aria-hidden="true"/>
     </button>)}
     <button type="button" style={row} onClick={()=>open('qr')}><QrCode size={18}/>{guide.qr}</button>
     <a href={tableUrl} target="_blank" rel="noopener noreferrer" className="btn-dark"
       style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,textAlign:'center'}}>
       <ExternalLink size={16}/>{guide.preview}
     </a>
   </div>
 </details>;
}

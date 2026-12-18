'use client';
import {pilotText} from './pilot.mjs';
export default function PilotFields({value,onChange,lang}){
 const w=pilotText(lang);
 return <div className="stack">{['company','tax','address','country'].map((key,i)=>
 <label key={key}>{w[i]}<input value={value[key]||''} required={key!=='tax'} maxLength={[160,40,250,80][i]} autoComplete={['organization','off','street-address','country-name'][i]} onChange={e=>onChange({...value,[key]:e.target.value})}/></label>)}</div>;
}

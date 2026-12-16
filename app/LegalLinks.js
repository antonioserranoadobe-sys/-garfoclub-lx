import {legalLinks} from './legal.mjs';
export function LegalLinks({lang}){
  const links=legalLinks(lang,process.env.NEXT_PUBLIC_PRIVACY_URL,process.env.NEXT_PUBLIC_TERMS_URL);
  if(!links.length)return null;
  return <div style={{display:'flex',flexWrap:'wrap',gap:16,fontSize:14}}>
    {links.map(({url,label})=><a key={label} href={url} target="_blank" rel="noopener noreferrer" style={{color:'inherit',textDecoration:'underline',paddingBlock:10}}>{label}</a>)}
  </div>;
}

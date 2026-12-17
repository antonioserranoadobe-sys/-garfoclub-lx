import {words} from './Catalogue';
export function RouteLink({origin,address,postal,lang}){
 if(!origin||!address?.trim())return null;
 const query=new URLSearchParams({api:'1',origin,destination:[address.trim(),postal].filter(Boolean).join(', '),travelmode:'driving'});
 return <a style={{color:'inherit',textDecoration:'underline',paddingBlock:10}} href={'https://www.google.com/maps/dir/?'+query} target="_blank" rel="noreferrer">{words(lang)[20]} ↗</a>
}

const regions={it:'it-IT',pt:'pt-PT',de:'de-DE',fr:'fr-FR',en:'en-GB',es:'es-ES',pl:'pl-PL'};
const prices=new Map();
export function euro(value,lang){
  const locale=regions[lang]||regions.en;
  if(!prices.has(locale)) prices.set(locale,new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}));
  return prices.get(locale).format(Number(value));
}
export function orderTime(value,lang,includeDate=false){
  if(!value) return '';
  const date=new Date(value);
  if(Number.isNaN(date.getTime()))return '';
  return new Intl.DateTimeFormat(regions[lang]||regions.en,{
    ...(includeDate?{dateStyle:'short'}:{}),timeStyle:'short',hourCycle:'h23'
  }).format(date);
}

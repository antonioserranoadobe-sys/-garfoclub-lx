export function amount(value){
 const raw=String(value).trim().replace(',','.');
 if(!/^\d{1,5}(\.\d{1,2})?$/.test(raw))return NaN;
 return Math.round(Number(raw)*100);
}
export function normalizeCode(raw){
 return typeof raw==='string'?raw.trim().toUpperCase().replace(/[ -]/g,''):'';
}
export function rules(input){
 const {delivery_fee:fee,delivery_minimum:min,delivery_free:free,delivery_zones:zones}=input||{};
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=9999999;
 if(!valid(fee)||!valid(min)||(free!==null&&(!valid(free)||free<min))||
    typeof zones!=='string'||zones.length>3000)return null;
 const codes=zones.trim()?zones.split(/[,;\n]/).map(normalizeCode):[];
 if(codes.some(code=>!/^([A-Z0-9]{2,12}|[A-Z0-9]{2,11}\*)$/.test(code)))return null;
 return {delivery_fee:fee,delivery_minimum:min,delivery_free:free,delivery_zones:[...new Set(codes)].join(',')};
}
export function quote(settings,subtotal,postal){
 const code=normalizeCode(postal);
 const {delivery_fee,delivery_minimum,delivery_free,delivery_zones}=settings;
 const zoneOK=!delivery_zones||(/^[A-Z0-9]{2,12}$/.test(code)&&delivery_zones.split(',').some(z=>
   z.endsWith('*')?code.startsWith(z.slice(0,-1))&&code.length>=z.length:z===code));
 const fee=delivery_free!=null && subtotal>=delivery_free?0:delivery_fee;
 const missing=Math.max(0,delivery_minimum-subtotal);
 return {fee,total:subtotal+fee,zoneOK,missing,ok:zoneOK&&!missing};
}

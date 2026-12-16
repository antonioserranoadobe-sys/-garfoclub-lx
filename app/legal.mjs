const labels={
  it:['Informativa sulla privacy',"Condizioni d’uso"],
  en:['Privacy notice','Terms of use'],
  pt:['Política de privacidade','Termos de utilização'],
  fr:['Politique de confidentialité',"Conditions d’utilisation"],
  es:['Política de privacidad','Condiciones de uso'],
  de:['Datenschutzhinweise','Nutzungsbedingungen'],
  pl:['Polityka prywatności','Warunki korzystania']
};
export function legalLinks(lang,privacy,terms){
  const words=Object.hasOwn(labels,lang)?labels[lang]:labels.en;
  return [privacy,terms].flatMap((raw,i)=>{
    try{
      const url=new URL(raw);
      if(url.protocol!=='https:' || url.username || url.password)return [];
      return [{url:url.href,label:words[i]}];
    }catch{return []}
  });
}

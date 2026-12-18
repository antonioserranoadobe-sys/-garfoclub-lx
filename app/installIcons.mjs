export function logoVersion(logo) {
  let hash=2166136261;
  for(let i=0;i<logo.length;i++)hash=Math.imul(hash^logo.charCodeAt(i),16777619);
  return (hash>>>0).toString(36);
}
export function installIcon(size, customRestaurantId = null, logo = null) {
  if (![180, 192, 512].includes(size)) throw new Error('Unsupported icon size');
  return customRestaurantId
    ? '/api/manifest/icon?size=' + size + '&r=' + encodeURIComponent(customRestaurantId)+(logo?'&v='+logoVersion(logo):'')
    : size === 180 ? '/apple-touch-icon.png' : '/icons/theyep-' + size + '.png';
}

export function manifestIcons(brand) {
  return [192, 512].map(size => ({
    src: installIcon(size, brand.white && brand.logo ? brand.id : null, brand.white?brand.logo:null),
    type: 'image/png',
    sizes: size + 'x' + size,
  }));
}

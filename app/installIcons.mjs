export function installIcon(size, customRestaurantId = null) {
  if (![180, 192, 512].includes(size)) throw new Error('Unsupported icon size');
  return customRestaurantId
    ? '/api/manifest/icon?size=' + size + '&r=' + encodeURIComponent(customRestaurantId)
    : size === 180 ? '/apple-touch-icon.png' : '/icons/theyep-' + size + '.png';
}

export function manifestIcons(brand) {
  return [192, 512].map(size => ({
    src: installIcon(size, brand.white && brand.logo ? brand.id : null),
    type: 'image/png',
    sizes: size + 'x' + size,
  }));
}

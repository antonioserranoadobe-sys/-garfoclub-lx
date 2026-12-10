export const LUNCH_NAMES = {
  en: 'Executive Lunch Menu',
  pt: 'Menu Almoço Executivo',
  it: 'Menu Pranzo (Executive)',
  es: 'Menú Ejecutivo (Almuerzo)',
  fr: 'Menu Déjeuner (Exécutif)',
  de: 'Mittagsmenü (Executive)',
  pl: 'Menu Obiadowe (Executive)'
};

export const EXTRA_CATS = {
  en: {
    secondi_carne: '🥩 Meat Main Courses',
    secondi_pesce: '🐟 Fish Main Courses',
    secondi_veg: '🥦 Vegetarian Main Courses',
    birre: '🍺 Beers',
    liquori: '🥃 Liqueurs',
    amari: '🌿 Herbal Bitters',
    superalcolici: '🍸 Spirits'
  },
  pt: {
    secondi_carne: '🥩 Pratos de Carne',
    secondi_pesce: '🐟 Pratos de Peixe',
    secondi_veg: '🥦 Pratos Vegetarianos',
    birre: '🍺 Cervejas',
    liquori: '🥃 Licores',
    amari: '🌿 Amargos',
    superalcolici: '🍸 Destilados'
  },
  it: {
    secondi_carne: '🥩 Secondi Piatti di Carne',
    secondi_pesce: '🐟 Secondi Piatti di Pesce',
    secondi_veg: '🥦 Secondi Piatti Vegetariani',
    birre: '🍺 Birre',
    liquori: '🥃 Liquori',
    amari: '🌿 Amari',
    superalcolici: '🍸 Superalcolici'
  },
  es: {
    secondi_carne: '🥩 Segundos de Carne',
    secondi_pesce: '🐟 Segundos de Pescado',
    secondi_veg: '🥦 Segundos Vegetarianos',
    birre: '🍺 Cervezas',
    liquori: '🥃 Licores',
    amari: '🌿 Amargos',
    superalcolici: '🍸 Destilados'
  },
  fr: {
    secondi_carne: '🥩 Plats de Viande',
    secondi_pesce: '🐟 Plats de Poisson',
    secondi_veg: '🥦 Plats Végétariens',
    birre: '🍺 Bières',
    liquori: '🥃 Liqueurs',
    amari: '🌿 Amers',
    superalcolici: '🍸 Spiritueux'
  },
  de: {
    secondi_carne: '🥩 Fleischgerichte',
    secondi_pesce: '🐟 Fischgerichte',
    secondi_veg: '🥦 Vegetarische Gerichte',
    birre: '🍺 Biere',
    liquori: '🥃 Liköre',
    amari: '🌿 Bitterliköre',
    superalcolici: '🍸 Spirituosen'
  },
  pl: {
    secondi_carne: '🥩 Dania Mięsne',
    secondi_pesce: '🐟 Dania Rybne',
    secondi_veg: '🥦 Dania Wegetariańskie',
    birre: '🍺 Piwa',
    liquori: '🥃 Likiery',
    amari: '🌿 Gorzkie Likiery',
    superalcolici: '🍸 Alkohole Mocne'
  }
};

export const FULL_CAT_KEYS = [
  'aperitivo', 'entradas', 'primi',
  'secondi_carne', 'secondi_pesce', 'secondi_veg', 'secondi',
  'contorni', 'dessert',
  'vino_bianco', 'vino_rosso',
  'birre', 'liquori', 'amari', 'superalcolici',
  'bibite', 'dinner', 'menu'
];

export const getCatLabel = (key, lang = 'en', fallback = '') => {
  const l = EXTRA_CATS[lang] || EXTRA_CATS.en;
  return l[key] || fallback;
};

export const formatDishTitle = (title, category, lang = 'en') => {
  if (category === 'lunch_today' || title === 'Menu Almoço Executivo') {
    return LUNCH_NAMES[lang] || LUNCH_NAMES.en;
  }
  return title;
};

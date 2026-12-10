// Importa la configurazione appena creata in app/menuConfig.js
import { FULL_CAT_KEYS, getCatLabel } from './menuConfig';

// Genera la lista completa delle categorie traducendo i nuovi gruppi
const buildMenuCategories = (t, lang) => {
  return FULL_CAT_KEYS.map(key => ({ key, label: getCatLabel(key, lang, t[key] || key) }));
};

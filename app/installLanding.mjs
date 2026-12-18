import {installIcon,manifestUrl} from './installIcons.mjs';
const COPY={
 pt:['Instalar no ecrã principal','Toque em Partilhar e depois em Adicionar ao ecrã principal.','Abrir restaurante'],
 it:['Installa sulla schermata Home','Tocca Condividi e poi Aggiungi a Home.','Apri ristorante'],
 en:['Install on your Home Screen','Tap Share and then Add to Home Screen.','Open restaurant'],
 es:['Instalar en la pantalla de inicio','Toca Compartir y después Añadir a pantalla de inicio.','Abrir restaurante'],
 fr:['Installer sur l’écran d’accueil','Touchez Partager puis Sur l’écran d’accueil.','Ouvrir le restaurant'],
 de:['Zum Home-Bildschirm hinzufügen','Tippe auf Teilen und dann Zum Home-Bildschirm.','Restaurant öffnen'],
 pl:['Dodaj do ekranu początkowego','Dotknij Udostępnij, a następnie Dodaj do ekranu początkowego.','Otwórz restaurację']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function installLanding(brand,language='en'){
 const lang=Object.hasOwn(COPY,language)?language:'en';
 const [title,instructions,open]=COPY[lang];
 const name=brand.white?brand.name:'TheYep';
 const path='/r/'+encodeURIComponent(brand.id);
 const icon=installIcon(512,brand.white&&brand.logo?brand.id:null,brand.logo);
 // In this alternate install flow the web manifest is the only declared icon
 // source. Do not mount React, redirect Safari, or set apple-touch-icon.
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(name)+'</title><link rel="manifest" href="'+esc(manifestUrl(brand))+'"><meta name="theme-color" content="#355245"><style>body{margin:0;padding:40px 24px;background:#F6F7F4;color:#1C2420;text-align:center;font:17px system-ui}img{border-radius:24px;width:144px;height:144px;object-fit:contain}a{display:inline-block;background:#355245;color:white;padding:13px 24px;border-radius:12px;text-decoration:none;font-weight:700}</style></head><body><main><img src="'+esc(icon)+'" alt="'+esc(name)+'"><h1>'+esc(name)+'</h1><h2>'+esc(title)+'</h2><p>'+esc(instructions)+'</p><a href="'+esc(path)+'">'+esc(open)+'</a></main><script>if(navigator.standalone===true||matchMedia("(display-mode: standalone)").matches)location.replace('+JSON.stringify(path)+');</script></body></html>';
}

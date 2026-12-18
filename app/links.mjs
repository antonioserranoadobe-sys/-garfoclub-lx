export function whatsapp(raw,text) {
  let number=String(raw||'').trim().replace(/[\s().-]/g,'');
  if(/^[92]\d{8}$/.test(number)) number='351'+number;
  number=number.replace(/^(\+|00)/,'');
  if(!/^[1-9]\d{6,14}$/.test(number) || !text?.trim()) return null;
  return 'https://wa.me/'+number+'?text='+encodeURIComponent(text.trim());
}
export function restaurantLinks(origin,id,table,white) {
  const guest=new URL(white?'/r/'+encodeURIComponent(id)+(table.trim()?'':'/install'):'/',origin);
  if(!white) guest.searchParams.set('r',id);
  if(table.trim()) guest.searchParams.set('tavolo',table.trim());
  const staff=new URL('/',origin);
  staff.searchParams.set('r',id);
  staff.searchParams.set('staff','1');
  return {tableUrl:guest.href,staffUrl:staff.href};
}
export const copy={
  en:['Table','Switch camera','Enter QR code','Allow camera access or type the code','Save','Valid until','Expired','Sign in','Unable to complete this action','Your daily draw is unavailable','Upload logo (PNG/JPEG, max 90 KB)','Sign out'],
  pt:['Mesa','Mudar câmara','Inserir código QR','Autorize a câmara ou escreva o código','Guardar','Válido até','Expirado','Entrar','Não foi possível concluir a operação','Sorteio diário indisponível','Carregar logótipo (PNG/JPEG, máx. 90 KB)','Sair'],
  it:['Tavolo','Cambia fotocamera','Inserisci codice QR','Consenti la fotocamera o digita il codice','Salva','Valido fino al','Scaduto','Accedi','Operazione non riuscita','Estrazione giornaliera non disponibile','Carica logo (PNG/JPEG, max 90 KB)','Esci'],
  es:['Mesa','Cambiar cámara','Introducir código QR','Permite el acceso a la cámara o escribe el código','Guardar','Válido hasta','Caducado','Entrar','No se pudo completar la operación','Sorteo diario no disponible','Subir logotipo (PNG/JPEG, máx. 90 KB)','Salir'],
  fr:['Table','Changer de caméra','Saisir le code QR','Autorisez la caméra ou saisissez le code','Enregistrer','Valable jusqu’au','Expiré','Se connecter','Opération impossible','Tirage quotidien indisponible','Importer le logo (PNG/JPEG, 90 Ko max.)','Déconnexion'],
  de:['Tisch','Kamera wechseln','QR-Code eingeben','Kamera erlauben oder Code eingeben','Speichern','Gültig bis','Abgelaufen','Anmelden','Vorgang fehlgeschlagen','Tagesziehung nicht verfügbar','Logo hochladen (PNG/JPEG, max. 90 KB)','Abmelden'],
  pl:['Stolik','Zmień aparat','Wpisz kod QR','Zezwól na dostęp do aparatu lub wpisz kod','Zapisz','Ważny do','Wygasł','Zaloguj się','Operacja nie powiodła się','Losowanie dzienne niedostępne','Dodaj logo (PNG/JPEG, maks. 90 KB)','Wyloguj się']
};
const forms={
  pt:['Telefone','Confirmar email','Os emails não coincidem','Palavra-passe (mín. 8 caracteres)','Voltar à ementa','Cartão VIP gratuito','Acumule pontos e ganhe almoços.','A ativar…','Palavra-passe do restaurante'],
  it:['Telefono','Conferma email','Le email non coincidono','Password (min. 8 caratteri)','Torna al menu','Carta VIP gratuita','Accumula punti e guadagna pranzi gratuiti.','Attivazione…','Password ristoratore'],
  en:['Phone','Confirm email','Emails do not match','Password (min. 8 characters)','Back to menu','Free VIP card','Collect points and earn free lunches.','Activating…','Restaurant password'],
  es:['Teléfono','Confirmar correo','Los correos no coinciden','Contraseña (mín. 8 caracteres)','Volver al menú','Tarjeta VIP gratuita','Acumula puntos y consigue almuerzos gratis.','Activando…','Contraseña del restaurante'],
  fr:['Téléphone','Confirmer l’e-mail','Les adresses ne correspondent pas','Mot de passe (8 caractères min.)','Retour au menu','Carte VIP gratuite','Cumulez des points et gagnez des déjeuners.','Activation…','Mot de passe du restaurant'],
  de:['Telefon','E-Mail bestätigen','E-Mail-Adressen stimmen nicht überein','Passwort (mind. 8 Zeichen)','Zurück zur Speisekarte','Kostenlose VIP-Karte','Punkte sammeln und Gratis-Mittagessen erhalten.','Aktivierung…','Restaurantpasswort'],
  pl:['Telefon','Potwierdź e-mail','Adresy e-mail nie są zgodne','Hasło (min. 8 znaków)','Wróć do menu','Bezpłatna karta VIP','Zbieraj punkty i zdobywaj darmowe obiady.','Aktywacja…','Hasło restauracji']
};
export function registration(lang) {
  const [phonePlaceholder,emailConfirmPlaceholder,emailMismatch,pwdPlaceholder,backToMenu,vipBannerTitle,vipBannerSub,loading,merchantPassword]=forms[lang];
  return {phonePlaceholder,emailConfirmPlaceholder,emailMismatch,pwdPlaceholder,backToMenu,vipBannerTitle,vipBannerSub,loading,merchantPassword};
}

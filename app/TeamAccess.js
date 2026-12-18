'use client';
import {useState} from 'react';
import {action} from './db';

const text={
 it:['Accesso collaboratori','Password del titolare','Genera codice','Sostituisci codice','Revoca accesso','Apri il QR cassa e inserisci il codice collaboratori.','Se hai condiviso la password del titolare, cambiala prima. Un nuovo codice disconnette tutta la squadra.','Copia ora il codice e condividilo solo con la squadra. Non potrai rivederlo.','Accesso revocato','Verifica la password e riprova.','Nascondi codice'],
 en:['Staff access','Owner password','Generate code','Replace code','Revoke access','Open the cashier QR and enter the staff code.','Change any shared owner password first. A new code signs out all staff.','Copy the code now and share it only with staff. It is shown once.','Access revoked','Check your password and retry.','Hide code'],
 pt:['Acesso da equipa','Palavra-passe do titular','Gerar código','Substituir código','Revogar acesso','Abra o QR da caixa e introduza o código da equipa.','Se partilhou a palavra-passe do titular, altere-a primeiro. Um novo código termina todas as sessões da equipa.','Copie o código agora e partilhe-o apenas com a equipa. Só aparece uma vez.','Acesso revogado','Verifique a palavra-passe e tente novamente.','Ocultar código'],
 es:['Acceso del personal','Contraseña del titular','Generar código','Sustituir código','Revocar acceso','Abre el QR de caja e introduce el código del personal.','Si compartiste la contraseña del titular, cámbiala antes. Un nuevo código cierra todas las sesiones del personal.','Copia el código ahora y compártelo solo con el personal. Solo se muestra una vez.','Acceso revocado','Comprueba la contraseña e inténtalo de nuevo.','Ocultar código'],
 fr:['Accès du personnel','Mot de passe du titulaire','Créer un code','Remplacer le code','Révoquer l’accès','Ouvrez le QR de caisse et saisissez le code du personnel.','Changez d’abord tout mot de passe du titulaire partagé. Un nouveau code déconnecte toute l’équipe.','Copiez ce code maintenant et partagez-le uniquement avec votre équipe. Il ne sera affiché qu’une fois.','Accès révoqué','Vérifiez votre mot de passe et réessayez.','Masquer le code'],
 de:['Teamzugang','Inhaberpasswort','Code erstellen','Code ersetzen','Zugriff entziehen','Kassen-QR öffnen und Teamcode eingeben.','Geteiltes Inhaberpasswort zuerst ändern. Ein neuer Code meldet das ganze Team ab.','Code jetzt kopieren und nur mit dem Team teilen. Er wird nur einmal angezeigt.','Zugriff entzogen','Passwort prüfen und erneut versuchen.','Code ausblenden'],
 pl:['Dostęp personelu','Hasło właściciela','Utwórz kod','Zmień kod','Cofnij dostęp','Otwórz kod QR kasy i wpisz kod personelu.','Najpierw zmień udostępnione hasło właściciela. Nowy kod wyloguje cały personel.','Skopiuj kod teraz i przekaż wyłącznie personelowi. Jest widoczny tylko raz.','Dostęp cofnięty','Sprawdź hasło i spróbuj ponownie.','Ukryj kod']
};
export const teamText=lang=>text[lang]||text.en;

export function TeamAccess({restaurant,lang,onChange}){
 const t=teamText(lang);
 const [busy,setBusy]=useState(false);
 const [result,setResult]=useState(null);
 async function submit(event){
   event.preventDefault();
   const form=event.currentTarget;
   const operation=event.nativeEvent.submitter?.value;
   if(busy || !operation)return;
   setBusy(true);setResult(null);
   const password=form.elements.ownerSecret.value;
   form.reset();
   const {data}=await action('team_access',{rest:restaurant.id,password,operation});
   setBusy(false);
   if(data)onChange(old=>old.id===restaurant.id?{...old,teamEnabled:data.enabled}:old);
   if(form.isConnected && form.closest('details').open)setResult(data||{error:true});
 }
 return <details className="card-box" data-team onToggle={e=>{
   if(!e.currentTarget.open){setResult(null);e.currentTarget.querySelector('form').reset()}
 }}>
   <summary>{t[0]}</summary>
   <form onSubmit={submit} className="stack">
     <small>{t[5]} {t[6]}</small>
     <label>{t[1]}<input type="password" autoComplete="current-password" name="ownerSecret" required maxLength={256}
       onKeyDown={e=>{if(e.key==='Enter')e.preventDefault()}}/></label>
     <button type="submit" className="btn-dark" disabled={busy} value="rotate">{t[restaurant.teamEnabled?3:2]}</button>
     {restaurant.teamEnabled && <button type="submit" className="bar-btn" disabled={busy} value="revoke">{t[4]}</button>}
   </form>
   {result && <div role="status" className="stack">
     <p>{t[result.error?9:result.code?7:8]}</p>
     {result.code && <><code style={{userSelect:'all',overflowWrap:'anywhere'}}>{result.code}</code>
       <button type="button" className="bar-btn" onClick={()=>setResult(null)}>{t[10]}</button></>}
   </div>}
 </details>;
}

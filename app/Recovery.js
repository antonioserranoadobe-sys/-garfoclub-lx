'use client';
import {useState} from 'react';
import {action} from './db';
import {registration} from './links.mjs';
import VipPhone from './VipPhone';
const vipWords={
 it:['Email di recupero VIP','Salva email','Email di recupero salvata.','Se telefono ed email sono associati alla carta, riceverai un codice di 6 cifre valido 15 minuti. Controlla lo spam e lascia aperta questa pagina.','Per le carte precedenti serve un’email già collegata in Sicurezza account oppure il codice di emergenza.'],
 pt:['Email de recuperação VIP','Guardar email','Email guardado.','Se o telefone e o email estiverem associados ao cartão, receberá um código de 6 dígitos válido por 15 minutos. Verifique o spam e mantenha esta página aberta.','Os cartões antigos precisam de um email já associado na segurança da conta ou de um código de emergência.'],
 en:['VIP recovery email','Save email','Recovery email saved.','If the phone and email match your card, a 6-digit code valid for 15 minutes will arrive. Check spam and keep this page open.','Older cards need an email previously linked in account security or a saved backup code.'],
 es:['Correo de recuperación VIP','Guardar correo','Correo guardado.','Si el teléfono y el correo coinciden con la tarjeta, recibirás un código de 6 cifras válido durante 15 minutos. Revisa el spam y deja esta página abierta.','Las tarjetas anteriores necesitan un correo ya vinculado en seguridad de la cuenta o un código de emergencia.'],
 fr:['E-mail de récupération VIP','Enregistrer','E-mail enregistré.','Si le téléphone et l’adresse correspondent à la carte, vous recevrez un code à 6 chiffres valable 15 minutes. Vérifiez les indésirables et gardez cette page ouverte.','Les cartes plus anciennes nécessitent une adresse déjà liée dans la sécurité du compte ou un code de secours.'],
 de:['VIP-Wiederherstellungsadresse','E-Mail speichern','E-Mail gespeichert.','Wenn Telefonnummer und E-Mail zur Karte passen, erhalten Sie einen sechsstelligen Code für 15 Minuten. Prüfen Sie Spam und lassen Sie diese Seite geöffnet.','Für ältere Karten benötigen Sie eine zuvor in der Kontosicherheit hinterlegte E-Mail oder einen Ersatzcode.'],
 pl:['E-mail do odzyskiwania karty VIP','Zapisz e-mail','Zapisano adres.','Jeśli telefon i adres pasują do karty, otrzymasz 6-cyfrowy kod ważny przez 15 minut. Sprawdź spam i nie zamykaj strony.','Starsze karty wymagają adresu wcześniej powiązanego w zabezpieczeniach konta lub kodu awaryjnego.']
};
const labels={
 it:['Sicurezza account','Hai dimenticato la password?','Password attuale','Genera codice di recupero','Codice monouso','Nuova password (minimo 12 caratteri)','Ripeti la password','Cambia password','Conserva il codice in un luogo sicuro. Ogni nuovo codice sostituisce il precedente.','Password cambiata. Accedi di nuovo e genera un nuovo codice.','Verifica i dati o riprova più tardi.','Chiudi'],
 pt:['Segurança da conta','Esqueceu-se da palavra-passe?','Palavra-passe atual','Gerar código de recuperação','Código de utilização única','Nova palavra-passe (mínimo 12 caracteres)','Repetir palavra-passe','Alterar palavra-passe','Guarde o código num local seguro. Cada código substitui o anterior.','Palavra-passe alterada. Inicie sessão e gere um novo código.','Verifique os dados ou tente mais tarde.','Fechar'],
 en:['Account security','Forgot password?','Current password','Generate recovery code','One-time code','New password (12 characters minimum)','Repeat password','Change password','Store the code safely. Each new code replaces the previous one.','Password changed. Sign in again and generate a new code.','Check your details or try later.','Close'],
 fr:['Sécurité du compte','Mot de passe oublié ?','Mot de passe actuel','Générer un code de secours','Code à usage unique','Nouveau mot de passe (12 caractères minimum)','Répétez le mot de passe','Changer le mot de passe','Conservez le code en lieu sûr. Chaque code remplace le précédent.','Mot de passe modifié. Reconnectez-vous et créez un nouveau code.','Vérifiez les données ou réessayez plus tard.','Fermer'],
 es:['Seguridad de la cuenta','¿Olvidaste la contraseña?','Contraseña actual','Generar código de recuperación','Código de un solo uso','Nueva contraseña (mínimo 12 caracteres)','Repetir contraseña','Cambiar contraseña','Guarda el código en un lugar seguro. Cada código reemplaza al anterior.','Contraseña cambiada. Inicia sesión y genera otro código.','Revisa los datos o inténtalo más tarde.','Cerrar'],
 de:['Kontosicherheit','Passwort vergessen?','Aktuelles Passwort','Wiederherstellungscode erstellen','Einmalcode','Neues Passwort (mindestens 12 Zeichen)','Passwort wiederholen','Passwort ändern','Code sicher aufbewahren. Jeder neue Code ersetzt den vorherigen.','Passwort geändert. Erneut anmelden und neuen Code erstellen.','Eingaben prüfen oder später erneut versuchen.','Schließen'],
 pl:['Bezpieczeństwo konta','Nie pamiętasz hasła?','Obecne hasło','Wygeneruj kod odzyskiwania','Kod jednorazowy','Nowe hasło (minimum 12 znaków)','Powtórz hasło','Zmień hasło','Zachowaj kod w bezpiecznym miejscu. Nowy kod zastępuje poprzedni.','Hasło zmienione. Zaloguj się i wygeneruj nowy kod.','Sprawdź dane lub spróbuj później.','Zamknij']
};
const mail={
 it:['Email di registrazione','Invia codice via email','Se l’email è associata al locale, riceverai un codice di 6 cifre valido 15 minuti. Controlla anche lo spam. Lascia aperta questa pagina.','Usa un codice di emergenza salvato','Richiedi un altro codice','Password cambiata. Accedi con la nuova password.','Le password non coincidono.','Codice errato o scaduto. Dopo 5 tentativi richiedine un altro.'],
 pt:['Email de registo','Enviar código por email','Se o email estiver associado ao restaurante, receberá um código de 6 dígitos válido por 15 minutos. Verifique o spam. Mantenha esta página aberta.','Usar código de emergência guardado','Pedir outro código','Palavra-passe alterada. Inicie sessão com a nova palavra-passe.','As palavras-passe não coincidem.','Código inválido ou expirado. Após 5 tentativas, peça outro.'],
 en:['Registration email','Email me a code','If this email belongs to the restaurant, you’ll receive a 6-digit code valid for 15 minutes. Check spam too. Keep this page open.','Use a saved backup code','Request another code','Password changed. Sign in with your new password.','Passwords do not match.','Invalid or expired code. After 5 attempts, request another.'],
 es:['Correo de registro','Enviar código por correo','Si el correo está asociado al restaurante, recibirás un código de 6 cifras válido durante 15 minutos. Revisa el spam. Mantén esta página abierta.','Usar código de emergencia guardado','Pedir otro código','Contraseña cambiada. Inicia sesión con la nueva contraseña.','Las contraseñas no coinciden.','Código incorrecto o caducado. Tras 5 intentos, solicita otro.'],
 fr:['E-mail d’inscription','Envoyer le code par e-mail','Si cette adresse est associée au restaurant, vous recevrez un code à 6 chiffres valable 15 minutes. Vérifiez les indésirables. Gardez cette page ouverte.','Utiliser un code de secours enregistré','Demander un autre code','Mot de passe modifié. Connectez-vous avec le nouveau mot de passe.','Les mots de passe diffèrent.','Code incorrect ou expiré. Après 5 essais, demandez un autre code.'],
 de:['Registrierte E-Mail-Adresse','Code per E-Mail senden','Wenn die Adresse zum Restaurant gehört, erhalten Sie einen sechsstelligen Code für 15 Minuten. Prüfen Sie den Spamordner. Lassen Sie diese Seite geöffnet.','Gespeicherten Ersatzcode verwenden','Neuen Code anfordern','Passwort geändert. Melden Sie sich mit dem neuen Passwort an.','Passwörter stimmen nicht überein.','Code falsch oder abgelaufen. Nach 5 Versuchen neuen Code anfordern.'],
 pl:['E-mail podany przy rejestracji','Wyślij kod e-mailem','Jeśli adres jest powiązany z restauracją, otrzymasz 6-cyfrowy kod ważny przez 15 minut. Sprawdź spam. Nie zamykaj tej strony.','Użyj zapisanego kodu awaryjnego','Poproś o nowy kod','Hasło zmienione. Zaloguj się nowym hasłem.','Hasła są różne.','Kod błędny lub wygasł. Po 5 próbach poproś o nowy.']
};
export default function Recovery({lang,role,issue=false,target=''}){
 const t=labels[lang]||labels.en,m=mail[lang]||mail.en;
 const vip=role==='client',v=vipWords[lang]||vipWords.en;
 const [open,setOpen]=useState(false);
 const [busy,setBusy]=useState(false);
 const [result,setResult]=useState('');
 const [error,setError]=useState('');
 const [backup,setBackup]=useState(false);
 const [request,setRequest]=useState(null);
 const ask=!issue&&!backup&&!request;
 function clear(){
   setRequest(null);setResult('');setError('');setBackup(false);
 }
 async function submit(e){
   e.preventDefault();
   if(busy)return;
   const form=e.currentTarget, values=new FormData(form);
   const password=values.get('password')?.trim();
   if(!ask&&!issue&&password!==values.get('repeat').trim())return setError(m[6]);
   setBusy(true);setError('');
   try{
     if(issue && values.has('email')){
       const email=values.get('email').trim().toLowerCase();
       if(email!==values.get('confirm').trim().toLowerCase())return setError(registration(lang).emailMismatch);
       const response=await action('link_vip_email',{role,password,email});
       if(!response.data?.linked)return setError(t[10]);
       form.reset();setResult(v[2]);return;
     }
     if(ask){
       const email=values.get('email').trim();
       const phone=values.get('vipPhone');
       const response=await action('request_email_reset',{email,lang,target,role,phone});
       if(!response.data?.challenge)return setError(t[10]);
       setRequest({email,phone,challenge:response.data.challenge});
       return;
     }
     const response=await action(issue?'issue_code':request?'finish_email_reset':'recover',
       {role,password,code:values.get('code'),...request});
     if(response.error)return setError(request?m[7]:t[10]);
     form.reset();
     setResult(issue?response.data.code:request?m[5]:t[9]);
     setRequest(null);
   }catch{setError(t[10])}finally{setBusy(false)}
 }
 return <section className="card-box stack">
   <button type="button" className="btn-role" disabled={busy} aria-expanded={open} onClick={()=>{clear();setOpen(!open)}}>{open?t[11]:t[issue?0:1]}</button>
   {open && <>
     {issue && vip && !result && <form className="stack" onSubmit={submit}>
       <label>{v[0]}<input type="email" name="email" required autoComplete="email" maxLength={254}/></label>
       <label>{registration(lang).emailConfirmPlaceholder}<input type="email" name="confirm" required maxLength={254}/></label>
       <label>{t[2]}<input type="password" name="password" autoComplete="current-password" required/></label>
       <button className="btn-dark" disabled={busy}>{v[1]}</button>
     </form>}
     {error && <small role="alert">{error}</small>}
     {issue && !result && <small>{t[8]}</small>}
     {result?<strong role="status" style={{overflowWrap:'anywhere',userSelect:'all'}}>{result}</strong>:
     <form key={ask?'ask':backup?'backup':'reset'} onSubmit={submit} className="stack">
       {ask?<>{vip&&<><small>{v[4]}</small><VipPhone id="reset-phone" lang={lang}/></>}<label>{vip?v[0]:m[0]}<input name="email" type="email" required autoComplete="email" maxLength={254} autoCapitalize="none"/></label></>:<>
         {request&&<small role="status">{vip?v[3]:m[2]}</small>}
         {!issue && <label>{t[4]}<input name="code" required autoComplete={request?'one-time-code':'off'} inputMode={request?'numeric':'text'} pattern={request?'[0-9]{6}':undefined} maxLength={request?6:80} spellCheck={false}/></label>}
         <label>{t[issue?2:5]}<input name="password" type="password" required minLength={issue?1:12} maxLength={256} autoComplete={issue?'current-password':'new-password'}/></label>
         {!issue && <label>{t[6]}<input name="repeat" type="password" required maxLength={256} autoComplete="new-password"/></label>}
       </>}

       <button className="btn-dark" type="submit" disabled={busy}>{busy?'…':ask?m[1]:t[issue?3:7]}</button>
       {!issue&&<button type="button" className="btn-role" disabled={busy} onClick={()=>{clear();setBackup(ask)}}>{ask?m[3]:m[4]}</button>}
     </form>}
   </>}
 </section>;
}

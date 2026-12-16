'use client';
import {useState} from 'react';
import {action} from './db';
const labels={
 it:['Sicurezza account','Hai dimenticato la password?','Password attuale','Genera codice di recupero','Codice monouso','Nuova password (minimo 12 caratteri)','Ripeti la password','Cambia password','Conserva il codice in un luogo sicuro. Ogni nuovo codice sostituisce il precedente.','Password cambiata. Accedi di nuovo e genera un nuovo codice.','Verifica i dati o riprova più tardi.','Chiudi'],
 pt:['Segurança da conta','Esqueceu-se da palavra-passe?','Palavra-passe atual','Gerar código de recuperação','Código de utilização única','Nova palavra-passe (mínimo 12 caracteres)','Repetir palavra-passe','Alterar palavra-passe','Guarde o código num local seguro. Cada código substitui o anterior.','Palavra-passe alterada. Inicie sessão e gere um novo código.','Verifique os dados ou tente mais tarde.','Fechar'],
 en:['Account security','Forgot password?','Current password','Generate recovery code','One-time code','New password (12 characters minimum)','Repeat password','Change password','Store the code safely. Each new code replaces the previous one.','Password changed. Sign in again and generate a new code.','Check your details or try later.','Close'],
 fr:['Sécurité du compte','Mot de passe oublié ?','Mot de passe actuel','Générer un code de secours','Code à usage unique','Nouveau mot de passe (12 caractères minimum)','Répétez le mot de passe','Changer le mot de passe','Conservez le code en lieu sûr. Chaque code remplace le précédent.','Mot de passe modifié. Reconnectez-vous et créez un nouveau code.','Vérifiez les données ou réessayez plus tard.','Fermer'],
 es:['Seguridad de la cuenta','¿Olvidaste la contraseña?','Contraseña actual','Generar código de recuperación','Código de un solo uso','Nueva contraseña (mínimo 12 caracteres)','Repetir contraseña','Cambiar contraseña','Guarda el código en un lugar seguro. Cada código reemplaza al anterior.','Contraseña cambiada. Inicia sesión y genera otro código.','Revisa los datos o inténtalo más tarde.','Cerrar'],
 de:['Kontosicherheit','Passwort vergessen?','Aktuelles Passwort','Wiederherstellungscode erstellen','Einmalcode','Neues Passwort (mindestens 12 Zeichen)','Passwort wiederholen','Passwort ändern','Code sicher aufbewahren. Jeder neue Code ersetzt den vorherigen.','Passwort geändert. Erneut anmelden und neuen Code erstellen.','Eingaben prüfen oder später erneut versuchen.','Schließen'],
 pl:['Bezpieczeństwo konta','Nie pamiętasz hasła?','Obecne hasło','Wygeneruj kod odzyskiwania','Kod jednorazowy','Nowe hasło (minimum 12 znaków)','Powtórz hasło','Zmień hasło','Zachowaj kod w bezpiecznym miejscu. Nowy kod zastępuje poprzedni.','Hasło zmienione. Zaloguj się i wygeneruj nowy kod.','Sprawdź dane lub spróbuj później.','Zamknij']
};
export default function Recovery({lang,role,issue=false}){
 const t=labels[lang]||labels.en;
 const [open,setOpen]=useState(false);
 const [busy,setBusy]=useState(false);
 const [result,setResult]=useState('');
 const [error,setError]=useState(false);
 async function submit(e){
   e.preventDefault();
   const form=e.currentTarget;
   const values=new FormData(form);
   const password=values.get('password').trim();
   if(!issue && password!==values.get('repeat').trim())return setError(true);
   setBusy(true);
   const response=await action(issue?'issue_code':'recover',{role,password,code:values.get('code')});
   setBusy(false);
   form.reset();
   setError(!!response.error);
   if(!response.error)setResult(issue?response.data.code:t[9]);
 }
 return <section className="card-box stack">
   <button type="button" className="btn-role" disabled={busy} aria-expanded={open} onClick={()=>{setResult('');setError(false);setOpen(!open)}}>{open?t[11]:t[issue?0:1]}</button>
   {open && <>
     {issue && <small>{t[8]}</small>}
     {result?<strong role="status" style={{overflowWrap:'anywhere',userSelect:'all'}}>{result}</strong>:
     <form onSubmit={submit} className="stack">
       {!issue && <label>{t[4]}<input name="code" required autoComplete="off" maxLength={80} spellCheck={false}/></label>}
       <label>{t[issue?2:5]}<input name="password" type="password" required minLength={issue?1:12} maxLength={256} autoComplete={issue?'current-password':'new-password'}/></label>
       {!issue && <label>{t[6]}<input name="repeat" type="password" required maxLength={256} autoComplete="new-password"/></label>}
       {error && <small role="alert">{t[10]}</small>}
       <button className="btn-dark" disabled={busy}>{t[issue?3:7]}</button>
     </form>}
   </>}
 </section>;
}

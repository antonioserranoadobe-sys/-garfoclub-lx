export function sessionChanged(expected,result){
  // Transport errors are not proof that the identity was revoked.
  if(!result || result.error || !Object.hasOwn(result,'data'))return false;
  const live=result.data;
  if(!live || expected.role!==live.role || expected.rest!==live.rest)return true;
  return expected.role==='merchant'?expected.access!==live.access:expected.qr!==live.qr;
}

const messages={
 it:['Troppi tentativi. Riprova tra 5 minuti.','Accesso temporaneamente non disponibile. Riprova tra poco.','Sessione terminata o cambiata. Accedi di nuovo.'],
 en:['Too many attempts. Try again in 5 minutes.','Sign-in is temporarily unavailable. Try again shortly.','Session ended or changed. Sign in again.'],
 pt:['Demasiadas tentativas. Tente novamente daqui a 5 minutos.','Acesso temporariamente indisponível. Tente novamente em breve.','A sessão terminou ou mudou. Inicie sessão novamente.'],
 es:['Demasiados intentos. Vuelve a intentarlo en 5 minutos.','Acceso temporalmente no disponible. Inténtalo más tarde.','La sesión terminó o cambió. Vuelve a iniciar sesión.'],
 fr:['Trop de tentatives. Réessayez dans 5 minutes.','Connexion temporairement indisponible. Réessayez bientôt.','Session terminée ou modifiée. Reconnectez-vous.'],
 de:['Zu viele Versuche. Bitte in 5 Minuten erneut versuchen.','Anmeldung vorübergehend nicht verfügbar. Bitte später erneut versuchen.','Sitzung beendet oder geändert. Bitte erneut anmelden.'],
 pl:['Zbyt wiele prób. Spróbuj ponownie za 5 minut.','Logowanie chwilowo niedostępne. Spróbuj ponownie później.','Sesja zakończona lub zmieniona. Zaloguj się ponownie.']
};
export function accessText(lang,status,fallback){
  const words=Object.hasOwn(messages,lang)?messages[lang]:messages.en;
  return status===429?words[0]:status>=500?words[1]:status==='ended'?words[2]:fallback;
}

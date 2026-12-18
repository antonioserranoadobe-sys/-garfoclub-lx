# TheYep 053 — pilot sul database esistente
Autorizzazione utente 18 dicembre 2026: usare il database in uso e attivare.
La migrazione 053 è stata applicata, test SQL dei due tenant in transazione
annullata: zero sottoscrizioni, zero notifiche in coda, zero ristoranti sintetici,
50 ordini preesistenti. RLS su entrambe le tabelle; anon/authenticated senza accesso.
Le chiavi VAPID produzione sono generate dal server e salvate in Supabase Vault,
non nel repository e non nelle variabili pubbliche. La funzione RPC è solo per
service_role. Il build di produzione verifica la presenza delle tabelle e delle
chiavi. I flag di attivazione sono THEYEP_WEB_PUSH=1 e THEYEP_PUSH_RELEASE=053.
Le notifiche richiedono comunque consenso del singolo dispositivo.
Il collaudo effettivo su iPhone e Android è ancora da effettuare.
La schedulazione cron permanente non è stata autorizzata dal controllo di sicurezza
(egress del token e permessi net); non viene installata né distribuita. I tentativi
in coda sono ripresi da successive operazioni autorizzate nel ristorante; non vi
è garanzia di un retry autonomo a PWA chiusa in assenza di nuovi eventi.

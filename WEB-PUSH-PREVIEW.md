# TheYep — anteprima Web Push
Base: 2.0.1-rc.1 (checkpoint 052). Questa modifica non abilita push su produzione.
Logo, manifest PWA, abbonamenti e flussi precedenti conservati. La PWA deve essere
installata sulla Home su iPhone/iPad (iOS/iPadOS 16.4+); Android richiede un browser
compatibile e il permesso. Su entrambi la consegna dipende da rete e impostazioni OS.

## Eventi
- Nuovo ordine (Pending) e chat cliente -> titolare del ristorante.
- Chat del ristorante e ordine completato -> solo cliente del medesimo ristorante.
- Nessun messaggio promozionale; niente nomi, testo della chat, importi, indirizzi o
  numeri di tavolo nel payload. Prenotazioni autonome non presenti nella base 052.
- Titolari e clienti autenticati, non ospiti o account cassa condivisi.
- Consenso per installazione/dispositivo; una sottoscrizione per endpoint, con
  revoca, pulizia endpoint 404/410, e invalidazione ai reset/erasure account.
- Lingua scelta, aggiornata al pannello home. Concorrenza gestita con lease;
  consegna al massimo best effort, possibili duplicati dopo crash del provider.

## Preview (NON main, NON database produzione)
1. Creare un progetto Supabase staging separato con schema 052 e dati fittizi.
   Applicare la migration 20261218110000_web_push.sql allo staging soltanto.
2. Eseguire tests/push-database.sql nel SQL editor **di staging**.
3. Generare chiavi VAPID da terminale privato: node scripts/generate-push-keys.mjs.
   In Vercel Preview esclusivamente, aggiungere le variabili stampate, sostituire
   VAPID_SUBJECT con un contatto reale, e configurare le credenziali staging
   già richieste da CHECKPOINT-052.md. Mai inserire chiavi private su GitHub.
   Anche se flag=1, il codice rifiuta l'attivazione in VERCEL_ENV=production.
4. Eseguire npm ci, npm test, npm run build, npm run check:staging e i test pilota
   già esistenti. Aprire la URL HTTPS stabile della preview. Non usare il dominio live.
5. Il route handler programma l'invio dopo la risposta all'operazione; per retry
   e code non svuotate, configurare un job HTTPS ogni minuto verso /api/push
   con Authorization: Bearer <THEYEP_PUSH_CRON_SECRET> (segreto solo lato server).
   Nessun cron Vercel production aggiunto automaticamente. Senza scheduler, il
   retry si verifica solo al prossimo evento; gli eventi scadono dopo 24 ore.
6. Installare su due telefoni (iPhone da Home, Android da browser compatibile).
   Entrare in un ristorante fittizio come titolare e cliente, attivare entrambi
   e inviare prova. Chiudere le app; verificare ordine, chat bidirezionale e
   completamento, notifiche sulla schermata bloccata e apertura dell'app.
7. Testare un secondo ristorante e un secondo cliente: nessuna notifica indebita.
   Disattivare, uscire, ripristinare password, ripetere verifica. Verificare che
   tutte le sette lingue e il logo esistente siano intatti. Testare permesso
   negato e app non installata. Verificare un endpoint scaduto e un retry.
8. Promuovere solamente dopo risultati su entrambi i dispositivi, revisione
   privacy, schema verificato e scelta esplicita di abilitazione produzione.

## Verifiche locali realizzate
node --test tests/push.test.mjs: 11 test verdi (crittografia, VAPID, lingua,
restrizioni, invio simulato, coda/revoca). Non equivalgono a consegna reale.

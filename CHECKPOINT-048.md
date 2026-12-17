# TheYep 048 — Accessi e revoca delle sessioni

17 dicembre 2026 · Ramo di sviluppo · Nessuna modifica alla produzione

## Accessi

In una finestra di cinque minuti il server ammette fino a otto richieste per contatto e dodici verifiche per account candidato, anche cambiando identificativo o indirizzo IP. Si applica anche il limite esistente di trenta richieste sensibili per IP. I conteggi includono gli accessi riusciti. Titolare e cassa dello stesso locale condividono la soglia del ristorante. Prima del rilascio verificare i picchi di inizio turno con più dispositivi sulla stessa rete.

Le risposte di limite raggiunto includono Retry-After di 300 secondi. Il messaggio per credenziali respinte rimane generico. Gli avvisi per attesa, indisponibilità e cambio sessione sono disponibili nelle sette lingue.

## Schermata già aperta

La pagina visibile interroga il server ogni 10 secondi per la cassa e ogni 30 per titolare e cliente, oltre che al ritorno in primo piano. Una risposta che conferma la perdita della sessione o un cambio di ruolo, locale, permesso o carta VIP sostituisce la pagina con un avviso. Il pulsante riapre il percorso del locale senza disconnettere una nuova sessione in un'altra scheda.

Un errore di rete non equivale a una revoca confermata. In assenza di connessione i dati già visualizzati possono restare visibili. Il controllo dei permessi sul server resta indispensabile per ogni richiesta.

## Collaudo

- npm test, npm run build e npm audit
- TEST_MOBILE=1 npm run test:integration con dati sintetici e Chromium mobile emulato
- TEST_MOBILE=1 node tests/email-mobile.mjs con casella simulata

Prima della pubblicazione verificare le migrazioni team_access e checkout_guard, il ripristino di un backup reale e il comportamento su iPhone e Android fisici. Nessuna nuova migrazione in questo checkpoint.

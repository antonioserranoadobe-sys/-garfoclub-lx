# TheYep 051 · Collaudo pre-pilota del 18 dicembre 2026

Il riferimento è la copia di lavoro successiva a 050. GitHub main è ancora al commit 2f25e70 (038). Nessuna pubblicazione o modifica del database. I risultati locali non certificano la versione online.

## Supabase in sola lettura

- Il progetto risulta ACTIVE_HEALTHY. Tutti i 107 campi previsti da scripts/release-schema.mjs nelle 10 tabelle controllate esistono e sono leggibili dal ruolo del server secondo il catalogo PostgreSQL. La verifica REST rimane distinta.
- scripts/check-database.sql conferma RLS su 11 tabelle pubbliche, nessun accesso diretto rilevato per anon e authenticated, nessun campo o privilegio mancante per i due aggiornamenti. Trigger di revoca e vincolo checkout presenti. Il job automatico è riuscito alle 03:17 UTC, con applicazione attiva e zero chat e ordini interessati.
- 18 migrazioni locali e 13 registrazioni remote. Il gruppo iniziale di sei file corrisponde al rilascio aggregato descritto in 020. Le altre 12 hanno nomi coincidenti e identificativi temporali diversi. Non è stato confrontato il testo SQL completo. Prima di ulteriori migrazioni riconciliare il registro. Non riapplicare i file in blocco.

## Prove locali

79 test Node passati, nessuna segnalazione da npm audit e compilazione Next riuscita. Test HTTP superati per ordini, isolamento tra locali, revoca cassa, account VIP, recupero password e notifiche Stripe simulate. Le prove generali hanno registrato errori welcome_email con invio disabilitato. Il recupero dedicato usa una casella simulata. Nessun recapito reale verificato.

Chromium 158 con schermo mobile simulato. Superati recupero titolare e VIP, carrello al tavolo, stato ordine, Executive, asporto, orari alcolici, zone di consegna, pausa e riattivazione. Ripristino su dati sintetici e prova di cifratura del flusso di backup superati.

Superati anche apertura e verifica dei QR generati per staff, menu e tavolo, revoca in tempo reale della cassa, interfaccia e preferenze WhatsApp in sette lingue, registrazione e cancellazione VIP, riepiloghi simulati PRO e White Label. La lettura dei QR è avvenuta su immagini renderizzate, senza fotocamera fisica.

Per ripetere i controlli in una copia pulita con dipendenze installate usare bash scripts/verify-pilot.sh. Servono Node, OpenSSL, Python con Playwright, Pillow e zxing-cpp e un browser Chromium compatibile indicato da CHROMIUM_PATH se esterno. Le prove sono state lanciate separatamente. Per lo script aggregato è stata verificata la sintassi.

## Prima del pilota

1. Confermare disponibilità e data di una copia persistente reale e provarne il recupero in ambiente isolato. Non sovrascrivere la produzione.
2. Portare la versione collaudata in un ambiente di prova separato. Verificare configurazione REST, email di prova e link legali. Ripetere il flusso QR, cassa, ordine e chiusura su iPhone e Android fisici con due locali di test.
3. Prima della vendita degli abbonamenti predisporre e verificare separatamente il percorso di pagamento reale. Il servizio Stripe di test è escluso dalla produzione.

# TheYep 043 — Collaudo locale degli abbonamenti

## Modifiche

La sessione di pagamento in modalità di prova ha una scadenza fissa di un’ora. Il database assegna il tentativo a un solo ristorante con un aggiornamento condizionato alla scadenza precedente. Una richiesta ripetuta usa la stessa chiave anche al cambio d’ora. Il server ricontrolla le sottoscrizioni prima di creare la sessione.

Se la risposta va persa, riprovare con lo stesso piano. Una sessione aperta compatibile viene riutilizzata. Se il tentativo è incerto e mancano meno di 30 minuti alla scadenza, oppure se cambia il piano richiesto, può essere necessario attendere la scadenza. Nessun pagamento viene confermato dal semplice ritorno al pannello.

Alla scadenza della copertura pagata il locale torna a FREE senza riattivare una prova precedente.

## Verifiche e rilascio

- I test locali usano PGlite e risposte simulate del fornitore. Coprono richieste concorrenti, risposta persa, cambio d’ora, isolamento tra locali, rinnovo, cambio di piano in entrambe le direzioni, mancato pagamento, disdetta e ripensamento.
- Applicare in ambiente di prova la migrazione 20261217153000_checkout_guard.sql dopo le precedenti, prima di abilitare il pagamento di prova. Evitare versioni miste durante il passaggio. Attendere la chiusura delle vecchie sessioni di pagamento.
- Completare il controllo npm run check:staging e il collaudo indicato nel checkpoint 041. Verificare anche la concorrenza da due dispositivi, la ricezione di notifiche firmate e la presenza di una sola sottoscrizione nel pannello Stripe.
- Restano da definire tariffe e dati societari. Nessuna abilitazione agli incassi reali.

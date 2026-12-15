# TheYep 014 · Rinnovi e contestazioni di prova

Il comando Verifica rinnovo cerca la fattura più recente idonea tra le ultime dieci pagate per l’unico abbonamento attivo riconosciuto. La verifica parte su richiesta del ristoratore. La chiave della cronologia è derivata dalla fattura per evitare duplicazioni alla consegna ritardata. I record di prova creati prima del checkpoint 014 con identificativo evento possono comparire due volte nello storico. Non viene duplicata la copertura.

Dopo le migrazioni precedenti applicare 20261215230000_disputes.sql solo nel database di prova. Per il webhook sandbox aggiungere charge.dispute.created e charge.dispute.closed. Le notifiche sono attribuite attraverso la transazione Stripe. I dati della carta non vengono memorizzati. La contestazione non revoca automaticamente l’accesso. La ricostruzione delle fatture non recupera le contestazioni perse.

Superati 25 test, build e integrazione locale. Provato lo storico con dati sintetici su Supabase in transazione annullata. Restano da verificare la consegna da Stripe e il recupero con credenziali sandbox. Nessun aggiornamento dello schema di produzione.

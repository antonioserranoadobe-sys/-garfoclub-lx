# TheYep 008 • Collaudo Supabase • 15 dicembre 2026

Eseguita sul progetto esistente una prova transazionale su copie vuote delle cinque tabelle. Le copie includono valori predefiniti, indici e vincoli CHECK, senza dati originali, trigger, chiavi esterne o policy preesistenti. La prova applica la migrazione allo schema isolato e termina con ROLLBACK. Verificata la rimozione dello schema e l’assenza di modifiche alla struttura pubblica prevista dal collaudo.

La prima esecuzione ha rilevato l’unicità globale del QR. Ripetuta con lo stesso telefono e carte diverse in due ristoranti sintetici. Verificati permessi campione, separazione dei saldi, premio, pranzo omaggio, pranzo a pagamento, estrazione, rinnovo ripetuto e limite richieste. Tre ordini sintetici per 15 euro complessivi, nessun incasso.

Eseguire npm test per le verifiche locali. Il comando node tests/render-rehearsal.mjs stampa lo script completo per una prova SQL isolata. Eseguire il testo generato in un’unica transazione, senza estrarre istruzioni singole. Il generatore richiede una nuova revisione se cambia la migrazione.

Rimane da collaudare la connessione dell’app via API, inclusi cookie HTTPS, installazione e dispositivi fisici. Il blocco dell’host di produzione resta attivo. Nessuna pubblicazione o attivazione di pagamenti.

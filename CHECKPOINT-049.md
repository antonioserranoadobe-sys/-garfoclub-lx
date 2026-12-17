# TheYep 049 — Controlli per la prova di ripristino

17 dicembre 2026 · Solo sviluppo. Nessun ripristino, migrazione o cancellazione in produzione.

Sul progetto attivo il controllo in sola lettura ha trovato 11 tabelle public e 2 theyep_privacy con RLS attiva e senza i privilegi diretti controllati per anon e authenticated. Mancano quattro colonne, il trigger di azzeramento degli accessi dei collaboratori e il vincolo per il checkout. Un processo di manutenzione risulta programmato, senza esecuzione documentata nel registro al momento della verifica. Ricontrollare dopo la prossima finestra senza eseguire manualmente cancellazioni.

## Confronto di origine e copia

1. Seguire le precauzioni di CHECKPOINT-047.md. Acquisire l'inventario sullo stesso snapshot del dump. Per una prova controllata usare una fonte di test senza scritture concorrenti, inclusi i processi pianificati. Lo script backup.sh attuale non sincronizza lo snapshot con l'inventario. Un inventario successivo su un sistema attivo non è un riferimento esatto.
2. Eseguire scripts/restore-check.sql con visibilità completa sulle righe e salvare l'unica riga come JSON privato. Mantenere inventario e archivio associati e protetti da modifiche. Non pubblicarli su GitHub. La query conta le righe e può comportare carico su tabelle grandi.
3. Ripristinare in un database isolato con versioni, ruoli e search_path equivalenti. Ripetere la query con gli stessi privilegi e salvare il secondo JSON.
4. Eseguire node scripts/compare-restore.mjs origine.json ripristino.json su due rapporti indipendenti. Un errore SQL o un codice diverso da zero richiede indagine. Aggiornare la lista e il totale atteso quando cambiano le tabelle.
5. inventory_matches conferma solo struttura selezionata, conteggi e controlli di accesso. Non verifica contenuti a parità di conteggio, funzioni, policy complete, indici, sequenze, file esterni o provenienza delle copie. Verificare a parte isolamento dei locali, ordini, accessi e dati cancellati dopo la copia. Registrare durata e punto di recupero.

## Prove effettuate

Query eseguita sul progetto in sola lettura. Eseguiti in V8 i due casi di test della funzione con 14 asserzioni e una verifica del formato del risultato reale contro una sua duplicazione in memoria. Ambiente locale offline. Restano da eseguire il comando Node con file reali, la suite completa e il ripristino isolato di una copia effettiva. Nessun backup reale verificato.

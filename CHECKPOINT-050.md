# TheYep 050 — Ripristino e allineamento Supabase

18 dicembre 2026, prima della finestra delle 03:17 UTC.

- 77 test Node superati, build riuscita, audit npm senza segnalazioni. Integrazione e collaudo Chromium mobile simulato superati. Email simulate, pagamenti in modalità test, nessun invio commerciale.
- tests/restore-archive.sh avvia un cluster locale temporaneo con dati sintetici e credenziali effimere. Provato con PostgreSQL 16.2. Eseguire dalla radice con Bash, Node, OpenSSL, initdb, pg_ctl, psql, createdb, pg_dump e pg_restore disponibili. Eseguire senza privilegi di root. Il database di destinazione viene creato localmente e lo schema public vuoto viene rimosso prima del ripristino per evitare un conflitto. Confronto inventari, punti, revoca e ordine aperto verificati. Superato anche tests/backup-smoke.sh.
- scripts/rehearse-data.sql eseguito su Supabase PostgreSQL 17 prima e dopo l'allineamento. Tutte le 13 tabelle ricostruite in memoria corrispondevano ai dati iniziali. La chiave temporanea e le righe rimangono nel database. Solo per piccoli volumi. La prova non produce una copia durevole e non verifica il ripristino di un archivio storico.
- Applicate direttamente al database attivo le migrazioni team_access e checkout_guard del ramo, con timeout di lock. Non rieseguirle. Verificare la corrispondenza delle versioni nella cronologia prima di usare db push. Controllo successivo con scripts/check-database.sql positivo per colonne, permessi, trigger e vincolo. Nessun rilascio del frontend.
- Job theyep-retention attivo con autorizzazione di esecuzione. Manutenzione registrata il 17 dicembre alle 09:19 UTC, zero chat eliminate e zero ordini anonimizzati. Nessuna esecuzione automatica ancora documentata al momento della verifica. Controllo in sola lettura programmato il 18 dicembre alle 03:25 UTC.

Restano da verificare un archivio persistente del progetto reale e il risultato del job automatico. Il pannello dei backup richiede autenticazione. Non sostituire il database attivo durante una prova.

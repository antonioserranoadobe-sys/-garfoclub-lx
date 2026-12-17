# TheYep 047 — Continuità operativa

17 dicembre 2026 · Nessuna modifica alla produzione. Il progetto risulta operativo, con organizzazione Free. L'elenco delle copie reali e il ripristino di una copia effettiva restano da verificare.

## Copia logica esterna

Predisporre un host Linux protetto, con accesso alla connessione diretta del progetto, pg_dump compatibile con il server e OpenSSL con supporto CMS AES-256-GCM. Per la prova su dati sintetici eseguire bash tests/backup-smoke.sh. La prova sostituisce pg_dump, usa un certificato temporaneo e controlla cifratura, decifratura, copia incompleta, permessi e gestione dei fallimenti. Il test di ripristino PostgreSQL con dati sintetici è separato.

Per l'esportazione autorizzata usare bash scripts/backup.sh su un host fidato. Definire nel gestore dei segreti i percorsi PGPASSFILE (file privato 0600 per il collegamento al database), PGSSLROOTCERT (CA del progetto) e BACKUP_CERT (certificato RSA pubblico del destinatario, verificato fuori banda e protetto da modifiche). Conservare la chiave privata separata dal server. BACKUP_DIR deve essere una destinazione esterna privata, con hard link, permessi limitati e conservazione definita. Non usare il repository, la chat o lo spazio documenti. Proteggere anche stderr degli strumenti di sistema.

Lo script esporta public e theyep_privacy in un flusso cifrato. Non comprende file Storage, ruoli globali, segreti della piattaforma o impostazioni Vercel. Inventariare separatamente le dipendenze prima della prova. Verificare che non vi siano esportazioni contemporanee. Pianificare solo dopo la prova di ripristino, con allarme per uscita diversa da zero o copia mancante.

## Ripristino

1. Su macchina protetta decifrare con openssl cms -decrypt -binary -inform DER usando certificato e chiave privata, verso un volume temporaneo cifrato. Controllare il codice di uscita prima di aprire il risultato. Non inviare direttamente il flusso a pg_restore.
2. Verificare l'indice con pg_restore --list. Predisporre un database isolato compatibile, con ruoli ed estensioni richiesti. Bloccare messaggi, pagamenti, processi pianificati e traffico verso utenti.
3. Ripristinare con pg_restore --exit-on-error --single-transaction soltanto nella destinazione di prova verificata, senza sovrascrivere il progetto attivo. Controllare permessi, trigger, conteggi aggregati e separazione tra locali. Verificare le cancellazioni intervenute dopo la copia prima di qualsiasi riattivazione.
4. Registrare orario della copia, durata, perdita temporale possibile e risultato senza contenuti individuali. Gestire la copia temporanea secondo il periodo approvato. In caso di errore preservare l'ultima copia valida e sospendere il rilascio.

## Monitoraggio

- Eseguire node scripts/continuity.mjs percorso.json con un risultato JSON recente di scripts/check-database.sql. THEYEP_BACKUPS_TOKEN è facoltativo per consultare i metadati dei backup gestiti con permesso backups_read. Limitare questo token al monitor esterno. Il controllo non rileva gli archivi esterni. Senza token restituisce unverified per i backup gestiti.
- Soglie proposte di 36 ore per la copia gestita e 26 ore per la manutenzione giornaliera. Esito diverso da recent per uno dei due comporta codice 1. Nel piano Free verificare separatamente l'esportazione esterna e la sua ripristinabilità. Non interpretare unverified come prova di assenza.
- Dopo il rilascio collegare i log strutturati con source theyep al canale operativo autorizzato. Eventi per errori tecnici su ordini, sessioni, registrazioni, accessi, email e pagamenti. Controllare anche errori HTTP e indisponibilità del servizio. Simulare un guasto in prova e verificare la ricezione. Evitare di reinviare alla cieca ordini o addebiti.
- Restano da configurare pianificazione, destinazione esterna, credenziali protette e notifiche. Le verifiche non attivano servizi esterni.

Riferimenti
- https://supabase.com/docs/guides/platform/backups
- https://supabase.com/docs/reference/api/v1-list-all-backups

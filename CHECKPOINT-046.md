# TheYep 046 — Controlli prima del rilascio

17 dicembre 2026 · Base 045 · Nessuna migrazione remota eseguita.

## Controlli ripetibili

1. Eseguire scripts/check-database.sql in sola lettura su Supabase con accesso ai metadati cron. Verificare che il progetto sia quello previsto. Il 17 dicembre risultano 11 tabelle pubbliche, RLS su tutte, nessun accesso diretto rilevato per anon e authenticated, quattro colonne mancanti e i due controlli team_reset e checkout_guard assenti. Il rilascio resta bloccato.
2. Verificare che retention_jobs sia 1. Controllare last_run e last_success dopo la prima esecuzione prevista delle 03:17 nel fuso di cron. Nessun esito disponibile al controllo. Se manca dopo la finestra prevista o è fallito, esaminare le esecuzioni con un amministratore. Evitare ripetizioni manuali della cancellazione.
3. Verificare disponibilità e ripristino del backup effettivo in ambiente protetto. Il test di ripristino locale usa esclusivamente dati sintetici.
4. Eseguire npm test e npm run build, quindi npm run test:integration e node tests/email-mobile.mjs con il browser di collaudo. Il test upgrade verifica le letture di login precedenti, le associazioni di fatturazione di prova e i permessi con dati preesistenti. Non riproduce l’intero deployment online.
5. Concludere il collaudo e verificare la versione attiva prima di qualsiasi modifica in produzione. Sospendere la creazione di checkout di prova e aspettare la chiusura delle sessioni precedenti. Applicare solo le migrazioni mancanti 20261217143000_team_access.sql e 20261217153000_checkout_guard.sql in ordine, una volta ciascuna. In caso di stato parziale fermarsi e confrontare struttura e registro.
6. Ripetere il controllo SQL. Richiedere missing_rls, direct_access, missing_fields e missing_grants a zero e team_reset e checkout_guard veri. Controllare separatamente il processo giornaliero. Verificare che i servizi REST vedano le nuove colonne. Le verifiche di build e staging usano lo stesso elenco di dieci tabelle con limite zero. Non provano la scrittura né sostituiscono il controllo dei permessi.
7. Se un controllo fallisce, mantenere la versione precedente. Dopo il rilascio, se necessario, ripristinare il deployment precedente compatibile, sospendendo accessi collaboratori e checkout finché verificati. Non eliminare colonne o ripristinare dati sopra ordini recenti. Controllare login, ordini e revoca delle sessioni prima di riaprire.

Il controllo di staging esistente richiede un progetto di prova separato. Per le prove locali si usa PostgreSQL incorporato. Il controllo SQL sul progetto effettivo non richiede un secondo progetto.

# TheYep · Conservazione e ripristino

## Controllo quotidiano

Il processo theyep-retention usa pg_cron alle 03:17 nel fuso dello scheduler. La funzione confronta le date in UTC. Un job è operativo soltanto se cron.job.active è vero e l'ultima esecuzione prevista è riuscita. Il registro privato conserva 90 giorni di conteggi aggregati.

Con il parametro false vengono rimossi i codici di recupero via email scaduti e i contatori antiabuso più vecchi di un giorno. Le chat di oltre 90 giorni e gli ordini Completed o Archived chiusi da oltre 12 mesi vengono solo contati. Con true la procedura rimuove le chat scadute e scollega gli ordini interessati, eliminando testo libero, dati di consegna e riferimenti al cliente. Restano importi, date e metadati operativi. I due modi escludono account, punti e ordini aperti. Il numero di giorni di visibilità nell'app è indipendente.

Il job usa true per le scadenze approvate. La prima chiusura avvia i 12 mesi. Il passaggio da completato ad archiviato lascia invariata la scadenza. Per gli ordini storici già chiusi si parte dalla data di attivazione. I documenti fiscali sono esterni. In presenza di obblighi specifici o contestazioni sospendere la procedura prima della scadenza e valutare le eccezioni necessarie.

Controlli per l'amministratore del database

```sql
select jobname,active,schedule from cron.job where jobname='theyep-retention';
select start_time,end_time,status from cron.job_run_details
 where jobid in (select jobid from cron.job where jobname='theyep-retention')
 order by start_time desc limit 7;
select * from theyep_privacy.retention_runs order by run_day desc limit 7;
```

Per sospendere l'automazione, un amministratore può eseguire
`select cron.unschedule('theyep-retention');`
senza eliminare il registro. La sospensione non recupera dati rimossi.

## Ripristino

Eseguire `node --test tests/restore.test.mjs` per ricostruire lo schema dalle migrazioni su PostgreSQL embedded, generare dati sintetici, creare una copia compressa e aprirla in una nuova istanza. Il test esegue entrambe le modalità di manutenzione e verifica i conteggi dopo una seconda esecuzione.

Per una verifica del backup gestito

1. Nel pannello Supabase del progetto verificare data UTC, stato dell'ultima copia riuscita, finestra disponibile e copertura del recupero a un istante preciso. Registrare lo scarto tra l'ora di verifica e la copia.
2. Non sovrascrivere la produzione per fare una prova. Usare una destinazione isolata autorizzata, senza invii email, webhook, pagamenti, cron o accessi pubblici. Verificare separatamente gli oggetti Storage, le configurazioni e i segreti necessari.
3. Verificare versione delle migrazioni, permessi, isolamento tra locali e conteggi aggregati. Prima di riaprire gli accessi, riconciliare cancellazioni, revoche dei consensi, sessioni e ordini successivi alla copia. Se mancano dati affidabili, bloccare le campagne e richiedere nuovi consensi.
4. Registrare tempo di ripristino, data della copia, esito ed eventuali dati mancanti senza allegare dati personali. Eliminare la copia di collaudo quando autorizzato.

[Documentazione ufficiale sui backup](https://supabase.com/docs/guides/platform/backups)

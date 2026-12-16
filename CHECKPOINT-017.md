# TheYep 017 · Sicurezza, recupero e documenti

## Blocco del rilascio
Il 16 dicembre 2026 la verifica dei soli metadati sul progetto Supabase ha rilevato regole anonime permissive su tutte e cinque le tabelle applicative. L'attivazione di RLS da sola non risolve il problema. Nessuna lettura di anagrafiche, nessuna modifica permanente. Evitare la distribuzione pubblica. Il nuovo server resta bloccato sull'host di produzione fino al collaudo. Coordinare l'applicazione delle migrazioni con il passaggio dal vecchio client al server e il piano di ripristino. Verificare backup, rotazione dei segreti, contatti storici, record duplicati e disponibilità del servizio prima del passaggio.

## Verifiche
Il comando node tests/rehearsal017.mjs produce SQL con una transazione e rollback. Sul progetto esistente sono state copiate le sole strutture di cinque tabelle in uno schema transitorio. Applicate nel test sei migrazioni. Eseguiti controlli su ruoli, premi, abbonamenti simulati, duplicati e recupero. Controllato separatamente l'annullamento. La prova non include il traffico HTTP reale né una migrazione dei dati storici.

## Recupero
Nella home del cliente VIP o del ristoratore aprire Sicurezza account e confermare la password. Conservare il codice in un gestore password. La generazione di un altro codice invalida il precedente. Al login scegliere il recupero del ruolo corretto e impostare una nuova password di almeno 12 caratteri. Tutte le sessioni precedenti perdono validità. Generare un nuovo codice dopo il login. La rotazione del segreto di sessione invalida anche i codici esistenti. Non registrare corpi delle richieste o risposte nei log. Le vecchie sessioni prive di versione richiedono un nuovo accesso.

Senza codice preesistente non è previsto un reset automatico. Definire un canale di assistenza e una procedura verificata per chi ha perso entrambe le credenziali. Il nome, il telefono dichiarato, il QR o lo screenshot della tessera non bastano da soli.

## Documenti
Le bozze in legal sono proposte italiane e portoghesi. Richiedono identificazione delle parti, condizioni economiche, verifica delle basi giuridiche e dei trasferimenti, gestione del consenso, verifica della conservazione effettiva, accordo sul trattamento e revisione locale. Le scadenze commerciali proposte non attivano addebiti. Non pubblicare le bozze come informative definitive.

## Prove fisiche da svolgere
Usare solo dati di prova. Scansionare i QR di due ristoranti e di due tavoli distinti, verificare lingua, locale e tavolo. Aprire WhatsApp senza inviare messaggi. Installare su iPhone e Android, riaprire fuori dal browser, controllare icona e locale. Provare lettore VIP con fotocamera consentita e negata, gestione ordini, recupero e revoca delle sessioni tra i due dispositivi.

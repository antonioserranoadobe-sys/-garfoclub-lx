# TheYep 042 — Accesso collaboratori

Nel pannello del titolare aprire **Accesso collaboratori** e confermare la password. Il codice generato viene mostrato una sola volta. I collaboratori scansionano il QR cassa del locale e inseriscono il codice. Il QR resta invariato. Il codice è condiviso per ristorante, non identifica i singoli dipendenti.

La sessione della squadra dura fino a 8 ore. Il codice rimane valido fino a sostituzione, revoca o recupero della password del titolare. Le sessioni precedenti perdono l’autorizzazione alla successiva richiesta. I dati già visualizzati possono restare a schermo. Uscire sempre dai dispositivi condivisi.

- Squadra — sala, ordini, chat, punti e timbri. La lista VIP esclude telefono, compleanno e preferenze. Gli ordini possono includere informazioni necessarie per la consegna.
- Titolare — anche catalogo, impostazioni, abbonamento, campagne e gestione del codice.

## Prima della pubblicazione

1. Cambiare tramite recupero ogni password del titolare già condivisa. La password precedente, finché valida, consente ancora l’accesso completo anche tramite QR.
2. Verificare in ambiente di prova la migrazione 20261217143000_team_access.sql prima di aggiornare l’app. Controllare i permessi delle tabelle e le prove di isolamento fra locali.
3. Provare due dispositivi distinti, inclusi iPhone e Android, con accesso da QR, sostituzione del codice e revoca. Le sessioni ristoratore precedenti a questa versione richiedono un nuovo accesso.
4. Mantenere il ruolo firmato separato per i collaboratori anche in caso di ripristino di una versione precedente.

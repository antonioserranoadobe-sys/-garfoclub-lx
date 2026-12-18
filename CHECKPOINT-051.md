# TheYep 051 — Riepilogo prima del pagamento
18 dicembre 2026 · Solo sviluppo e simulazione

Il riepilogo di un nuovo abbonamento indica la prima scadenza nell'orario del dispositivo oppure il pagamento alla conferma. Se data, piano o importo mensile cambiano, il server rifiuta il riepilogo precedente. Il ristoratore può aggiornarlo senza inviare un altro pagamento. Il riuso di una sessione Stripe aperta richiede che scadenza e impronta coincidano con il tentativo registrato. Rimane il blocco prudenziale nelle ultime 49 ore della prova.

Verifica locale con 79 test Node, build e integrazione mobile simulata su PRO e White Label. Il primo tentativo mobile è terminato per arresto di Chromium prima del checkout. La nuova esecuzione completa è riuscita. Nessun incasso.

## Ancora da fare
- Completare il percorso Free senza carta e subordinare l'attivazione della prova con rinnovo alla conferma del metodo di pagamento. Oggi la creazione del locale precede il pagamento. Gestire l'abbandono e le iscrizioni già attive.
- Confermare prezzi, IVA e condizioni. Validare il riepilogo con Stripe di prova, portale di disdetta, notifiche firmate e metodi effettivamente disponibili. Il controllo locale di configurazione non dispone delle variabili dell'ambiente remoto.
- Verificare su dispositivi fisici. Non abilitare incassi reali sulla base dei test simulati.

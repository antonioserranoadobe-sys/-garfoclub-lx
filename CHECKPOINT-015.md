# TheYep 015 · Ordini al tavolo

Applicare 20261216010000_order_retry.sql dopo le migrazioni precedenti nel database di prova, prima di avviare questa versione. Nessuna modifica alla produzione.

Il carrello e l'ordine singolo conservano un identificativo in memoria fino alla conferma. Un nuovo ordine dopo la conferma ha un nuovo identificativo. Il vincolo univoco impedisce una seconda registrazione concorrente. Un tentativo identico recupera il prezzo e lo stato originali. Dati diversi con lo stesso identificativo vengono rifiutati. Le richieste precedenti senza identificativo restano compatibili e senza questa protezione. Ricaricando la pagina o smontando il componente si perde l'identificativo.

Il pannello controlla le risposte durante completamento e archiviazione. La chiusura di più ordini è sequenziale e può riuscire solo in parte. In caso di errore il pannello segnala il problema e rilegge gli ordini.

Verificati npm test (25), npm run build e npm run test:integration con Next e database locale. La prova interrompe la risposta REST dopo la scrittura, simula invii simultanei, verifica i permessi, completa e archivia, cambia il prezzo e ripete l'ordine. Restano le prove su dispositivo reale e ambiente remoto di collaudo.

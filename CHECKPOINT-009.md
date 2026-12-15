# TheYep 009 • Interfaccia mobile e collaudo locale

![Ingresso VIP](docs/009-client.png)
![Pannello ristoratore](docs/009-admin.png)

Le schermate provengono dal browser di prova a 375 × 812 px con dati sintetici. Il logo originale è caricato direttamente dal JPEG esistente. Per i temi personalizzati il colore della barra viene scurito solo se serve per mantenere leggibile il testo bianco.

Eseguire con Node 24 dalla radice del progetto.

```sh
npm ci
npm test
npm run build
npm run test:integration
```

La prova di integrazione avvia Next.js su 127.0.0.1 porta 32741 e un adattatore REST locale con PostgreSQL in memoria. Richiede la porta libera e non usa credenziali reali. Verifica registrazione ristorante, accesso staff, pubblicazione menu, tema, manifest, ordine, carta VIP, sessione, estrazione e chat. I dati sono temporanei.

La verifica browser ha coperto il cambio lingua e le sezioni ordini, clienti, menu, QR e WhatsApp nelle sette lingue. Sono stati scaricati e decodificati i due SVG, compresa la destinazione con nome tavolo contenente spazi e &. La sala è stata aperta in inglese. Restano da verificare PostgREST reale in ambiente separato, installazione e fotocamera su telefoni fisici, localizzazione completa, email e pagamenti. Nessuna modifica al progetto Supabase o al ramo principale.

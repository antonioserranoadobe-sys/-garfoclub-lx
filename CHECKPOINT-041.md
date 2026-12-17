# TheYep 041 — Abbonamenti in modalità di prova

Il pannello mostra i comandi Stripe solo con configurazione di test. Il server esclude Vercel Production e il progetto Supabase di produzione. Non inserire chiavi nel repository, nei log o nella chat.

## Configurazione e verifica

- Usare STRIPE_TEST_KEY e STRIPE_TEST_WEBHOOK_SECRET del medesimo ambiente Stripe di prova.
- STRIPE_TEST_PRICE_PRO e STRIPE_TEST_PRICE_WHITE devono identificare due prezzi mensili distinti, attivi, nella stessa valuta, a importo positivo per unità e quantità uno. Le tariffe commerciali restano da definire.
- STRIPE_TEST_PORTAL_CONFIG deve identificare la configurazione di prova del portale. Attivare disdetta a fine periodo senza conguagli, cambio del solo prezzo fra i due prezzi previsti, data di rinnovo invariata, prova preservata e nessun conguaglio. Disattivare pausa e regole che rinviano il cambio di prezzo. Abilitare gestione del metodo di pagamento e cronologia fatture.
- Registrare il webhook /api/billing/webhook per gli eventi elencati in scripts/check-staging.mjs. Verificare anche la consegna di un evento firmato. Il controllo di configurazione da solo non prova che il segreto sia corretto.
- Eseguire npm run check:staging nel contesto di prova configurato. La verifica è in sola lettura. Eseguire npm test, npm run build e TEST_MOBILE=1 npm run test:integration.
- Nel pannello selezionare Verifica rinnovo, scegliere il piano e confermare in Stripe. Verificare al ritorno lo stato e la cronologia. Il cambio del prezzo futuro non modifica i diritti già pagati. Una fattura pagata e verificata che estende la copertura attiva il nuovo piano.
- La prima sottoscrizione conserva la scadenza della prova originaria. Nelle ultime 49 ore di prova il nuovo checkout è sospeso fino alla scadenza. Un checkout aperto per l'altro piano blocca un nuovo checkout fino a chiusura o scadenza.
- Collaudare con Stripe di prova entrambe le direzioni di cambio, mancato pagamento, rinnovo riuscito, duplicazione e ritardo degli eventi, disdetta, riattivazione prima della scadenza, ritorno a Free e conservazione dei dati del locale.

## Prima della vendita

Validare l'accesso riservato al titolare rispetto ai collaboratori, impedire doppie sottoscrizioni concorrenti anche a cavallo di due finestre di idempotenza e definire le tariffe, imposte e condizioni definitive. Servono il collaudo con il fornitore e una configurazione separata per gli incassi reali. Nessun incasso reale è abilitato da questa modifica.

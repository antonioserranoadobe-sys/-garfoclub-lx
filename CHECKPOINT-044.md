# TheYep 044 — Metodi di pagamento per i canoni

Il checkout ospitato da Stripe gestisce una sola sottoscrizione per locale. Il ramo di prova mostra il passaggio dopo la registrazione e nel pannello del titolare. L’account viene creato prima di Checkout. Abbandonare il pagamento lascia la prova originaria, senza confermare alcun abbonamento. La prova non viene riavviata dal checkout. La raccolta del metodo è obbligatoria per completare Checkout anche quando il primo canone è differito.

## Configurazione di prova

1. Completare i prerequisiti dei checkpoint 041 e 043. Utilizzare due prezzi mensili in euro. La schermata legge gli importi dal fornitore. Il listino promozionale non è impostato nel codice.
2. Attivare le carte nella configurazione predefinita Stripe di prova. Per provare Revolut Pay attivarlo e impostare STRIPE_TEST_REVOLUT_PAY=enabled sul server di prova. Per PayPal verificare il supporto ai rinnovi sul conto e impostare STRIPE_TEST_PAYPAL_RECURRING=approved solo dopo conferma. Nessuna chiave nel repository.
3. Eseguire npm run check:staging. Un controllo positivo dei metodi indica disponibilità dichiarata nella configurazione. Il fornitore determina l’idoneità della singola transazione. Prima di cambiare configurazione attendere la scadenza delle sessioni già aperte.
4. Su un nuovo locale per ciascun piano controllare importo, scadenza originale e conferma del mandato. Provare abbandono, rientro e rinnovo con ciascun metodo. Controllare le fatture e gli eventi firmati, poi disdire. Verificare anche la configurazione dei metodi consentiti nel portale di gestione Stripe.
5. Se l’account non supporta un metodo ricorrente, disattivare il relativo parametro. Evitare di creare una seconda sottoscrizione su un altro circuito.

## Limiti

Revolut Pay e PayPal sono metodi di Stripe, senza collegamento diretto alle rispettive API. Klarna è escluso dai canoni aziendali per i limiti B2B di Stripe. Eventuali accordi separati richiedono verifica di paese, fornitore e rinnovo. Gli ordini dei clienti del ristorante restano invariati.

Prove locali con dati sintetici. Nessuna attivazione commerciale o conferma di accredito. Verificare i termini, gli importi con imposte, i promemoria e il consenso al rinnovo prima di pubblicare.

- https://docs.stripe.com/payments/revolut-pay
- https://docs.stripe.com/payments/paypal
- https://docs.stripe.com/payments/klarna

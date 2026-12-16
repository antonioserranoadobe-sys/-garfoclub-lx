# TheYep 016 · Preparazione al collaudo commerciale

Il branch resta destinato al collaudo. Il client REST blocca l'host di produzione e i pagamenti funzionano solo con chiavi di prova. Nessun incasso reale. Non promuovere in produzione questo commit.

## Verifica riproducibile

Con Node 24 eseguire npm ci e npm run verify. La verifica esegue audit, test, build e integrazione con Next, adattatore REST e PostgreSQL in memoria. Le cinque migrazioni sono applicate insieme sullo schema sintetico. Per includere il menu su schermo mobile installare Playwright per Python con Chromium e impostare TEST_MOBILE=1. CHROMIUM_PATH consente di specificare un eseguibile locale.

Verificati 27 test, audit senza segnalazioni, build, isolamento fra due locali, accesso al menu a 375 px in sette lingue, icone PNG e risposte alle richieste di installazione. Il logo originale rimane invariato. Email provate con trasporto simulato. Le icone usano TheYep per Pro e come riserva per White Label. Il link VIP apre il locale senza trasmettere il codice della carta.

## Ambiente separato

Usare uno schema di partenza equivalente al progetto, senza dati personali. Applicare le migrazioni in ordine solo in collaudo. Configurare APP_ORIGIN HTTPS, SESSION_SECRET casuale, SUPABASE_URL, SUPABASE_SECRET_KEY, RESEND_API_KEY ed EMAIL_FROM nei segreti del server. Per Stripe impostare STRIPE_TEST_KEY, STRIPE_TEST_WEBHOOK_SECRET, STRIPE_TEST_PRICE_PRO e STRIPE_TEST_PRICE_WHITE. Configurare prima della build NEXT_PUBLIC_PRIVACY_URL e NEXT_PUBLIC_TERMS_URL con i documenti pubblici approvati. In assenza di URL validi i link non vengono mostrati.

Eseguire npm run check:staging nel contesto di collaudo. Il comando controlla la configurazione, interroga lo schema senza richiedere righe di dati e legge prezzi e notifiche Stripe di prova. Un esito positivo non certifica la consegna o la firma del webhook. Nella sessione locale i sei controlli di configurazione sono rimasti bloccati per assenza di configurazione remota.

## Prima del lancio

- Approvare prezzi, valute, condizioni di rinnovo, diritti alla scadenza, privacy, condizioni commerciali e supporto. Verificare recupero account, revoca sessioni, cancellazione e gestione delle richieste sui dati.
- Provare HTTPS, cookie, proxy, migrazioni, ripristino da backup e isolamento tra locali. Ruotare le chiavi storiche e verificare le credenziali precedenti.
- Provare QR, fotocamera, WhatsApp, installazione e riapertura su iPhone e Android fisici. Provare la consegna email a indirizzi di test controllati.
- Verificare checkout, rinnovi, errori, disdetta, rimborsi e contestazioni con Stripe di prova. Tenere separati dati, webhook e diritti di prova da quelli reali. Completare l'integrazione di produzione solo dopo il collaudo.

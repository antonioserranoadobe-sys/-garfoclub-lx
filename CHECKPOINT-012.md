# TheYep 012 · Prova abbonamenti

La modalità di pagamento è limitata al sandbox Stripe. Il ramo non supporta incassi reali. Nella schermata del ristoratore sono distinti prova gratuita, periodo pagato e scadenza. La scelta dei prezzi e della periodicità resta aperta.

## Collaudo

1. Eseguire npm ci, npm test, npm run build e npm run test:integration. I test usano dati sintetici, PostgreSQL in memoria, notifiche firmate localmente e risposte simulate del gestore.
2. In un ambiente separato applicare in ordine le due migrazioni. La seconda crea una tabella riservata di associazione tra ristorante e cliente Stripe di test. Non usare dati di produzione.
3. Configurare lato server APP_ORIGIN con origine HTTPS senza barra finale, SUPABASE_URL, SUPABASE_SECRET_KEY e SESSION_SECRET. Solo nel sandbox configurare STRIPE_TEST_KEY, STRIPE_TEST_WEBHOOK_SECRET e gli identificativi ricorrenti distinti STRIPE_TEST_PRICE_PRO e STRIPE_TEST_PRICE_WHITE. Non includere i valori nel repository.
4. Abilitare il portale clienti di prova. Registrare /api/billing/webhook per invoice.paid in modalità test. Usare il formato degli eventi corrispondente alla versione SDK installata. Il pulsante di prova è nascosto se manca la configurazione.
5. Con un ristorante sintetico verificare pagamento ospitato, ritorno, rinnovo, ricezione ritardata e doppia consegna. Per un abbonamento già in corso si apre il portale. Il ritorno alla pagina non concede diritti. Per il primo checkout con meno di 49 ore di prova residue attendere la scadenza per evitare un addebito anticipato.
6. Verificare che un altro ristorante conservi il proprio piano. Il piano White Label segue la data di validità. La scadenza non blocca le funzionalità base. Il periodo pagato resta valido fino alla scadenza.

Prima dell’uso commerciale servono ancora il collaudo con il gestore, la gestione di rettifiche, rimborsi, contestazioni, disdette immediate e cambi piano, la riconciliazione di eventi persi e la verifica dei diritti per i clienti storici. Non inserire chiavi reali nel codice di prova.

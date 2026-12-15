# TheYep 013 · Cronologia abbonamenti in ambiente di prova

Il ristoratore può consultare lo stato di rinnovo e gli ultimi sei movimenti. La consultazione è visibile solo con configurazione di test completa. Lo stato corrente deriva dalle sottoscrizioni del cliente associato al ristorante. L’ordine di consegna delle notifiche non determina lo stato.

In aggiunta alle istruzioni del checkpoint 012 applicare in ambiente isolato la migrazione 20261215223000_billing_history.sql. Configurare il webhook di prova per invoice.paid, invoice.payment_failed, customer.subscription.updated, customer.subscription.deleted e charge.refunded. I rimborsi sono classificati per cliente di prova dedicato al ristorante. Non usare il medesimo cliente per acquisti estranei all’abbonamento.

La cronologia conserva identificativo evento, ristorante, tipo e data. Non conserva il corpo della notifica. Il pagamento confermato è l’unico evento che può estendere la copertura. Rimborsi e disdette non la accorciano automaticamente. La regola commerciale per la revoca immediata resta aperta.

Prove eseguite con npm test, npm run build e npm run test:integration. Prova separata sul progetto Supabase con copie vuote, due ristoranti fittizi e rollback. Verificate deduplicazione, autorizzazioni e separazione. Restano da verificare la consegna dal sandbox del gestore, eventuali contestazioni e la riconciliazione delle notifiche perse. Nessun pagamento reale.

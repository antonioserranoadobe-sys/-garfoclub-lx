# TheYep • Checkpoint 006 • 15 dicembre 2026

Branch di sviluppo basato su 1a9ae8b. Nessuna migrazione applicata al progetto live. Il logo originale rimane nel file JPEG importato da app/layout.js.

## Collaudo riproducibile

Con Node 24 eseguire `npm ci`, `npm test`, `npm audit` e `npm run build`. Il test PostgreSQL usa PGlite in memoria e uno schema ridotto con record sintetici. Sono stati provati anche Chromium a 375 px nelle sette lingue e un percorso browser/API con PostgreSQL locale e adattatore REST di prova. Ripetere su Supabase di staging prima del rilascio, inclusi vincoli, permessi, cookie HTTPS e limiti di richiesta dietro proxy.

## Configurazione di prova

- Usare un progetto separato con schema iniziale equivalente alle cinque tabelle. Controllare eventuali duplicati di telefono o QR per ristorante prima di applicare la migrazione in supabase/migrations. La transazione si interrompe in caso di conflitto. Le policy restrittive impediscono accesso diretto anonimo e autenticato anche con vecchie policy permissive.
- Configurare lato server SUPABASE_URL, SUPABASE_SECRET_KEY oppure SUPABASE_SERVICE_ROLE_KEY, SESSION_SECRET casuale di almeno 32 byte e APP_ORIGIN con origine HTTPS esatta. Il client REST rifiuta l'host del progetto live durante il collaudo. Il proxy deve sovrascrivere X-Real-IP. La rotazione di SESSION_SECRET invalida le sessioni.
- Per email di prova impostare solo in ambiente isolato RESEND_API_KEY ed EMAIL_FROM. L'invio pubblico e il vecchio cron di promemoria sono disabilitati. NEXT_PUBLIC_SUPPORT_WHATSAPP è facoltativo e deve contenere solo il numero pubblico dell'assistenza.
- Verificare su dispositivi fisici QR staff, VIP e tavolo, reale apertura WhatsApp senza invio automatico, installazione, logo e contrasto. Verificare i consensi prima di abilitare campagne. Le vecchie credenziali vengono convertite in scrypt all'accesso. Pianificare conversione o reset per gli account inattivi e riconciliare numeri storici privi del prefisso internazionale.
- Il periodo di prova esistente di 14 giorni è calcolato dalla creazione. Verificare i diritti White Label degli account storici prima della migrazione. Solo un processo fidato può chiamare record_renewal con identificativo evento, ristorante, piano ed effettiva scadenza. Nessun incasso automatico. Restano da integrare checkout, verifica delle notifiche del gestore, rimborsi, annullamenti e recupero dei pagamenti. Le funzioni base restano accessibili alla scadenza.
- Prima della produzione sostituire le chiavi storicamente presenti nel repository, verificare gli accessi, rivedere il ripristino degli account e completare i test multi-ristorante, traduzioni e dispositivi reali. Riesaminare il blocco dell'host live solo dopo il collaudo. Non applicare il nuovo server allo schema precedente.

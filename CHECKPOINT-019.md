# TheYep 019 · QR sul telefono del ristoratore

La versione pubblicata esaminata ripristinava il ruolo salvato prima di leggere il locale e ignorava il parametro staff. Il branch di lavoro aveva già separato gli ingressi. Ora la destinazione viene risolta in un unico punto. L'apertura di un menu come ospite evita di sostituire il locale di lavoro memorizzato. L'accesso VIP con credenziali sostituisce invece la sessione del browser.

Il QR cassa richiede le credenziali del locale. Il QR clienti senza numero mostra il menu, con accesso alla tessera VIP e senza carrello per gli ospiti. Il QR numerato consente l'ordine. I link precedenti con nome del locale rimangono compatibili.

Per ripetere la verifica mobile installare Playwright per Python, Pillow e zxing-cpp. Dopo npm run build eseguire TEST_MOBILE=1 npm run test:integration con Chromium disponibile. Il test estrae i codici dalle schermate del pannello locale e apre i collegamenti nello stesso browser autenticato, senza collegarsi al database pubblico. Verificare anche la scansione su dispositivo fisico dopo il rilascio coordinato del server e delle migrazioni.

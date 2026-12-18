# TheYep · 2.0.1-rc.1

**Candidata al pilota · 18 dicembre 2026 · Checkpoint 052**

Questa copia contiene i sorgenti della versione di lavoro 051 con la versione aggiornata, il comando di collaudo e l’intestazione HTTP `X-TheYep-Version`. Include lo schema SQL, i test e i testi legali di lavoro. Non contiene credenziali di ambiente, copie del database o dipendenze installate. Nessun aggiornamento automatico della produzione.

## Ripetere le prove in locale

Usare una cartella pulita su Linux. Verificare l’integrità prima di installare le dipendenze. Versioni usate per il collaudo locale: Node 24.24.0, npm 11.21.3, Python 3.12, Playwright 1.62.0, Pillow 13.0.0, zxing-cpp 3.2.2, Chromium 158. Servono anche Bash e OpenSSL.

```bash
sha256sum -c SHA256SUMS
npm ci
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright==1.62.0 Pillow==13.0.0 zxing-cpp==3.2.2
python3 -m playwright install chromium
npm run verify:pilot
```

Per un browser già installato, indicarne il percorso con CHROMIUM_PATH al posto del download. Lasciare libera la porta locale 32741. Le prove usano un database temporaneo e dati fittizi. Gli errori welcome_email nei test generici derivano dal mittente disabilitato. La prova dedicata usa una casella simulata.

## Pubblicazione di prova

1. Confrontare i sorgenti con GitHub main e integrarli su un ramo separato. Escludere file di ambiente e cartelle generate. Il riferimento GitHub osservato è 2f25e70, checkpoint 038.
2. Usare un progetto Supabase di prova separato con schema compatibile. Le migrazioni presuppongono tabelle iniziali. Non eseguire un invio indiscriminato delle migrazioni in produzione. Lo storico locale e quello remoto hanno identificativi diversi. Consultare CHECKPOINT-051.md.
3. Configurare l’origine HTTPS, la chiave di sessione, il database di prova, gli indirizzi delle informative, il mittente di prova e Stripe in modalità test. Eseguire `npm run check:staging` nel relativo ambiente. Il controllo include le opzioni di pagamento di prova.
4. Su un’anteprima protetta verificare la risposta HTTP della pagina e dell’API. Il valore atteso per X-TheYep-Version è 2.0.1-rc.1. Registrare anche il commit effettivo e l’identificativo del deployment.
5. Concludere le prove indicate in CHECKPOINT-052.md. Se una prova essenziale fallisce, mantenere il rilascio corrente. Per ritirare l’anteprima disattivarla senza ripristinare dati sopra ordini recenti.

L’attivazione degli abbonamenti a pagamento richiede un percorso di incasso reale separato. Il servizio Stripe di prova rifiuta l’ambiente di produzione.

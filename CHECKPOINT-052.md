# TheYep · Candidata 2.0.1-rc.1
18 dicembre 2026 · Checkpoint 052

**Ambito** — Prova pilota per un ristorante. Sorgenti e test sono raccolti in un archivio verificabile. Nessun aggiornamento di GitHub, Vercel o Supabase effettuato durante la preparazione.

## Come riconoscere la candidata

Il numero di versione del pacchetto e del file di blocco delle dipendenze coincide. Ogni risposta dell’app gestita dalla regola generale di Next.js porta l’intestazione HTTP `X-TheYep-Version`. Il test di integrazione controlla che il valore dell’API coincida con quello del pacchetto. Il file SHA256SUMS elenca le impronte dei file inclusi. Il README descrive come ripetere il collaudo.

## Decisioni prima dell’apertura

| Prova ancora da fare | Quando considerarla superata |
|---|---|
| Anteprima separata | La versione attesa risponde su pagina e API. Le verifiche dello schema REST e della configurazione passano con dati di prova. |
| Recupero dei dati | Una copia persistente del progetto reale viene ripristinata in isolamento. Si registrano data, tempi, conteggi e accessi verificati. |
| Servizio su dispositivi fisici | Su iPhone e Android il cliente legge il QR, ordina e riceve lo stato corretto. La cassa vede un solo ordine, lo chiude e assegna i punti previsti una sola volta. Un secondo locale non vede l’ordine. |
| Comunicazioni | Una casella autorizzata riceve il recupero password. I link aprono il locale corretto. Informativa e condizioni sono raggiungibili e aggiornate. |
| Rientro alla versione precedente | Il responsabile identifica il deployment da ripristinare, verifica compatibilità dello schema e controlla che gli ordini recenti rimangano disponibili. |

Per un pilota gratuito lasciare disattivati gli incassi. Prima della vendita degli abbonamenti servono configurazione e verifica separate del pagamento reale.

## Esito delle prove sulla candidata

Installazione pulita con npm ci e comando npm run verify:pilot completato con codice di uscita 0. Tutti i 79 test Node sono passati, nessuno saltato. Compilazione Next.js riuscita. npm audit non ha segnalato vulnerabilità.

- Superate le prove HTTP su dati sintetici per isolamento dei locali, duplicati, revoca delle sessioni, riservatezza VIP e versione dell’API.
- Chromium mobile simulato ha superato le verifiche di interfaccia in sette lingue, QR su immagini, cassa, tavolo, Executive, asporto e consegna.
- Recupero via email e notifiche Stripe simulati con esito positivo. Nei test generali gli invii di benvenuto erano disabilitati e hanno prodotto segnalazioni welcome_email. Nessuna consegna reale verificata.
- Ripristino su dati sintetici e prova locale di cifratura e decifratura superati. Non è stato utilizzato un backup reale.

**Esito** — Candidata pronta per il collaudo in ambiente separato. Apertura ai clienti subordinata alle prove operative indicate sopra.

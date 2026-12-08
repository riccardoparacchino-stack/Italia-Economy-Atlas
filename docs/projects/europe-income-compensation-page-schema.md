# Schema pagina: reddito e affitti in Europa

Questa specifica descrive la schermata del progetto. Il wireframe Figma
“Explorations” è un riferimento per gerarchia e interazioni, non per colori,
spaziature o token. La shell Projects esistente resta il contenitore.

## Ambito e modalità

La pagina espone uno switch accessibile **Nazioni / Macroregioni**:

- **Nazioni:** i 27 paesi UE. La lista e il grafico confrontano il reddito
  disponibile netto delle famiglie per abitante (`nama_10r_2hhinc`) e la
  variazione dei canoni di affitto effettivi dall’indice HICP `CP041`
  (`prc_hicp_aind`). L’osservazione nazionale del reddito è scaricata
  direttamente da Eurostat; non viene aggregata dalle macroregioni.
- **Macroregioni:** le 92 unità NUTS 1 UE-27 secondo NUTS 2024. È mostrato
  soltanto il reddito disponibile per abitante. Non è stata verificata una
  serie Eurostat dei canoni a questa scala: non si mostra né si stima un indice
  affitti regionale, e non si copiano indici nazionali sulle macroregioni.

Il selettore dell’indicatore ordina la lista, senza modificare il territorio
selezionato. La modalità Macroregioni consente l’ordinamento solo per reddito.
Il periodo iniziale è 2000–2023; i filtri espongono gli anni presenti nei
dataset della modalità selezionata e includono gli anni parziali più recenti.
Le lacune delle osservazioni restano visibili.

## Definizioni e unità

- **Reddito:** reddito disponibile netto delle famiglie per abitante, selezione
  annuale `freq=A`, `unit=EUR_HAB`, `direct=BAL`, `na_item=B6N`.
- **Affitti:** indice annuale dei prezzi HICP per gli affitti effettivi,
  `coicop=CP041`. L’indice misura la variazione dei prezzi e non è il valore di
  un canone in euro.
- **Indice grafico comune:** per ogni territorio e serie, il valore visualizzato
  è `100 × valore originale / valore 2015`. Quindi entrambi gli assi usano
  indici con base 2015=100. I valori originali Eurostat e le relative unità
  rimangono nei file statici normalizzati e sono descritti in
  [`docs/data-sources.md`](../data-sources.md).
- L’API Eurostat corrente usa `unit=INX_A_AVG` per l’indice HICP annuale;
  `I15` non è più restituito nella dimensione dell’API. Il refresh controlla
  che i valori 2015 siano 100 per tutti i paesi prima di scrivere i dati.

La base e le unità dei dati originali non vanno confuse con l’indice del
grafico: reddito e prezzi sono due concetti distinti, e il confronto non è una
misura di accessibilità degli affitti o di affordability.

## Copertura osservata

La copertura riportata qui è stata calcolata sui valori numerici scaricati l’8
dicembre 2026; il refresh ricalcola i conteggi dai dati correnti.

| Dataset | Copertura verificata |
|---|---|
| Reddito nazionale | 27 paesi; 26/27 ogni anno 2000–2011, 27/27 nel 2012–2023, 12/27 nel 2024 |
| Reddito NUTS 1 | 92 macroregioni; 76/92 nel 2000–2001, 72/92 nel 2002–2011, 92/92 nel 2012–2023, 20/92 nel 2024 |
| HICP affitti nazionali | 27 paesi, 1996–2025; 20/27 nel 1996, 21/27 nel 1997, 23/27 nel 1998–1999, 25/27 nel 2000, poi 27/27 dal 2001 al 2025 |

Il 2015 è presente per tutti i 119 territori del reddito e per tutti i 27 paesi
dell’HICP. Il 2023 è l’ultimo anno completo comune per le serie mostrate nella
modalità Nazioni e per il reddito NUTS 1. Le diverse coperture temporali sono
comunicate nell’interfaccia; un’osservazione mancante non diventa zero e
Recharts non collega i punti attraverso i buchi. La serie nazionale HICP termina
nel 2025, mentre il reddito ha solo copertura parziale nel 2024 e nessun dato
oltre quell’anno in questa estrazione.

## Gerarchia e layout

```text
Header globale: trigger sidebar + breadcrumb per la route attiva
└── Reddito e affitti in Europa
    ├── Titolo e descrizione
    ├── Card unica: switch geografico, ricerca, ordinamento, anni e lista
    └── Pannello grafico senza superficie o bordo aggiuntivi
        ├── Toolbar flottante
        ├── Titolo del territorio e periodo
        ├── Grafico Recharts e legenda
        ├── Tabella accessibile dei valori annuali
        └── Copertura effettiva e link alle fonti
```

La lista mostra gli indici dell’ultimo anno completo comune (attualmente
2023), chiarendo la base 2015=100. Nella modalità Macroregioni mostra solo il
valore del reddito; una nota spiega che i canoni regionali non sono verificati.
Nella modalità Nazioni mostra sia reddito che affitti.

Il grafico presenta una serie per il reddito in entrambe le modalità e una
seconda serie HICP solo per le nazioni. Assi, legenda, tooltip e tabella
identificano gli indici come base 2015=100. L’interfaccia distingue sempre
l’indice di variazione HICP da un importo in euro.

La toolbar flottante include:

- zoom avanti/indietro e livello corrente;
- centra vista, che ripristina lo zoom e azzera lo scorrimento;
- schermo intero, con azione per uscire;
- copia link, con esito annunciato accessibilmente e messaggio d’errore in
  caso di indisponibilità della Clipboard API.

La ricerca filtra la lista per nome o codice del territorio; l’ordinamento
offre anche l’ordine alfabetico. Le etichette “Da” e “A” sono allineate in
linea con i rispettivi selettori. Il breadcrumb vive nella barra superiore
condivisa dalla shell e indica la route corrente su tutte le pagine. La sidebar
si apre chiusa quando si atterra su una pagina di secondo livello; l’utente può
riaprirla.

Prevedere loading, errore di caricamento e assenza di osservazioni per il
territorio/intervallo. Tutti i controlli hanno etichette, nomi accessibili e
stati focus visibili; tabella e tooltip integrano il grafico per l’accessibilità.

## Implementazione e confini dei dati

- `scripts/fetch-eurostat-income-rents.mjs` è il refresh ripetibile dei due
  dataset JSON-stat ufficiali. Controlla identità, dimensioni, selezioni,
  etichette, codici territoriali, periodi, valori mancanti e base 2015.
- `public/data/household-disposable-income-per-capita-eurostat-europe.json`
  conserva le osservazioni originali EUR_HAB dei paesi e delle macroregioni.
- `public/data/rent-hicp-eurostat-eu.json` conserva le osservazioni HICP
  nazionali originali.
- `src/features/projects/europe-income-compensation/data.ts` valida i file
  statici e deriva gli indici per il grafico fuori dai componenti di
  presentazione. Il browser non chiama Eurostat.
- `EuropeIncomeCompensationProjectPage` possiede caricamento, switch, filtri,
  selezione e composizione; i componenti figli rendono la UI e inoltrano gli
  eventi.

I dati nazionali e NUTS 1 sono osservazioni Eurostat distinte; le due geografie
non vengono aggregate o mescolate. Le revisioni Eurostat sono possibili e ogni
file conserva URL, timestamp di retrieval e vintage della sorgente.

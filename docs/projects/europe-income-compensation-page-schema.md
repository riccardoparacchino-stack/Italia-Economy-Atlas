# Schema pagina: reddito e affitti in Europa

La pagina confronta il reddito disponibile delle famiglie con l’andamento dei canoni di affitto. Il wireframe guida struttura e interazioni, non colori o token visuali. La vista usa Recharts; la variante con mappa 3D è esclusa.

## Struttura

```text
Navigazione globale
└── Progetto: Reddito e affitti in Europa
    ├── Breadcrumb, titolo e descrizione
    ├── Switch geografico: Nazioni | Macroregioni
    ├── Colonna filtri e risultati (una sola card)
    │   ├── Ambito e disponibilità dati
    │   ├── Ordina per reddito | variazione affitti
    │   ├── Periodo: anno iniziale | finale
    │   └── Lista dei territori selezionabili
    └── Grafico sullo sfondo della pagina
        ├── Toolbar flottante: zoom, centra vista, schermo intero, copia link
        ├── Territorio selezionato e descrizione indicatori
        ├── Due linee con legenda: reddito indicizzato | affitti HICP
        ├── Assi e tooltip con indice e anno base espliciti
        └── Tabella accessibile dei valori annuali
```

## Significato del confronto

Gli indicatori hanno unità e natura diverse: il reddito è un importo in euro per abitante, mentre l’HICP degli affitti è un indice di variazione dei prezzi, non un canone in euro. Per renderne leggibile il confronto temporale, il grafico converte entrambe le serie in indici con un anno base comune (100). La trasformazione è una normalizzazione di presentazione: conserva i valori originali nei dati e nella provenienza.

- **Reddito:** reddito disponibile netto delle famiglie per abitante, Eurostat `nama_10r_2hhinc`.
- **Affitti:** HICP, affitti effettivi delle abitazioni, categoria COICOP `CP041`; usare la serie annuale di indici e documentare base, copertura e data di estrazione.
- Le due linee descrivono l’evoluzione relativa, non la convenienza degli affitti né il loro rapporto diretto con il reddito.
- Titolo proposto: **Reddito e affitti in Europa**.
- Descrizione: **Confronta l’evoluzione del reddito disponibile per abitante e dei canoni di affitto. Le serie sono indicizzate allo stesso anno base; valori sopra 100 indicano un aumento rispetto all’anno base.**
- Tooltip e legenda riportano nome completo, unità originale, anno e valore indicizzato.

## Switch Nazioni / Macroregioni

Lo switch è parte nuova della pagina. Seleziona un ambito geografico esplicito, non aggrega osservazioni e aggiorna lista, conteggio, selezione e disponibilità delle serie.

- **Nazioni:** una riga per paese UE-27. Il grafico mostra entrambe le serie nazionali solo per paesi con osservazioni valide per entrambe. Il reddito deve provenire da osservazioni nazionali, non da una media semplice delle macroregioni.
- **Macroregioni:** una riga per ciascuna unità NUTS 1 UE-27 del dataset redditi. Eurostat non offre in questa selezione una serie HICP degli affitti NUTS 1; quindi il grafico macroregionale mostra il reddito soltanto e la legenda/descrizione dichiarano chiaramente che l’indice affitti non è disponibile a questo livello. Non copiare il valore nazionale su ogni macroregione.
- La lista segnala i territori senza osservazioni per il confronto selezionato e li colloca in fondo; i valori assenti sono “—”, mai zero.
- Cambiare livello mantiene la selezione se il territorio esiste nel nuovo livello; altrimenti seleziona il primo territorio disponibile.
- Le opzioni di ordinamento dipendono dalla copertura: reddito per entrambi i livelli; variazione affitti soltanto nella vista Nazioni.

## Copertura dati e prerequisiti

Il repository contiene già reddito per abitante NUTS 1 UE-27 e una serie Eurostat italiana con osservazione nazionale e NUTS 2. Non contiene ancora un dataset nazionale del reddito per tutti i paesi UE-27 né il dataset HICP CP041. Il codice non deve dedurre la copertura nazionale dalla sola lista di territori NUTS 1.

Prima di attivare il confronto a due linee in produzione occorre aggiungere, tramite pipeline statica di progetto:

1. reddito nazionale Eurostat `nama_10r_2hhinc` per UE-27, con osservazioni annuali e metadati di fonte;
2. HICP annuale `prc_hicp_aind`, `coicop=CP041`, per UE-27, con unità e anno base memorizzati;
3. controlli di copertura paese/anno e indicazione dell’ultimo anno comune;
4. definizione dell’anno base comune della vista. Gli anni senza dato restano buchi e non vengono interpolati.

I dati devono restare JSON normalizzato in `public/data/`; niente chiamate Eurostat dal browser. Non assumere che la copertura geografica/temporale di un indicatore sia quella dell’altro. Finché i due dataset nazionali non sono presenti e validati, la vista Nazioni non deve mostrare linee dimostrative o valori sintetici.

## Componenti e API

Componenti specifici in `src/features/projects/europe-income-compensation/`:

| Parte | Componente | API/responsabilità |
|---|---|---|
| Route e composizione | `EuropeIncomeCompensationProjectPage` | Nessuna prop. Carica i dataset statici, conserva `geographyLevel`, `sortBy`, `yearRange`, `selectedTerritoryId` e deriva dati/lista. Gestisce loading ed errori. |
| Switch geografico | `GeographyLevelSwitch` (nuovo) | `{ value: 'country' \| 'macroregion'; onChange(value): void }`. Etichette accessibili “Nazioni” e “Macroregioni”; comunica disponibilità dati senza fingere copertura. |
| Filtri | `ProjectFilters` (adattamento di `MacroregionProjectFilters`) | `{ geographyLevel, territoryCount, sortBy, onSortByChange, availableSortOptions, yearRange, availableYears, onYearRangeChange }`. |
| Elenco | `TerritoryList` (adattamento di `MacroregionList`) | `{ geographyLevel, territories, selectedTerritoryId, onSelectTerritory }`. Gli elementi ricevono nome, valori di sintesi, disponibilità e stato selezionato. |
| Grafico | `TerritoryTrendChart` (adattamento di `MacroregionTrendChart`) | `{ geographyLevel, territoryName, points, yearRange, baseYear, seriesAvailability }`. Rende una o due linee secondo la copertura, legenda, tooltip e tabella accessibile. |
| Toolbar flottante | `ChartFloatingToolbar` (già esistente) | `{ zoomPercent, canZoomIn, canZoomOut, isFullscreen, onZoomIn, onZoomOut, onCenterView, onToggleFullscreen, onShare }`. Controlla il canvas, non i dati. |

Modello UI proposto:

```ts
type GeographyLevel = 'country' | 'macroregion'
type SortBy = 'householdIncome' | 'rentChange'
type YearRange = { from: number; to: number }
type TerritorySummary = {
  id: string
  name: string
  householdIncome: number | undefined
  rentIndex: number | undefined
  referenceYear: number
}
type TrendPoint = {
  year: number
  householdIncomeIndex: number | null
  rentIndex: number | null
}
```

La pagina normalizza le due serie all’anno base comune prima di passarle al grafico; il layer di presentazione non conosce oggetti grezzi Eurostat. Per macroregioni `rentIndex` e `rentIndex` dei punti restano assenti/null.

## Interazioni e accessibilità

- L’elenco è già ordinato dalla pagina e non cambia l’ordinamento internamente.
- Selezionare un territorio aggiorna il grafico e la URL non viene alterata; Share copia il link della pagina corrente.
- Periodo e ordinamento offrono solo opzioni supportate dai dati caricati.
- Zoom ingrandisce il canvas; a zoom superiore al 100% il grafico scorre orizzontalmente e verticalmente. Centra vista ripristina zoom e scroll. Fullscreen usa la Fullscreen API.
- Tooltip non sostituisce la tabella accessibile; i buchi non vengono collegati come se fossero osservazioni continue.
- Gli stati di loading, errore e assenza di dati sono espliciti.

## Primitive e blocchi

Riutilizzare le primitive shadcn già installate: `ToggleGroup` o `Tabs` per lo switch (preferire `ToggleGroup` perché cambia un filtro della stessa pagina), `Select`, `Label`, `RadioGroup`, `ScrollArea`, `Separator`, `Skeleton`, `Alert` e `Button`. Riutilizzare `ChartContainer`, `ChartTooltipContent` e `ChartLegendContent` con Recharts. I block `chart-line-default` e `chart-line-interactive` sono riferimenti pertinenti; `dashboard-01` resta troppo ampio e duplicherebbe la shell esistente.

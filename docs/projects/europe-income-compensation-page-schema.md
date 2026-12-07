# Schema pagina: reddito e compensi in Europa

Questo documento descrive la schermata del progetto a partire dal wireframe Figma “Explorations”. La proposta segue la variante con grafico; la variante con mappa è esclusa da questo perimetro. Il wireframe guida gerarchia e interazioni, non colori, token, spaziature o dimensioni finali.

## Lettura del wireframe

La pagina è organizzata in due aree principali, accanto alla navigazione globale dell’app:

1. **Colonna di controllo a sinistra:** breadcrumb e intestazione del progetto, filtri, quindi un elenco di territori selezionabili. Ogni riga mostra due valori sintetici, chiamati nel wireframe “Income” e “Compensation”, e un radio per indicare il territorio selezionato.
2. **Area di visualizzazione a destra:** un grafico ampio associato al territorio selezionato. Il mockup mostra una serie storica lineare.

Nel wireframe le due varianti condividono intestazione, filtri ed elenco: cambia l’area a destra, che nella prima variante contiene la mappa e nella seconda il grafico. Per questa proposta si mantiene la seconda variante.

## Gerarchia proposta

```text
Navigazione globale dell’app
└── Projects
    └── Reddito e compensi in Europa
        ├── Colonna di controllo
        │   ├── Breadcrumb: Projects / Reddito e compensi in Europa
        │   ├── Intestazione
        │   │   ├── Titolo: Reddito e compensi nelle macroregioni europee
        │   │   └── Descrizione e copertura temporale
        │   ├── Ambito: 92 macroregioni NUTS 1 dell’UE-27
        │   ├── Filtri
        │   │   ├── Indicatore da ordinare: reddito / compenso
        │   │   ├── Intervallo temporale: anno iniziale / anno finale
        │   │   └── Indicatore mostrato nel grafico: reddito / compenso
        │   └── Elenco macroregioni
        │       └── Riga territorio selezionabile
        │           ├── Nome macroregione
        │           ├── Reddito disponibile per abitante · anno e valore
        │           ├── Compenso per dipendente · anno e valore
        │           └── Stato selezionato
        └── Pannello grafico
            ├── Toolbar flottante (in alto a destra)
            │   ├── Zoom: livello corrente, riduci / aumenta
            │   ├── Centra vista: ripristina inquadratura iniziale
            │   ├── Schermo intero: entra / esci
            │   └── Share: copia il link della pagina
            ├── Titolo dell’indicatore e territorio selezionati
            ├── Grafico lineare annuale (Recharts)
            ├── Asse X: anno
            ├── Asse Y: euro, con unità coerente con l’indicatore
            └── Tooltip: anno, territorio, indicatore, valore e unità
```

## Copy e definizioni

- **Titolo:** “Reddito e compensi nelle macroregioni europee”.
- **Descrizione:** “Confronta il reddito disponibile delle famiglie per abitante e il compenso medio per dipendente nelle macroregioni dell’UE-27. I dati sono annuali; il 2023 è l’ultimo anno completo per tutti i territori.”
- **Voce “Income”:** “Reddito disponibile netto delle famiglie per abitante” (€/abitante).
- **Voce “Compensation”:** “Compenso per dipendente” (€/dipendente). Include i contributi sociali a carico del datore di lavoro; non è lo stipendio lordo o netto individuale.
- **Territorio:** usare “Macroregione NUTS 1”, non “nazione” o “regione”, nella vista europea alimentata dai dataset UE.
- **Ambito:** la pagina mostra esclusivamente macroregioni NUTS 1. Non include un controllo “Nazioni / Regioni” e non aggrega le macroregioni in valori nazionali.
- **Selettore di ordinamento:** “Ordina per reddito” oppure “Ordina per compenso”. “PIL totale” nel wireframe è un placeholder e non corrisponde agli indicatori mostrati.
- **Periodo:** selezionare un intervallo annuale effettivamente disponibile. Le osservazioni mancanti restano mancanti e non vengono mostrate come zero.

Il mockup mostra valori di esempio ripetuti e un andamento storico compatibile con una sola serie in euro. In pagina i valori di elenco provengono dai dataset reali; il grafico mostra **un indicatore alla volta**, selezionabile con il relativo controllo. Reddito per abitante e compenso per dipendente hanno denominatori e significati diversi, quindi non vanno sovrapposti su una singola scala come se fossero direttamente confrontabili.

## Dati e ambito geografico

La variante europea usa i dataset normalizzati statici:

| Indicatore | Dataset | Copertura | Unità |
|---|---|---|---|
| Reddito disponibile netto delle famiglie per abitante | `household-disposable-income-per-capita-eurostat-eu-nuts1.json` | 92 macroregioni NUTS 1 dell’UE-27, 2000–2023; primi anni con copertura parziale | Euro per abitante |
| Compenso per dipendente | `compensation-per-employee-eurostat-eu-nuts1.json` | 92 macroregioni NUTS 1 dell’UE-27, 2000–2023; primi anni con alcune osservazioni mancanti | Euro per dipendente |

La selezione delle macroregioni è basata sulla classificazione NUTS 2024. L’ultimo anno comune completo è il 2023. Le serie possono essere riviste da Eurostat negli aggiornamenti; il progetto deve mostrare la fonte e conservare le note metodologiche dei file.

Il repository contiene anche dataset separati per Italia e relative unità NUTS 2. La vista europea NUTS 1 e quella italiana NUTS 2 sono ambiti geografici distinti: non vanno mescolati nello stesso elenco senza una scelta esplicita di prodotto e di aggregazione.

## Interazioni e stati

- Cambiare indicatore di ordinamento riordina l’elenco, senza cambiare il territorio selezionato.
- Selezionare una riga aggiorna il titolo e la serie storica del grafico.
- Cambiare l’indicatore del grafico aggiorna unità, asse verticale e tooltip; non modifica i due valori riepilogativi della riga.
- Modificare gli anni limita i punti visibili nel grafico. Il selettore non deve offrire anni esterni alla copertura disponibile.
- I pulsanti meno/più della toolbar modificano lo zoom del grafico; l’etichetta mostra il livello corrente. “Centra vista” rimuove pan/zoom e riporta il grafico all’intero intervallo selezionato.
- “Schermo intero” apre il contenitore del grafico a pieno schermo e consente di ripristinare la vista normale.
- “Share” copia negli appunti il link della pagina progetto e mostra una conferma accessibile; se la Clipboard API non è disponibile o fallisce, mostra un messaggio di errore.
- Se il territorio non ha un’osservazione per una data annualità, il punto resta assente; non si interpolano né si azzerano i valori.
- Prevedere stati di caricamento, errore nel caricamento dati e assenza di osservazioni per il periodo selezionato.
- Il grafico deve avere un riepilogo o una tabella accessibile dei punti, oltre a tooltip e interazioni visive.

## Componenti della pagina

La shell dell’app e la pagina Projects esistente restano il contenitore. La navigazione globale, il breadcrumb e i pattern dell’intestazione sono riutilizzati; non si aggiunge una seconda sidebar né un block dashboard completo.

Nuovi componenti specifici di questo progetto, da collocare in `src/features/projects/europe-income-compensation/`:

| Parte della pagina | Componente | Responsabilità |
|---|---|---|
| Schermata route del progetto | `EuropeIncomeCompensationProjectPage` | Carica e valida i due dataset statici, prepara i dati per la vista, mantiene lo stato condiviso e compone la pagina. Include breadcrumb e intestazione usando i pattern già presenti. |
| Filtri sotto l’intestazione | `MacroregionProjectFilters` | Mostra l’indicatore usato per ordinare la lista e gli estremi dell’intervallo temporale. L’ambito è una dicitura statica “92 macroregioni NUTS 1 · UE-27”, non un selettore nazioni/regioni. |
| Lista nella colonna sinistra | `MacroregionList` | Renderizza le macroregioni già ordinate e inoltra la selezione. |
| Singola scheda della lista | `MacroregionListItem` | Mostra nome, due valori di riferimento e stato selezionato; permette di selezionare la macroregione con interazione accessibile da tastiera. |
| Pannello a destra | `MacroregionTrendChart` | Mostra la serie temporale della macroregione selezionata. Contiene il selettore dell’indicatore, `ChartFloatingToolbar` e il grafico Recharts; presenta anche lo stato vuoto quando non è selezionato un territorio. |
| Toolbar flottante sovrapposta al pannello grafico | `ChartFloatingToolbar` | Presenta zoom meno/più con livello corrente, centra vista, schermo intero e Share/copia link. È posizionata in alto a destra dentro il pannello grafico. |

La pagina possiede il caricamento, la validazione, la selezione, l’ordinamento e il filtro per periodo. Le composizioni figlie presentano i dati e comunicano eventi con callback; non effettuano fetch e non trasformano risposte upstream.

### Contratti TypeScript proposti

Questi tipi sono contratti UI del progetto; le osservazioni restano basate sul modello normalizzato esistente (`Territory`, `Observation`, `NormalizedDataset`).

```tsx
type BenchmarkIndicator = 'householdIncome' | 'employeeCompensation'
type YearRange = { from: number; to: number }

type MacroregionSummary = {
  id: string
  name: string
  householdIncome: number | undefined
  employeeCompensation: number | undefined
  referenceYear: number
}

type TrendPoint = {
  year: number
  value: number | null
}

type MacroregionProjectFiltersProps = {
  sortBy: BenchmarkIndicator
  onSortByChange: (indicator: BenchmarkIndicator) => void
  yearRange: YearRange
  availableYears: number[]
  onYearRangeChange: (range: YearRange) => void
}

type MacroregionListProps = {
  territories: MacroregionSummary[] // già ordinati dalla pagina
  selectedTerritoryId: string | null
  onSelectTerritory: (territoryId: string) => void
}

type MacroregionListItemProps = {
  territory: MacroregionSummary
  selected: boolean
  onSelect: (territoryId: string) => void
}

type MacroregionTrendChartProps = {
  territoryName: string | null
  indicator: BenchmarkIndicator
  onIndicatorChange: (indicator: BenchmarkIndicator) => void
  points: TrendPoint[] // già limitati all’intervallo selezionato
  yearRange: YearRange
  shareUrl: string
}

type ChartFloatingToolbarProps = {
  zoomPercent: number
  canZoomIn: boolean
  canZoomOut: boolean
  isFullscreen: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onCenterView: () => void
  onToggleFullscreen: () => void
  onShare: () => void
}
```

`EuropeIncomeCompensationProjectPage` è il componente di route e non riceve props di prodotto: legge i dataset dai percorsi statici configurati dall’app. Mantiene `sortBy`, `yearRange`, `selectedTerritoryId` e `chartIndicator`; deriva i riepiloghi dell’anno comune e i punti del grafico, poi passa ai figli le props sopra. Loading ed errore del caricamento sono gestiti dalla pagina; `MacroregionTrendChart` gestisce il caso senza territorio selezionato e il periodo senza punti. Il pannello mantiene anche lo zoom e lo stato fullscreen; inoltra alla toolbar le azioni e l’URL del progetto. La toolbar non accede direttamente al grafico né calcola i dati.

`onCenterView` ripristina il dominio iniziale del grafico per l’intervallo `yearRange` corrente e il livello zoom al 100%. `onToggleFullscreen` opera sul contenitore del pannello tramite Fullscreen API. `onShare` copia `shareUrl` negli appunti; lo stato di esito va reso visibile con una notifica accessibile (successo/errore).

`MacroregionList` non ordina internamente: la pagina fornisce già `territories` nell’ordine richiesto dal filtro. `MacroregionListItem` riceve valori mancanti come `undefined` e li visualizza come “—”. `TrendPoint.value` è `null` quando manca l’osservazione annuale; Recharts non deve collegare i punti attraverso i buchi.

### Primitive e block riutilizzabili

Primitive shadcn già presenti e adatte: `Card`, `Select`, `RadioGroup`, `Label`, `Badge`, `ScrollArea`, `Separator`, `Skeleton`, `Alert` e `Button`. `ChartContainer`, `ChartTooltipContent` e `ChartLegendContent` sono già disponibili e basati su Recharts; il grafico può comporli con `LineChart`, `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip` e `ResponsiveContainer`. I block `chart-line-default` e `chart-line-interactive` sono riferimenti per il grafico; `dashboard-01` è troppo ampio e sovrapposto alla shell già esistente per essere adottato come pagina.

## Decisioni fissate e nota sul periodo

- **Ambito fissato:** solo le 92 macroregioni NUTS 1 UE-27; non si presenta il controllo “Nazioni / Regioni” del wireframe.
- **Anno dei riepiloghi:** 2023 per entrambi i valori, così da usare un anno comune completo.
- **Grafico:** selezione tra reddito e compenso, con una sola serie mostrata alla volta.
- **Periodo:** gli estremi iniziali/finali si scelgono tra gli anni coperti dai dataset (2000–2023). Gli anni iniziali hanno copertura irregolare; i buchi per singola macroregione sono mantenuti come assenze, senza interpolazione. L’eventuale scelta di restringere il valore iniziale predefinito è un dettaglio UX da definire in implementazione.

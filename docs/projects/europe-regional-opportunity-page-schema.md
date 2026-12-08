# Schema pagina: opportunità e lavoro nelle regioni UE

Questa specifica descrive il progetto `europe-regional-opportunity` (`#/projects/europe-regional-opportunity`), basato sugli snapshot regionali Eurostat NUTS 2 in `public/data/`.

## Ambito e indicatori collegati

Il progetto aggrega 6 dataset annuali alla stessa scala regionale **NUTS 2** (27 paesi UE, incluse le 21 unità italiane con Bolzano `ITH1` e Trento `ITH2` separate), senza interpolazioni né riempimento a zero dei dati mancanti:

| File statico | Codice Eurostat | Indicatore e selezione | Unità e periodo |
|---|---|---|---|
| `europe-employment-rate-nuts2.json` | `lfst_r_lfe2emprt` | Tasso di occupazione, 15–64 anni, totale (`sex=T`) | `%` · 1999–2025 |
| `europe-unemployment-rate-nuts2.json` | `lfst_r_lfu3rt` | Tasso di disoccupazione, **15–74 anni**, `isced11=TOTAL`, `sex=T` | `%` · 1999–2025 |
| `europe-education-attainment-nuts2.json` | `edat_lfse_04` | Livello di istruzione 25–64 anni (`sex=T`, livelli ISCED 2011) | `%` · 2000–2025 |
| `europe-household-internet-access-nuts2.json` | `isoc_r_iacc_h` | Famiglie con accesso a internet da casa | `% famiglie` · 2006–2025 |
| `europe-life-expectancy-nuts2.json` | `demo_r_mlifexp` | Speranza di vita alla nascita (`age=Y_LT1`, `sex=T`) | `anni` · 1990–2024 |
| `europe-population-nuts2.json` | `demo_r_d2jan` | Popolazione residente al 1° gennaio (`age=TOTAL`, `sex=T`) | `persone` · 1990–2025 |

## Regole di compatibilità e visualizzazione

1. **Lavoro e digitale (Tab 1)**: mostra occupazione 15–64, disoccupazione 15–74, istruzione terziaria (`ED5-8`, 25–64 anni) e accesso a internet delle famiglie su scala percentuale comune, mantenendo esplicite in etichette e note le diverse fasce d’età e denominatori.
2. **Livelli di istruzione (Tab 2)**: impila esclusivamente le tre fasce ISCED 2011 non sovrapposte (`ED0-2`, `ED3_4`, `ED5-8`). Gli aggregati o sottocategorie sovrapposti (`ED3-8`, `ED34_44`, `ED35_45`) restano esclusi per evitare doppi conteggi.
3. **Popolazione e longevità (Tab 3)**: separa la speranza di vita (anni, fino al 2024) e la popolazione residente (persone, fino al 2025) in due grafici distinti con assi Y indipendenti.
4. **Componenti condivisi**: riutilizza `loadNormalizedDataset` (`src/data/loader.ts`) e le composizioni condivise in `src/components/` (`TerritoryPickerList`, `ZoomableChartPanel`, `ChartFloatingToolbar`).

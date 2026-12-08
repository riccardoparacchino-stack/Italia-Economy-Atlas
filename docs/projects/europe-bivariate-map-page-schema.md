# Schema pagina: mappa bivariata NUTS 1

Questa specifica descrive il progetto `europe-bivariate-map` (`#/projects/europe-bivariate-map`), costruito con i benchmark Eurostat NUTS 1 e la geometria locale `public/maps/eu27-nuts1-2024.geojson`.

## Fonti incrociate

- **Asse X (colonne 3×3)**: [household-disposable-income-per-capita-eurostat-eu-nuts1.json](../../public/data/household-disposable-income-per-capita-eurostat-eu-nuts1.json) (`nama_10r_2hhinc`, EUR per abitante).
- **Asse Y (righe 3×3)**: [compensation-per-employee-eurostat-eu-nuts1.json](../../public/data/compensation-per-employee-eurostat-eu-nuts1.json) (`nama_10r_2lp10`, EUR per dipendente, inclusi contributi sociali a carico del datore di lavoro).
- **Geometria**: [eu27-nuts1-2024.geojson](../../public/maps/eu27-nuts1-2024.geojson) (92 macroregioni EU-27 secondo NUTS 2024).

## Regole di classificazione e affidabilità

1. **Copertura esplicita**: solo le macroregioni con entrambe le osservazioni nell'anno selezionato vengono assegnate a una cella `0..8`; le altre restano con stile neutro (`--muted`).
2. **Metodi di classificazione**:
   - **Terzili (Quantili 3×3)**: divide le macroregioni osservate in tre fasce di numerosità equivalente per ciascun asse.
   - **Intervalli uguali**: divide `[min, max]` in tre bande di uguale ampiezza in euro.
3. **Legenda interattiva e scatter plot**: la selezione di una cella della griglia 3×3 evidenzia le macroregioni corrispondenti sia sulla mappa coropletica sia sul grafico a dispersione collegato, mitigando il bias visivo dovuto all'estensione geografica.

# Italia Economy Atlas Roadmap

This roadmap tracks the first data-driven POC. `docs/data-sources.md` is the
authoritative source research; `docs/data-model.md` defines normalization.

## POC goal

A user can explore one real indicator, compare at least two territories over
multiple periods, and trace the observations to an official source. No
fabricated production data is allowed.

## Delivery sequence

### Completed foundation — Done

React, TypeScript, Vite, the dashboard shell, ECharts, and the normalized
`src/data/model.ts` types are in place.

### 1. Retrieve one real ISTAT indicator — Done

**Acceptance met:** ISTAT's official `Conti economici territoriali 2022–2024`
release and Tavola 1 workbook were retrieved and verified. The workbook
contains Italy and 21 source territorial units for 2022, 2023, and 2024. The
exact download and release page are recorded in `docs/data-sources.md`.

The SDMX data host timed out, so this POC uses the release workbook's
**current-price** values (thousand euro per inhabitant), not the separate
chain-linked `L_2020` series. The release identifies 2022 as final, 2023 as
semi-definitive, and 2024 as preliminary. The longer historical SDMX series
remains a follow-up; no unreturned values are inferred.

### 2. Normalize retrieved data — Done

`npm run data:refresh` retrieves the workbook, maps its official territory
labels to the documented ISTAT codes, validates the table, and writes
`public/data/gdp-per-capita.json` using the normalized model shape.

`npm run data:refresh:eurostat` independently retrieves Eurostat dataset
`nama_10r_2gdp` and writes
`public/data/gdp-per-capita-eurostat.json`. The two source datasets remain
separate, and the dashboard now uses the Eurostat file as its primary GDP source.

### 3. Validate data and coverage — Done

The retrieval script checks the table title, unit, expected periods, all 21
territories and Italy, finite positive values, and unique territory-period
observations. The normalized model validator checks references, frequency,
periods, metadata, uniqueness, and finite values. Missing source data causes
the refresh to fail rather than being replaced with zero.

The Eurostat retrieval validates the JSON-stat dataset identity, dimensions,
unit, territory codes and labels, all 25 years from 2000–2024, and all 550
expected finite positive observations before writing the normalized file.

### 4. Visualize the POC — Done

The dashboard loads `public/data/gdp-per-capita-eurostat.json` and uses ECharts
to display the Eurostat 2000–2024 regional series. Piemonte and Lombardia are
selected initially; the legend enables comparison with all other NUTS 2 units.
The ISTAT workbook remains available as a separate static dataset but is not
loaded into the dashboard. Source links, unit, update information, and
limitations are visible.

### 5. Evaluate POC viability — Partial

The complete retrieval-to-chart flow works with real official data. It
demonstrates the static pipeline and visualization, but the available
downloadable table covers only three years and is nominal. For longer
inflation-adjusted comparisons, restore access to ISTAT's historical
chain-linked `L_2020` series and verify its current edition before replacing
or extending the POC dataset.

The original POC pipeline downloads an Excel workbook. The separate Eurostat
API pipeline now demonstrates reproducible API-only generation without
replacing or mixing the existing ISTAT dataset.

### 6. Official API audit and Eurostat pipeline — Done

- **ISTAT SDMX API — Not viable in this audit run.** Tested data and
  constraint requests timed out at the transport layer. This is not evidence
  that the GDP dataset is missing; earlier research records successful
  responses and historical observations.
- **Eurostat Statistics API — Viable and implemented.** Dataset
  `nama_10r_2gdp` is retrieved without credentials as JSON-stat 2.0. The
  pipeline validates 21 Italian NUTS 2 units plus Italy, with 25 annual
  observations per territory for 2000–2024 (550 observations total). Values
  are returned in €100 increments and use Eurostat NUTS codes. The dataset
  update timestamp is stored in metadata notes; there is no edition selector
  or historical snapshot facility.
- **ISTAT workbook download — Partially viable for automated file retrieval,
  but not an API.** It remains the current pipeline source and covers only
  2022–2024.

**Recommendation:** Use the Eurostat dataset for API-based refreshes when its
source, precision, current codes, and revision policy are acceptable. Keep it
separate from the ISTAT workbook data. An ISTAT-only API pipeline remains
blocked until ISTAT SDMX access is restored.

## Out of scope

Employment and unemployment remain unimplemented. Do not mix the POC's
current-price GDP with chain-linked `L_2020` values, infer missing
observations, or aggregate Bolzano and Trento without an explicit rule.

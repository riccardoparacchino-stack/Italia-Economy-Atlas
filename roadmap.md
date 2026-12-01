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

## Planned extension — CCNL and purchasing power

This is a phased documentation plan, not an assertion that the sources or
calculations are already implemented. Preserve both existing GDP refresh
pipelines, static files and Eurostat-backed dashboard behavior throughout.
Source evidence and unresolved limitations are in
[`docs/data-sources.md`](docs/data-sources.md); models are in
[`docs/data-model-contracts.md`](docs/data-model-contracts.md),
[`docs/data-model-inflation.md`](docs/data-model-inflation.md) and
[`docs/data-model-fiscal.md`](docs/data-model-fiscal.md); calculation rules
are in [`docs/calculation-methodology.md`](docs/calculation-methodology.md).

### Source-validation checkpoint — partial

A first source-aligned month is documented: the Federmeccanica–Assistal
metalworking CCNL's C3 (former level 5) tabular-minimum adjustment of
€137.52 per month, effective 1 June 2024, and ISTAT national FOI excluding
tobacco at 119.5 points for June 2024 (base 2015=100). The CNEL historical
workbook lists this agreement family under code C011; the exact CNEL record
for the 5 February 2021 version remains unverified. These are a contractual
minimum **adjustment** and an FOI index level, not a full contractual minimum,
actual salary, or purchasing-power result. The increase's cited 6.9% basis is
IPCA-NEI, not FOI.

**Next source-validation action:** obtain and verify the official wage table
showing the C3 minimum immediately before and after the June 2024 adjustment,
with its agreement/version, component and source locator. The FOI download
format and one extraction are verified, but a repeatable refresh and the
2026 base/methodology break still need explicit handling.

**Next implementation step, after that source gate:** add a manually curated
static JSON fixture for the verified dated C3 wage-level row(s) and the
matching FOI observation, then a focused validator that checks provenance,
units, effective dates, series/base and missing values. Keep it separate from
GDP and do not build a broad CNEL scraper or dashboard feature in this step.

### Phase A — Source feasibility and provenance — Partial

- Select an initial, bounded set of CNEL agreements and classifications.
  **Partial:** the C011 metalworking agreement family and C3 2024 minimum
  adjustment are identified; the exact CNEL version record and full minimum
  table are still open.
- Confirm archive records, source document access, rights/terms, version
  history, wage-table components and effective dates. Do not proceed to a
  general automated CNEL feed unless a stable bulk source and schema are
  demonstrated.
- Verify the exact official ISTAT FOI series, tested Excel download route,
  base-specific historical ranges, 2026 base/methodology change and revision
  policy. **Partial:** one June 2024 value and one download/parse are verified;
  repeatable refresh and cross-base treatment remain open.
- Select tax-year rules and INPS worker-contribution rules for a documented
  reference employee profile. Resolve local tax/additional charges scope.
- **Gate:** publish a source inventory with tested records and known coverage;
  otherwise narrow or defer the affected calculation.

### Phase B — Normalize FOI and contract minima

- Start with the narrow manually reviewed sample only after the full C3
  minimum table and exact CNEL agreement record are confirmed.
- Add source-specific Node retrieval/curation scripts that write static JSON
  under `public/data/`; no React-to-provider requests, backend or database.
- Normalize FOI as monthly index observations with series/base metadata.
- Normalize agreement versions separately from classification-level gross
  wage tables; retain source document, parties, effective interval, components,
  units and extraction/review status.
- Validate duplicate keys, effective-date overlaps, missing values, contract
  amendments and source/territory/code identity. Keep GDP datasets untouched.
- **Gate:** an independent reviewer can trace each minimum and index value to
  an official source document/table.

### Phase C — Version fiscal and contribution rules

- Curate effective-dated IRPEF bracket/rule records by tax year and the
  explicitly included national tax rules.
- Add employee-side INPS contribution parameters only for supported worker
  categories, including applicable bases, caps and exceptions; never apply an
  undifferentiated national rate.
- Record statutory/administrative source references and require a rule review
  on each annual change. MEF declaration aggregates are not parameter inputs.
- **Gate:** test rule versions against official examples or independently
  reviewed calculations before enabling net estimates.

### Phase D — Validate scenarios before presentation

- Implement only after source gates: gross-to-net estimates for a declared
  profile, FOI-adjusted salary comparisons, real-wage evolution, and an
  explicitly defined cumulative shortfall.
- Keep personal salary scenarios distinct from CCNL-minimum erosion; the latter
  is a contract benchmark and does not establish actual earnings or losses.
- Add fixtures spanning tax-year changes, wage-renewal dates, FOI rebasing and
  missing-source periods; show assumptions and coverage beside outputs.
- **Gate:** independently reproduce the calculations and verify that changing
  profile/rule assumptions changes outputs as expected.

### Phase E — Dashboard integration

- Only after the data and calculation gates pass, add an opt-in wage/purchasing
  power view using validated static JSON.
- Preserve the current GDP view and its source-specific units, periods, codes
  and metadata. No new framework, backend, database or upstream browser access.
- Track deployment/update timestamps and display source vintages, rule versions,
  limitations and model assumptions.

**Current status:** source validation is partial for one CCNL/FOI month. No
CCNL/FOI, MEF tax-rule or INPS contribution pipeline, wage model
implementation, calculation engine or UI exists. Existing GDP data and
pipelines remain unchanged.

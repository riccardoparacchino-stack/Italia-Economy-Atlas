# Italia Economy Atlas Roadmap

This roadmap tracks the first data-driven POC. `docs/data-sources.md` is the
authoritative source evidence; [`docs/data-model.md`](docs/data-model.md)
defines the existing normalized MVP model, and the proposed source-specific
models are documented separately.

## POC goal

A user can explore one real indicator, compare at least two territories over
multiple periods, and trace the observations to an official source. No
fabricated production data is allowed. A Projects POC also compares a selected
territory's GDP per inhabitant with Italy's reported national value.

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
separate. The Eurostat dataset powered the original Italian GDP dashboard and
continues to support the Projects POC.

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

The original Italian GDP dashboard loads `public/data/gdp-per-capita-eurostat.json`
and displays the Eurostat 2000–2024 series. Its composition is retained as
unrouted legacy code after the European dashboard was introduced. The ISTAT
workbook remains a separate static dataset.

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

### 7. Regional GDP comparison project — Done

Projects contains one working POC that reads the normalized Eurostat dataset
and compares a selected 2024 territorial GDP-per-inhabitant observation with
Eurostat's Italy observation for the same year. The project automatically uses
the latest year available in the dataset; the current file ends in 2024.

- The reference is Italy's reported national GDP per inhabitant, not an
  unweighted arithmetic average of the 21 NUTS 2 units.
- The result reports the value, percentage deviation from the national figure,
  a status (`above`, `below`, or `within`), and rank-derived top percentage.
- `Within average` means within ±5% of the national value. The threshold is a
  presentation rule for this POC, not a Eurostat classification.
- Rank and top percentage use the 21 source territorial units. Bolzano and
  Trento remain separate; no 20-region aggregation is inferred.
- Disabled monthly-installment and CCNL fields are future wage-feature
  placeholders and do not affect the GDP result. No wage calculation is
  implemented by this project.

This POC adds no data pipeline or upstream browser request. It consumes the
existing `public/data/gdp-per-capita-eurostat.json` static dataset.

### Eurostat regional and EU macroregional benchmarks — Refresh implemented

The separate `npm run data:refresh:eurostat:regional` pipeline retrieves
Eurostat `nama_10r_2hhinc` (net disposable household income per inhabitant) and
`nama_10r_2lp10` (compensation per employee), validates their selections and
actual coverage, and writes separate normalized JSON files for Italy's 21
NUTS 2 units and the EU27's 92 NUTS 1 macroregions. Italy keeps Bolzano and
Trento separate. The EU series use the official NUTS 2024 code list and are
distinct from the Italian NUTS 2 files. The EU NUTS 1 files now feed the
European Dashboard; the Italian files remain available for future features.
These benchmarks do not replace or change the GDP comparison POC.

The Italian extracts contain 550 income observations through 2024 and 528
compensation observations through 2023. The EU NUTS 1 extracts contain 1,976
income observations and 2,199 compensation observations through 2023. Both EU
selections have complete coverage across all 92 macroregions in 2023; 2024 is
not complete. Earlier missing cells are omitted, not converted to zero. The
monthly GitHub Actions workflow can also be started manually; it opens or
updates a review PR only when a source vintage or normalized data changes.

Geography is pinned to NUTS 2024. The code list and crosswalk need review when
Eurostat's NUTS 2027 classification takes effect; do not silently mix NUTS
editions. These series are macroeconomic benchmarks, not personal salaries.

These are regional economic benchmarks, not personal salary estimates:
household disposable income is per inhabitant, while ESA 2010 compensation per
employee includes employer social contributions. Neither should be presented
as net pay, an individual's gross salary, or a CCNL minimum.

### Europe income and rent project — Implemented

The Projects page now has Nazioni and Macroregioni modes. Countries compare
Eurostat net disposable household income per inhabitant with the HICP actual
rent-price index. Both are charted as 2015=100 indices, while the static files
retain original source values and provenance. The source/API selections,
retrieval vintage, and measured annual coverage are recorded in
[`docs/data-sources.md`](docs/data-sources.md).

The refresh command `npm run data:refresh:eurostat:income-rents` writes the
country+NUTS 1 income extract and the national HICP extract as normalized
static JSON. Eurostat's API responded successfully in this environment; the
script verifies dataset identities, selections, geography, periods, values,
and the 2015 base. Income has 2,644 observations across 27 countries and 92
NUTS 1 macroregions (2000–2024); 2023 is complete, while 2024 has 12/27
country and 20/92 macroregion observations. HICP has 787 observations for 27
countries (1996–2025), complete from 2001. The source currently returns
`INX_A_AVG`, not legacy `I15`; all 27 2015 values were verified as 100.

Macroregion mode shows only the verified income observations. No regional
HICP series is copied or estimated. Missing observations remain absent, source
coverage is shown in the page, and the browser reads static JSON only.

### European macroregional dashboard — Implemented

Dashboard consumes the two EU27 NUTS 1 benchmark files and displays a GISCO
NUTS 2024 choropleth, indicator and year filters, coverage and range summaries,
a top/bottom comparison, a selected macroregion's time series, and a table with
CSV export. The map geometry is stored locally and filtered to the 92 EU27
NUTS 1 units; the browser makes no Eurostat or GISCO requests. The previous
Italy-only GDP dashboard remains as unrouted legacy code. GDP remains available
to Projects but is not yet a European Dashboard indicator.

### Demography, housing and quality-of-life catalog — Eurostat snapshots extracted

[`docs/data-catalog.md`](docs/data-catalog.md) lists implemented data snapshots
separately from proposed files, records source/access evidence, and maps
candidate indicators to possible use cases. The repeatable Eurostat catalog
pipeline now produces 25 static snapshots containing 228,353 numeric
observations; exact selections and measured coverage are documented in the
catalog and output metadata. Coverage is not a complete panel, and these
snapshots are not yet integrated into new dashboard views. OMI quotations
remain access-gated; City Statistics broad queries returned HTTP 413; public
IDISE archives have not yet been normalized. No OMI, City Statistics, or IDISE
data extraction is claimed.

## Out of scope

Employment and unemployment snapshots now exist at NUTS 2, but are not yet
integrated into a dashboard. Preserve their distinct age ranges and do not mix
the POC's current-price GDP with chain-linked `L_2020` values, infer missing
observations, average the 21 per-capita figures without population weights, or
aggregate Bolzano and Trento without an explicit rule. The regional GDP
comparison POC does not calculate wages.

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

### Source-validation checkpoint — sample verified

The manually reviewed C011/FOI fixture is limited to two effective dates; its
June 2024 minimum is derived from the prior minimum and published adjustment.
The matching FOI observations share the 2015 base, but the 2026 ECOICOP v2
break prevents extending this comparison across the base change with the
linking coefficient alone. Values, provenance and source limitations are
maintained in [`docs/data-sources.md`](docs/data-sources.md) and
[`docs/data-model-contracts.md`](docs/data-model-contracts.md). The exact CNEL
record and broader wage history remain open.

**Completed:** the isolated C3/FOI fixture and validator record this bounded
sample. They are separate from GDP and are not loaded by the dashboard.

### CCNL historical coverage audit — completed 1 December 2026

The source audit rates the five contract families C011 **B**, A011 **B**,
H011 **A**, I100 **B**, and F012 **A**. These ratings apply only to the tested
periods; they do not mean complete historical coverage. The detailed evidence
matrix and rating definitions are maintained in
[`docs/data-sources.md`](docs/data-sources.md). No automated extraction was
tested.

**Recommended bounded scope: F012 Edilizia Cooperative, level I / parameter
100.** A separate fixture validates the 2025–2027 component tables and is not
loaded by the dashboard. The source audit finds no verified 2024 observation;
the 2022–2023 table lacks full component totals, and the 2023–2025 arithmetic
reconciliation establishes base pay only. Therefore, extending the component
fixture into a continuous historical series remains **NO-GO**. Detailed dates,
values, provenance, and evidence gates stay in the source audit.

### Phase A — Source feasibility and provenance — Partial

- **Completed:** the five-family coverage audit and bounded F012 validation
  are recorded in the source audit. No general CNEL feed or automatic PDF
  extraction is ready.
- **Sample verified:** the C011/FOI sample is bounded; its exact CNEL version
  and wider wage history remain open.
- Confirm archive records, source document access, rights/terms, version
  history, wage-table components and effective dates. Do not proceed to a
  general automated CNEL feed unless a stable bulk source and schema are
  demonstrated. PDF/HTML/image-based contract extraction was not tested in the
  coverage audit.
- Verify the exact official ISTAT FOI series, tested Excel download route,
  base-specific historical ranges, 2026 base/methodology change and revision
  policy. **Sample verified:** June 2023 and June 2024 values are both on the
  2015 base. The 1.214 coefficient changes the reference base but does not
  remove the ECOICOP v2 break; comparable 1996–2025 reconstruction, repeatable
  refresh and any 2026-spanning method remain open.
- Select tax-year rules and INPS worker-contribution rules for a documented
  reference employee profile. Resolve local tax/additional charges scope.
- **Gate:** publish a source inventory with tested records and known coverage;
  otherwise narrow or defer the affected calculation.

### Phase B — Normalize FOI and contract minima

- **Initial sample implemented:** the manually reviewed C3/FOI fixture records
  source evidence, the derived June 2024 minimum, and the unresolved CNEL
  version identifier. The validator enforces the fixture's exact date scope.
  Do not infer further contract history from it.
- **F012 fixture implemented:** the separate cooperative level-I / parameter
  100 fixture records 2025–2027 component observations and is checked by a
  dedicated CLI and Node tests. It does not include F012 2018–2023 or bridge
  the NO-GO 2023–2025 gap.
- Add source-specific Node retrieval/curation scripts that write static JSON
  under `public/data/`; no React-to-provider requests, backend or database.
- Normalize FOI as monthly index observations with series/base metadata.
- Until ISTAT publishes a comparable ECOICOP v2 historical reconstruction or
  a specific bridge method, validate calculations only within one consistent
  historical FOI series; do not splice across the 2026 break with `1.214`
  alone.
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
- Preserve the European macroregional dashboard and the Projects GDP
  comparison POC, along with GDP datasets and their source-specific units,
  periods, codes and metadata. No new framework,
  backend, database or upstream browser access.
- Track deployment/update timestamps and display source vintages, rule versions,
  limitations and model assumptions.

**Current status:** the C011/FOI and F012 fixtures are bounded, manually
curated samples; neither has an automated source refresh. The Eurostat regional
income and compensation datasets have a separate static refresh script and
monthly/manual pull-request workflow; they are macro benchmarks used by the
European Dashboard. No production CCNL, FOI, tax-rule or contribution pipeline,
personal salary calculation engine, or wage dashboard exists. The source and
continuity gates above remain open; existing GDP data and pipelines are
unchanged.

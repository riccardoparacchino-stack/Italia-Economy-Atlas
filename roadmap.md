# Italia Economy Atlas Roadmap

This roadmap tracks the first data-driven POC. `docs/data-sources.md` is the
authoritative source evidence; [`docs/data-model.md`](docs/data-model.md)
defines the existing normalized MVP model, and the proposed source-specific
models are documented separately.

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

### Source-validation checkpoint — sample verified

FIM-CISL's June 2023 table records the Federmeccanica–Assistal CCNL C3
(former level 5) contractual minimum at **€1,993.04 gross per month** from
1 June 2023. The joint signatories' June 2024 release records a
**€137.52/month** increase effective 1 June 2024; adding that documented
increase gives **€2,130.56 gross per month** for the same contractual
minimum. Preserve this arithmetic as derived provenance. These are
contractual minima, not actual worker salaries. The increase's 6.9% basis is
IPCA-NEI, not FOI.

The matching ISTAT FOI-excluding-tobacco observations are **118.6** for June
2023 and **119.5** for June 2024, both base 2015=100. ISTAT changed the FOI
base to 2025=100 from January 2026 and publishes a 1.214 linking coefficient
to the 2015 base. However, the ECOICOP v2 change creates a series-continuity
break; the coefficient alone is not a historical backcast. Keep the two
sample observations within their common 2015-base series and do not bridge
through 2026 until ISTAT's 1996–2025 reconstruction or a specific official
bridge method is available.

The CNEL historical workbook lists this agreement family under code C011;
the exact CNEL record for the 5 February 2021 version and a wider historical
wage table remain open.

**Completed implementation step:** add a narrowly scoped, manually curated
static JSON fixture containing the two C3 minimum levels, the documented
adjustment, and the June 2024 FOI observation; add a focused validator and
tests for required fields, provenance, units, effective dates, derived-value
consistency and the no-interpolation/no-extrapolation boundary. The fixture
remains separate from GDP and is not loaded by the dashboard.

### CCNL historical coverage audit — completed 1 December 2026

The five-contract audit in [`docs/data-sources.md`](docs/data-sources.md)
classifies C011 as **B**, A011 as **B**, H011 as **A**, I100 as **B**, and
F012 as **A**. A means dated table values are directly available to verify for
the cited periods, not that the whole contract history is complete. B marks
partial coverage, unresolved versions, or additional geographic/classification
dimensions. No automated extraction was tested for any contract.

**Recommended next CCNL: F012, construction industry/cooperatives.** The
manual validation has now confirmed one bounded scope: **Edilizia Cooperative,
level I / parameter 100**, with Fillea tables effective 1 February 2025,
1 March 2026 and 1 March 2027. The signed 21 February 2025 agreement and
Legacoop confirmation establish that the renewal is final; Fillea's index
still carries a stale “ipotesi” label and 29 January date. The CNEL-derived
record identifies F012, deposit date 10 March 2025, effective date
1 February 2025 and expiry 30 June 2028. Direct CNEL archive retrieval returned
HTTP 403, so record metadata was cross-checked through a CNEL-derived listing
and the signed agreement.

For cooperative level I / parameter 100, Fillea's PDF gives monthly totals
(excluding the territorial sector allowance, ITA) of €1,609.27 from
1 February 2025, €1,659.27 from 1 March 2026 and €1,709.27 from
1 March 2027. The underlying components and source limitations are documented
in [docs/data-sources.md](docs/data-sources.md). Do not combine these values
with the industry schedule or local supplements. The signed agreement contains
a level VIII row absent from Fillea's summary PDF; the selected level I values
match.

H011 remains the simpler alternative for extraction because Confcommercio
publishes HTML tables, but its verified period is shorter. C011 remains only
a two-date C3 sample; I100 has a 2018 table and current 2026 image tables but
no verified intervening schedule; A011 has national agreements and adjustments
but local CPL wage-setting and incomplete class-by-date values. The linked-code
date ranges in CNEL workbooks are not wage-table coverage.

**Completed bounded implementation:** a separate static F012 cooperative
fixture now records level I / parameter 100 for the three validated effective
dates, including base pay, contingency, EDR, monthly total, hourly rate and
source provenance. Its dedicated dependency-free validator and Node tests
enforce the exact dates, values, arithmetic, source IDs, and exclusion of ITA,
actual salaries, interpolation and extrapolation. Run
`npm run data:validate:f012` and `npm run test:f012`. The fixture is not
loaded by the dashboard and does not alter GDP or the existing C011/FOI sample.

### F012 cooperative 2018–2023 historical audit — completed

The evidence matrix in
[`docs/data-sources.md`](docs/data-sources.md) shows that 2018, 2019 and 2020
are directly comparable component tables for cooperative level I, with minimum
base pay, contingency, EDR, monthly total and hourly rate. The Fillea index
links only one 2022/2023 PDF for both 2022-03-01 and 2023-07-01; it is a
“nuovi minimi” parameter table, not a component table. Directly verified
2022/2023 values are the level-I / parameter-100 base-minimum increases:
€965.21 from 2022-03-01 and €1,005.21 from 2023-07-01. Contingency, EDR,
component-based monthly total and hourly rate are unavailable in that
presentation. No 2024 cooperative wage observation was identified.

The 2025–2027 fixture resumes a component-based presentation: €1,085.21,
€1,135.21 and €1,185.21 base pay, with contingency €513.73 and EDR €10.33
at all three dates, excluding ITA. It therefore does not have a verified
2024 bridge or a 2022/2023 contingency/EDR/total series. The stable
same-date base-pay sequence is direct only for selected observations:
€878.21 (2018), €888.21 (2019), €913.21 (2020), €965.21 (2022),
€1,005.21 (2023) and €1,085.21 (2025), but 2021 and 2024 observations remain
missing and the 2022/2023 PDF does not supply the full components.

**Recommendation: NO-GO** for extending the existing F012 component fixture
with 2018–2023 without a separate, documented data type or verified
component-table source. The current 2025–2027 fixture is valid as a bounded
three-date component sample. A **CONDITIONAL GO** would require a distinct
“base-minimum only” series and should not claim one continuous component or
gross-total series.

**Minimum evidence required before implementation:**

1. The separate F012 cooperative agreement texts for 2018, 2022 and 2025,
   with the exact level-I / parameter-100 definitions and effective clauses.
2. Component-based cooperative wage tables for 2022-03-01 and 2023-07-01,
   or an authoritative component reconciliation showing the exact relationship
   between “nuovi minimi” and base pay, contingency, EDR and monthly total.
3. A verified 2024- or 2025-pre-February observation, as applicable, and
   confirmation that no renewal took effect with a different date in between.
4. One authoritative statement of hourly working-time/convention continuity
   across 2018–2025 and confirmation of what the published hourly rates include.
5. A complete local ITA/EVR scope decision, including whether any are national
   or territorial and whether they are intentionally excluded.

Until these gates are met, keep 2018–2023 out of the existing component
fixture. Do not interpolate or use the 2022 increase to fill 2021/2024 or
derive undocumented contingency/EDR totals. PDF extraction automation remains
untested; no general CNEL feed should be started before manual evidence gates
are met.

### F012 cooperative 2023–2025 continuity audit — completed

The 2023 “nuovi minimi” presentation and the 2025 component table do not
establish a complete historical bridge. The 2023-07-01 level-I / parameter-100
value of €1,005.21 is directly verified. The 2025 economic agreement directly
verifies an €80.00 parameter-100 first tranche effective 2025-02-01, and the
2025 component table directly verifies base pay €1,085.21, contingency
€513.73, EDR €10.33, monthly total €1,609.27 excluding ITA and hourly rate
€9.30.

The arithmetic €1,005.21 + €80.00 = €1,085.21 is consistent, but it is only
a **derived base-pay reconciliation**. The 2023 PDF does not label its
“nuovi minimi” value as a minimum base-pay component or supply contingency,
EDR, monthly total or hourly rate. No separate 2024 cooperative wage table or
adjustment was found in the official Fillea, Legacoop or ANCE sources checked.
The agreement-signature date 2025-02-21 is distinct from the 2025-02-01
economic effective date and should not be substituted for it.

**Reliability decision: NO-GO** for connecting 2018/2022/2023 historical
components to the 2025–2027 component fixture as one continuous series.
The existing 2025–2027 sample remains unchanged. A **CONDITIONAL GO** is
possible only for a separately labelled parameter-100 base-minimum series
after official reconciliation proves that €1,005.21 and €1,085.21 use the
same base-pay convention. It would not become a component or gross-total series.

**Minimum additional evidence before implementation:**

1. A component-based F012 cooperative 2023 table or the 2023 agreement text
   defining the “nuovi minimi” value and its relation to base pay.
2. An official 2024 cooperative wage table or adjustment, or a signatory
   document confirming no separate 2024 economic change.
3. The complete 2022 agreement and 2025 renewal text establishing level I /
   parameter 100 equivalence and the scope of each increase.
4. The 2023 and 2025 contingency/EDR, monthly-total and hourly conventions,
   including working-time assumptions.
5. An ITA/EVR and territorial/local-supplement reconciliation, so excluded
   amounts are not silently inferred.

Do not fill 2024 or 2023 component fields through interpolation or an
unverified carry-forward of 2025 values.

### Phase A — Source feasibility and provenance — Partial

- **Completed:** audit five CNEL contract families and classify the accessible
  historical wage evidence (C011 B, A011 B, H011 A, I100 B, F012 A). Manually
  validate F012 cooperative level I / parameter 100 for the three effective
  dates 2025-02-01, 2026-03-01 and 2027-03-01. The 2025 renewal is final;
  its exact agreement identity is corroborated by the signed text and a
  CNEL-derived public record, while direct CNEL-host retrieval returned 403.
  Complete the 2018–2023 cooperative evidence audit: 2018–2020 component
  tables are verified, while the 2022/2023 PDF is a parameter-based “nuovi
  minimi” presentation with missing components and no 2024 observation. Keep
  2018–2023 out of the component fixture: NO-GO pending the evidence gates
  documented in this section. The 2023–2025 continuity audit is also NO-GO:
  base-pay values reconcile only as a derived arithmetic step, while 2024
  observations and the 2023 component structure remain missing.
- **Sample verified:** C3 minimums effective June 2023 and June 2024 are
  documented from FIM-CISL materials; the latter is derived from the prior
  minimum plus the reported tranche. The exact CNEL version record and wider
  wage history remain open.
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
- Preserve the current GDP view and its source-specific units, periods, codes
  and metadata. No new framework, backend, database or upstream browser access.
- Track deployment/update timestamps and display source vintages, rule versions,
  limitations and model assumptions.

**Current status:** the C011 two-date minimum sample and June 2024 FOI
observation remain source-verified, with the 2024 minimum explicitly derived.
The separate F012 cooperative level-I sample covers three published dates
(2025–2027) and has a dedicated fixture validator and focused Node tests.
Neither sample has an automated source refresh; PDF extraction is untested.
The F012 2018–2023 component history has a NO-GO extension decision, and the
F012 2023–2025 component bridge also has a NO-GO decision. Missing 2024
components, 2023 component reconciliation and exact classification/effective
transitions remain open. Direct CNEL archive retrieval, the exact C011 CNEL
version, repeatable FOI refresh and cross-2026 FOI continuity also remain open.
No CCNL/FOI, MEF tax-rule or INPS contribution pipeline, wage model
implementation, calculation engine or dashboard integration exists. Existing
GDP data and pipelines remain unchanged.

# Architecture

## Current scope

This repository contains a static React dashboard for EU27 NUTS 1 Eurostat
household disposable income and employee compensation, plus Projects pages for
an Italian GDP comparison and a European income/rent trend. The GDP comparison
compares one Italian territory's latest available GDP per capita
(currently 2024) with Italy's national value. It reports
percentage deviation, a status within a documented ±5% band, and rank among
the 21 source territorial units.
The Projects index opens the GDP comparison form or the “Reddito e affitti in
Europa” page. The latter compares country-level net disposable household
income with the national HICP actual-rent price index, both re-indexed to
2015=100; its NUTS 1 mode is income-only.
The GDP form selects a region or autonomous province and reads that unit's GDP
value from the static dataset.
Monthly-installment and CCNL controls are disabled wage-feature placeholders
and do not affect the result. The national Eurostat observation is the
benchmark; the 21 territorial values are not averaged without population
weights. The top percentage is the selected unit's descending rank divided by
the 21 units. This POC does not calculate wages. The ISTAT workbook and
Eurostat API retrieval scripts produce separate normalized GDP datasets; the
Projects POC consumes the Eurostat GDP dataset. The previous Italy-only GDP
dashboard composition is retained as unrouted legacy code. Employment and
unemployment remain unimplemented. CCNL, inflation, fiscal and contribution
models described in the linked documents are planned wage extensions, not
existing application functionality. Separate Eurostat household-income and
employee-compensation datasets are refreshed into `public/data/`; the EU27
NUTS 1 files feed the Dashboard, while Italian NUTS 2 files remain available
for future features. These NUTS 2024 benchmarks do not implement a salary
calculator. One
manually curated C3/FOI sample and a
standalone validator exist for source/schema validation; neither the Dashboard
nor Projects POC loads that sample. A separate F012 Edilizia Cooperative fixture and
standalone validator cover three 2025–2027 component observations; the
application does not load it either.

## Responsibilities

- `src/components/` contains reusable presentation components.
- `src/components/ui/` contains shadcn/ui primitives used by the dashboard shell.
- `src/features/workspace/WorkspacePage.tsx` owns the shared shell, route
  breadcrumb in the top bar, and the closed-by-default sidebar behavior for
  second-level pages.
- `src/features/dashboard/DashboardPage.tsx` loads the two EU27 NUTS 1 benchmark datasets and composes the European map, regional comparisons, selected-region trend, filters, table and source notes.
- `src/features/dashboard/ItalyDashboardLegacyPage.tsx` retains the previous Italy-only GDP dashboard code; it is not routed by the app shell.
- `src/features/projects/` contains the Projects index, GDP comparison POC, and Europe income/rent page. The pages read normalized Eurostat JSON and do not call an upstream provider.
- `src/data/` contains the normalized application model and its runtime
  validator, rather than exposing ISTAT response objects. See [the data
  model](data-model.md).
- `public/data/` holds normalized, static JSON datasets served by Vite.
- [`data-catalog.md`](data-catalog.md) inventories implemented snapshots and
  proposed future datasets with evidence/access status; candidate files and
  pipelines are not represented as already available.
- `scripts/fetch-istat-gdp.mjs` retrieves and validates the official ISTAT
  workbook and writes `public/data/gdp-per-capita.json`.
- `scripts/fetch-eurostat-gdp.mjs` retrieves and validates Eurostat
  `nama_10r_2gdp` and writes the distinct
  `public/data/gdp-per-capita-eurostat.json`.
- `scripts/fetch-eurostat-regional-benchmarks.mjs` retrieves Eurostat household
  income and employee-compensation datasets separately and writes normalized
  static files. Its refresh workflow proposes changes through a PR; React
  continues to consume only datasets explicitly connected to a feature.
- `scripts/fetch-eurostat-income-rents.mjs` retrieves national and NUTS 1
  household-income observations plus national HICP actual-rent observations.
  The two files retain original source values; the page derives comparable
  2015-based indices and does not infer a macroregional rent series.
- `scripts/fetch-eurostat-catalog.mjs` retrieves explicitly selected public
  Eurostat datasets and writes separate normalized files with source dimension
  codes, labels, status flags and measured coverage. OMI and broad City
  Statistics retrieval are not part of this public API pipeline.
- `public/data/ccnl-foi-sample.json` contains the bounded, manually curated
  C3/FOI validation sample. `scripts/ccnl-foi-validator.mjs` validates its
  records and provenance; `scripts/validate-ccnl-foi-sample.mjs` is its
  command-line entry point. This sample is not consumed by browser code.
- `public/data/ccnl-f012-cooperative-sample.json` contains only the validated
  F012 Edilizia Cooperative level I / parameter 100 observations for
  2025-02-01, 2026-03-01 and 2027-03-01.
  `scripts/ccnl-f012-validator.mjs` validates required fields, provenance,
  component arithmetic and exact coverage.
  `scripts/validate-ccnl-f012-sample.mjs` is the command-line entry point.
  `scripts/ccnl-f012-validator.test.mjs` provides focused Node tests.
- `npm run data:validate:ccnl-foi` and `npm run test:ccnl-foi` operate on the
  C3/FOI sample. `npm run data:validate:f012` and `npm run test:f012` operate
  on the F012 sample. These scripts are validation tooling, not dashboard
  features or source refresh pipelines.
- `src/features/dashboard/` fetches generated normalized Eurostat JSON and the
  local NUTS GeoJSON map asset, then presents them with ECharts. Browser code
  never calls Eurostat, ISTAT or GISCO.
- Future source-specific scripts may produce separate normalized static
  contract, FOI, fiscal-rule and contribution-rule datasets. Their proposed
  contracts are documented in [contract data models](data-model-contracts.md),
  [inflation data models](data-model-inflation.md), and [fiscal data
  models](data-model-fiscal.md). Production retrieval, broader datasets and
  application integration are not implemented; data availability/access must
  be revalidated before committing to ingestion.
- [Calculation methodology](calculation-methodology.md) defines a proposed
  reproducible scenario boundary; it is not a payroll engine or tax advice.

## Data boundary

Each retrieval script maps one source to the stable normalized model and
rejects invalid data. Source datasets stay separate; the Dashboard validates
and loads the EU NUTS 1 income and compensation JSON, while the Projects POC
loads Italy's Eurostat GDP JSON. The Europe income/rent page loads separate
country+NUTS 1 income and country HICP files. Map geometry is derived from the official
GISCO NUTS 2024 level-1 GeoJSON and stored in `public/maps/`. No backend,
database, authentication, or client-side upstream request is used.

## Planned CCNL and purchasing-power extension

The planned extension preserves the GDP datasets and their current loading
path. It adds no backend or database: reviewed upstream documents/data are
retrieved or curated by scripts, normalized into versioned files under
`public/data/`, and consumed in the browser. Data models remain separate by
source and concept; CCNL legal minima, FOI index values, fiscal parameters,
contribution parameters, and derived scenarios must not be collapsed into one
untraceable series.

The first manually reviewed C3/FOI sample and its strict validator are in
place. A separate F012 cooperative level-I fixture and validator cover only
three 2025–2027 component observations. Neither sample is loaded by the
dashboard. Historical F012 2018–2023 and 2023–2025 component continuity remain
NO-GO pending source reconciliation; this is documented in
[the source audit](data-sources.md), not implemented as interpolation or
additional data.
Next work remains gated on source/version verification and repeatable
retrieval: CNEL's web archive did not establish a stable bulk/API contract;
ISTAT FOI's historical endpoint and coverage need verification; and
tax/contribution rules require year-specific legal validation. These are
gates, not assumptions that data can already be automated. See
[the roadmap](../roadmap.md) and [the source audit](data-sources.md).

## UI foundation

The UI keeps a small ownership boundary within the product:

- `src/components/ui/` contains locally owned shadcn primitives.
- `src/components/` is reserved for shared, domain-neutral compositions; it is currently empty.
- `src/features/<feature>/` contains product screens, feature layouts, domain concepts, and business logic.
- `src/styles.css` owns global styles, semantic light/dark CSS variables, Atlas typography choices, and Tailwind v4 theme mappings.
- `components.json` configures shadcn CLI output and aliases; Vite resolves `@/` to `src/`.

Dashboard and Projects compose the primitives they need. The Dashboard's charts use ECharts; the installed shadcn `ChartContainer` is a Recharts primitive and is not part of those Dashboard visualizations. Local shadcn files are project code, not automatically synchronized registry output. Reusable patterns should first prove useful in product features before anyone considers promoting them to a future shared Design System. No separate Design System package or token layer exists. See the [UI design system](ui/design-system.md) for detailed placement and contribution rules.

## Runtime

Vite serves and builds the application. React owns UI rendering, shadcn/ui
provides the component foundation, and ECharts renders the EU NUTS 1
choropleth, ranking and selected-region trend. The browser makes same-origin
requests for normalized static JSON and local map geometry only. No backend,
database, authentication, or client state library is used.


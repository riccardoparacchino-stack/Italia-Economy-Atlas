# Architecture

## Current scope

This repository contains a static React dashboard with an indicator selector,
GDP KPI values, a regional historical trend, and source/update metadata. The
ISTAT workbook and Eurostat API retrieval scripts produce separate normalized
GDP datasets. The dashboard consumes the Eurostat API dataset;
other indicators remain unavailable. CCNL, inflation, fiscal and contribution
models described in the linked documents are planned extensions, not existing
application functionality. One manually curated C3/FOI sample and a
standalone validator exist for source/schema validation; the dashboard does
not load that sample.

## Responsibilities

- `src/components/` contains reusable presentation components.
- `src/components/ui/` contains shadcn/ui primitives used by the dashboard shell.
- `src/features/dashboard/` composes the dashboard sections and indicator-specific coverage notes. It contains no data-loading logic.
- `src/data/` contains the normalized application model and its runtime
  validator, rather than exposing ISTAT response objects. See [the data
  model](data-model.md).
- `public/data/` holds normalized, static JSON datasets served by Vite.
- `scripts/fetch-istat-gdp.mjs` retrieves and validates the official ISTAT
  workbook and writes `public/data/gdp-per-capita.json`.
- `scripts/fetch-eurostat-gdp.mjs` retrieves and validates Eurostat
  `nama_10r_2gdp` and writes the distinct
  `public/data/gdp-per-capita-eurostat.json`.
- `public/data/ccnl-foi-sample.json` contains the bounded, manually curated
  C3/FOI validation sample. `scripts/ccnl-foi-validator.mjs` validates its
  records and provenance; `scripts/validate-ccnl-foi-sample.mjs` is its
  command-line entry point. This sample is not consumed by browser code.
- `src/features/dashboard/` fetches the generated Eurostat JSON and presents it
  with ECharts; browser code never calls Eurostat or ISTAT.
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
rejects missing territories, periods, or invalid values. Source datasets stay
separate; the browser loads only the Eurostat static JSON, validates its model
shape, and passes it to the dashboard. No backend, database, authentication,
or client-side upstream request is used.

## Planned CCNL and purchasing-power extension

The planned extension preserves the GDP datasets and their current loading
path. It adds no backend or database: reviewed upstream documents/data are
retrieved or curated by scripts, normalized into versioned files under
`public/data/`, and consumed in the browser. Data models remain separate by
source and concept; CCNL legal minima, FOI index values, fiscal parameters,
contribution parameters, and derived scenarios must not be collapsed into one
untraceable series.

The first manually reviewed C3/FOI sample and its strict validator are in
place. Next work remains gated on source/version verification and repeatable
retrieval: CNEL's web archive did not establish a stable bulk/API contract;
ISTAT FOI's historical endpoint and coverage need verification; and
tax/contribution rules require year-specific legal validation. These are
gates, not assumptions that data can already be automated. See
[the roadmap](../roadmap.md) and [the source audit](data-sources.md).

## UI foundation

The UI uses shadcn/ui preset `b5r8wJ8GP2` with Tailwind CSS v4. The dashboard
reuses shadcn Button, Card, Tabs, and Badge primitives. `components.json`
records the preset and component aliases; `@/` resolves to `src/`. Theme
variables and Tailwind theme mappings live in `src/styles.css`; the header
toggle applies the `.dark` class to the document root and persists the
selection in browser storage. Additional components can be added with
`npx shadcn@latest add <component>` and placed in `src/components/ui/`.

## Runtime

Vite serves and builds the application. React owns UI rendering, shadcn/ui
provides the component foundation, and ECharts renders the GDP trend. The
browser makes a same-origin request for normalized static JSON only. No
backend, database, authentication, or client state library is used.


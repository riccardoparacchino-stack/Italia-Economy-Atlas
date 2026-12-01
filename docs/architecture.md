# Architecture

## Current scope

This repository contains a static React dashboard with an indicator selector,
GDP KPI values, a regional historical trend, and source/update metadata. The
ISTAT workbook and Eurostat API retrieval scripts produce separate normalized
GDP datasets. The dashboard consumes the Eurostat API dataset;
other indicators remain unavailable.

## Responsibilities

- `src/components/` contains reusable presentation components.
- `src/components/ui/` contains shadcn/ui primitives used by the dashboard shell.
- `src/features/dashboard/` composes the dashboard sections and indicator-specific coverage notes. It contains no data-loading logic.
- `src/data/` contains the normalized application model and its runtime
  validator, rather than exposing ISTAT response objects. See [the data
  model](data-model.md).
- `public/data/` will hold normalized, static JSON datasets served by Vite.
- `scripts/fetch-istat-gdp.mjs` retrieves and validates the official ISTAT
  workbook and writes `public/data/gdp-per-capita.json`.
- `scripts/fetch-eurostat-gdp.mjs` retrieves and validates Eurostat
  `nama_10r_2gdp` and writes the distinct
  `public/data/gdp-per-capita-eurostat.json`.
- `src/features/dashboard/` fetches the generated Eurostat JSON and presents it
  with ECharts; browser code never calls Eurostat or ISTAT.

## Data boundary

Each retrieval script maps one source to the stable normalized model and
rejects missing territories, periods, or invalid values. Source datasets stay
separate; the browser loads only the Eurostat static JSON, validates its model
shape, and passes it to the dashboard. No backend, database, authentication,
or client-side upstream request is used.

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


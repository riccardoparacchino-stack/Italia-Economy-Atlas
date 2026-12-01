# Italia Economy Atlas

A lightweight, open-source static dashboard foundation for visualising public Italian economic data.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Open the local URL printed by Vite.

## Validation

```bash
npm run data:refresh
npm run data:refresh:eurostat
npm run data:validate:ccnl-foi
npm run test:ccnl-foi
npm run data:validate:f012
npm run test:f012
npm run typecheck
npm run build
```

`npm run data:refresh` retains an independent ISTAT workbook pipeline for
`Conti economici territoriali 2022–2024`. It writes
`public/data/gdp-per-capita.json`, but it is not loaded by the dashboard: the
workbook contains current-price values for 2022–2024 only and is not the
chain-linked `L_2020` series.

`npm run data:refresh:eurostat` retrieves the separate Eurostat
`nama_10r_2gdp` API dataset and writes
`public/data/gdp-per-capita-eurostat.json`. It covers Italy and 21 NUTS 2
territories for 2000–2024 and is the dashboard's primary GDP source. It remains
separate from the ISTAT workbook dataset; observations are never combined.
Source and coverage limits are displayed in the dashboard and documented in
[`docs/data-sources.md`](docs/data-sources.md).

`npm run data:validate:ccnl-foi` validates the manually curated
`public/data/ccnl-foi-sample.json`; `npm run test:ccnl-foi` runs focused
validator tests. This isolated sample contains two C3 contractual minimum
levels, one published adjustment, and one June 2024 FOI observation. It is not
loaded by the dashboard and does not implement a source refresh pipeline.

`npm run data:validate:f012` validates the separate
`public/data/ccnl-f012-cooperative-sample.json`; `npm run test:f012` runs its
focused Node test cases. The fixture records the F012 Edilizia Cooperative
level I / parameter 100 component table for 2025-02-01, 2026-03-01 and
2027-03-01. It excludes ITA and actual salaries and is not loaded by the
dashboard. The 2018–2023 historical cooperative tables and the 2023–2025
bridge remain NO-GO for fixture extension; source evidence and unresolved gaps
are in [`docs/data-sources.md`](docs/data-sources.md).

## UI foundation

The UI foundation uses shadcn/ui with preset `b5r8wJ8GP2`, Tailwind CSS v4,
and centralized theme variables in `src/styles.css`. Preset configuration and
component aliases are in `components.json`; the `@/` alias resolves to `src/`.
The header theme toggle follows the system preference initially and remembers
an explicit light/dark choice in browser storage. ECharts remains the
visualization library.

Add shadcn components only when a feature needs them:

```bash
npx shadcn@latest add button
```

Generated components belong in `src/components/ui/`. Use the shared `cn`
helper from `@/lib/utils` when composing component classes.

## Project layout

```text
src/components/  reusable UI, shadcn components, and chart components
src/data/        normalized data model and validation
src/features/    dashboard-specific functionality
public/data/     normalized static JSON datasets
scripts/         Node.js source retrieval, transformation, and validation
docs/            project documentation
```

The dashboard shell includes an indicator selector, KPI cards, regional
comparison and trend sections, and source/update metadata. GDP per capita is
the only working dashboard data flow; employment and unemployment remain
unimplemented. The planned extension covers Italian collective agreement
minima (CCNL), consumer-price inflation and illustrative gross-to-net
pay/purchasing-power scenarios. A manually curated C3/FOI fixture and
standalone validator now support source and schema checks; no wage source
pipeline, calculation engine or wage dashboard is implemented. A separate
F012 cooperative fixture and standalone validator cover only three
2025–2027 component-table observations. Neither fixture is consumed by the
dashboard.

The extension retains Vite + React + TypeScript and the static JSON pipeline.
Source retrieval and normalization belong in scripts; browser code remains a
consumer of normalized, versioned data. CNEL contract minima are not individual
earnings, and any modeled net salary will require explicit employee, tax-year,
contribution and household assumptions. See the [roadmap](roadmap.md), [source
audit](docs/data-sources.md), [calculation methodology](docs/calculation-methodology.md),
and [architecture notes](docs/architecture.md).

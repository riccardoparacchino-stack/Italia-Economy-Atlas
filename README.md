# Italia Economy Atlas

A lightweight, open-source static dashboard foundation for exploring public European economic data.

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

## GitHub Pages

The site is built and deployed from `main` by
`.github/workflows/deploy-pages.yml`. The workflow uses the repository path as
Vite's base URL; Dashboard, Projects, and the GDP comparison project use hash
URLs so refreshes work on GitHub Pages. Enable GitHub Actions as the Pages
publishing source under **Settings → Pages**.

## Validation

```bash
npm run data:refresh
npm run data:refresh:eurostat
npm run data:refresh:eurostat:regional
npm run data:refresh:eurostat:income-rents
npm run data:refresh:eurostat:catalog
npm run test:eurostat:catalog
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
territories for 2000–2024 and remains the source for the Italian GDP comparison
project and its retained legacy dashboard component. It remains separate from
the ISTAT workbook dataset; observations are never combined.
Source and coverage limits are documented in [`docs/data-sources.md`](docs/data-sources.md).
The broader research inventory for future demography, housing, and quality-of-life
projects is in [`docs/data-catalog.md`](docs/data-catalog.md); proposed files in
that catalog are candidates, not claims of downloaded or validated data.

`npm run data:refresh:eurostat:catalog` refreshes 25 catalogued public Eurostat
series for population, demographic balance and migration, EU-SILC income and
housing outcomes, HPI, education, employment, life expectancy, healthy life
years, internet access and air-pollutant emissions. The current checked
snapshots contain 228,353 numeric observations. Source-specific selections,
geographic scope, actual coverage, source update timestamps and limitations
are retained in each normalized JSON file. The command does not scrape City
Statistics or OMI, extract IDISE archives, or replace the existing income,
rent, regional-benchmark or GDP snapshots.
`npm run test:eurostat:catalog` runs focused tests for multidimensional
normalization, missing values, status flags, repeated query selections and
selection validation.

`npm run data:refresh:eurostat:regional` refreshes separate static Eurostat
datasets for net disposable household income per inhabitant
(`nama_10r_2hhinc`) and compensation per employee (`nama_10r_2lp10`). It keeps
Italy's 21 NUTS 2 units and adds the EU27's 92 NUTS 1 macroregions under NUTS
2024. The Italian files are complete through 2024 for household income and
2023 for compensation. The EU files are complete through 2023 for both
indicators; earlier missing observations remain omitted. Compensation includes
employer social contributions and is not an individual gross or net salary.
The EU NUTS 1 files feed the European Dashboard; Italian NUTS 2 files remain
available for future features. The `Refresh Eurostat regional benchmarks`
workflow can be started manually and also checks monthly; it opens or updates a
review pull request only when source or normalized data changes.

`npm run data:refresh:eurostat:income-rents` retrieves Eurostat household
income and actual-rent HICP data for the “Reddito e affitti in Europa” project.
It writes original normalized observations for 27 EU countries and 92 NUTS 1
macroregions under `public/data/`; 2015-based chart indices are derived locally.
Country mode compares national income and rent-price indices, while
macroregion mode is income-only because no regional rent coverage has been
verified. Exact selections and measured coverage are in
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

The UI foundation uses shadcn/ui with the `base-rhea` style and `mist` base
color, Tailwind CSS v4, and centralized global styles, semantic theme variables,
Atlas typography, and Tailwind mappings in `src/styles.css`. `components.json`
records shadcn CLI settings and component aliases; Vite resolves `@/` to `src/`.
The app currently uses the dark theme while both light and dark semantic tokens
are defined. Dashboard visualizations use ECharts; the separately installed
shadcn `ChartContainer` wraps Recharts. Locally owned shadcn primitives live in
`src/components/ui/`; product screens and feature-specific compositions live
under `src/features/`. `src/components/` is reserved for domain-neutral shared
compositions and currently has none. See the [UI design
system](docs/ui/design-system.md) for ownership, token, and registry guidance.

Add future registry items only when a feature needs them:

```bash
npx shadcn@latest add button
```

Use the shared `cn` helper from `@/lib/utils` when composing component
classes.

## Project layout

```text
src/components/ui/ locally owned shadcn primitives
src/components/  domain-neutral shared compositions (none currently)
src/data/        normalized data model and validation
src/features/    product screens and feature-specific compositions
src/styles.css   global styles, semantic tokens, Atlas theme, Tailwind mappings
public/data/     normalized static JSON datasets
scripts/         Node.js source retrieval, transformation, and validation
docs/            project documentation
```

The current app shell is a focused adaptation of shadcn's `dashboard-01`
layout with Dashboard, Projects and an empty Documents section. Dashboard
visualizes EU27 NUTS 1 household disposable income and employee compensation
through a choropleth map, rankings, a selected-region time series and a data
table. The Italian GDP dataset remains available but its previous dashboard
composition is retained as unrouted legacy code. Projects contains a working POC
that compares a selected territory's latest available GDP-per-capita value
(currently 2024) with Italy's national value and reports its position among the
21 Eurostat territorial units. This is a GDP comparison POC, not a wage
calculation. Projects also contains “Reddito e affitti in Europa”: national
income/rent indices and an income-only NUTS 1 view. Employment and unemployment
remain unimplemented. The planned
wage extension covers Italian collective agreement minima (CCNL), consumer-
price inflation and illustrative gross-to-net pay/purchasing-power scenarios.
A manually curated C3/FOI fixture and an F012 cooperative fixture have
standalone validators, but there is no automated CCNL/FOI source refresh, wage
calculation engine or wage dashboard. The regional benchmark refresh does not
estimate an individual's salary. Neither fixture is consumed by the dashboard
or Projects POC.

The extension retains Vite + React + TypeScript and the static JSON pipeline.
Source retrieval and normalization belong in scripts; browser code remains a
consumer of normalized, versioned data. CNEL contract minima are not individual
earnings, and any modeled net salary will require explicit employee, tax-year,
contribution and household assumptions. See the [roadmap](roadmap.md), [source
audit](docs/data-sources.md), [calculation methodology](docs/calculation-methodology.md),
and [architecture notes](docs/architecture.md).

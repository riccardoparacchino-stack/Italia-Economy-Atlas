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
npm run typecheck
npm run build
```

`npm run data:refresh` retrieves ISTAT's official `Conti economici
territoriali 2022–2024` workbook, validates Tavola 1, and writes the normalized
GDP dataset to `public/data/gdp-per-capita.json`. The dashboard fetches that
static JSON and displays a regional ECharts trend. The workbook contains
current-price values for 2022–2024 only; it is not the chain-linked `L_2020`
series. Source edition and coverage limits are displayed in the dashboard and
documented in [`docs/data-sources.md`](docs/data-sources.md).

`npm run data:refresh:eurostat` retrieves the separate Eurostat
`nama_10r_2gdp` API dataset and writes
`public/data/gdp-per-capita-eurostat.json`. It covers Italy and 21 NUTS 2
territories for 2000–2024 and does not replace or combine with the ISTAT
workbook dataset; the dashboard continues to consume the ISTAT file.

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
scripts/         Node.js source retrieval and transformation scripts
docs/            project documentation
```

The dashboard shell includes an indicator selector, KPI cards, regional
comparison and trend sections, and source/update metadata. GDP per capita is
the first working data flow; employment and unemployment remain unimplemented.
See the [project roadmap](roadmap.md) for progress and
[the architecture notes](docs/architecture.md) for the separation of concerns.

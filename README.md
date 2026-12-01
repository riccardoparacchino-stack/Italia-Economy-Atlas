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
npm run typecheck
npm run build
```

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
src/data/        typed data loading and ISTAT integration boundary
src/features/    dashboard-specific functionality
public/data/     normalized static JSON datasets
scripts/         Node.js data retrieval and transformation scripts
docs/            project documentation
```

The dashboard shell includes an indicator selector, KPI placeholders, regional
comparison and trend sections, and source/update metadata. ISTAT is currently
unavailable, so no production observations or charts are shown. Data loading
and charting remain deferred until verified normalized data is available. See
the [project roadmap](roadmap.md) for progress and blockers, and
[the architecture notes](docs/architecture.md) for the separation of concerns.

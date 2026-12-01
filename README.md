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

## Project layout

```text
src/components/  reusable UI and chart components
src/data/        typed data loading and ISTAT integration boundary
src/features/    dashboard-specific functionality
public/data/     normalized static JSON datasets
scripts/         Node.js data retrieval and transformation scripts
docs/            project documentation
```

The app currently provides a dashboard shell for the three MVP indicators, with explicit coverage notes and unavailable-data states. It contains no production observations, charts, or data connector; charting is deferred until verified normalized data is available. See the [project roadmap](roadmap.md) for progress and blockers, and [the architecture notes](docs/architecture.md) for the intended separation of concerns.

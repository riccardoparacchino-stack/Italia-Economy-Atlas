# Architecture

## Current scope

This repository contains a static React dashboard shell with an indicator
selector, KPI placeholders, regional comparison and historical trend sections,
and source/update metadata. ISTAT is currently unavailable, so no production
observations or charts are shown.

## Responsibilities

- `src/components/` contains reusable presentation components.
- `src/components/ui/` contains shadcn/ui primitives used by the dashboard shell.
- `src/features/dashboard/` composes the dashboard sections and indicator-specific coverage notes. It contains no data-loading logic.
- `src/data/` is reserved for typed data loading and ISTAT integration. `src/data/model.ts` defines the normalized application data model, rather than exposing ISTAT response objects. See [the data model](data-model.md).
- `public/data/` will hold normalized, static JSON datasets served by Vite.
- `scripts/` will hold Node.js scripts that retrieve and transform source data into the normalized public datasets.

## Data boundary

Transformation scripts will map ISTAT source responses into stable JSON datasets. A future data-access module will load those normalized files and pass typed data or availability states to presentation components. Browser code will not call ISTAT directly. Charts are deferred until verified normalized observations exist.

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
provides the component foundation, and ECharts remains the visualization
library for future charts. The dashboard makes no data requests and displays
unavailable states instead of sample observations. No backend, database,
authentication, or client state library is used.


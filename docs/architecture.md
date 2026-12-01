# Architecture

## Current scope

This repository contains a static React dashboard shell with presentation cards for the three MVP indicators and explicit data-availability states. It contains no ISTAT connector, transformed observations, or production charts.

## Responsibilities

- `src/components/` contains reusable presentation components. `IndicatorCard` renders an indicator definition, coverage note, and loading/empty/unavailable state; it does not retrieve data.
- `src/features/dashboard/` composes the indicator cards and their source-coverage notes. It contains no data-loading logic.
- `src/data/` is reserved for typed data loading and ISTAT integration. `src/data/model.ts` defines the normalized application data model, rather than exposing ISTAT response objects. See [the data model](data-model.md).
- `public/data/` will hold normalized, static JSON datasets served by Vite.
- `scripts/` will hold Node.js scripts that retrieve and transform source data into the normalized public datasets.

## Data boundary

Transformation scripts will map ISTAT source responses into stable JSON datasets. A future data-access module will load those normalized files and pass typed data or availability states to presentation components. Browser code will not call ISTAT directly. Charts are deferred until verified normalized observations exist.

## Runtime

Vite serves and builds the application. React owns UI rendering. ECharts remains a configured dependency for future visualizations, but the current dashboard intentionally renders no charts or sample observations. No backend, database, authentication, UI framework, or client state library is used.


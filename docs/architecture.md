# Architecture

## Current scope

This repository contains a static React application shell. It renders a small ECharts preview to verify that the charting dependency is correctly integrated; it does not yet contain an ISTAT connector, transformed data, or a dashboard.

## Responsibilities

- `src/components/` contains reusable, presentation-focused components. `ChartPreview` demonstrates a chart using a local ECharts option and has no data-source dependency.
- `src/features/` is reserved for dashboard-specific composition when a dashboard is introduced.
- `src/data/` is reserved for typed data loading and ISTAT integration. `src/data/model.ts` defines the normalized application data model, rather than exposing ISTAT response objects. See [the data model](data-model.md).
- `public/data/` will hold normalized, static JSON datasets served by Vite.
- `scripts/` will hold Node.js scripts that retrieve and transform source data into the normalized public datasets.

## Data boundary

When implemented, transformation scripts will map ISTAT source responses into stable JSON datasets. Browser code will load those normalized files only. This isolates chart and feature code from changes to the upstream ISTAT response format and keeps the deployed application static.

## Runtime

Vite serves and builds the application. React owns UI rendering, while `echarts-for-react` provides the React bridge for Apache ECharts. No backend, database, authentication, UI framework, or client state library is used.


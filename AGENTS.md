# AGENTS.md

## Project scope

- Italia Economy Atlas is a Vite + React 19 static dashboard foundation for ISTAT economic indicators.
- The MVP is data research and documentation until implementation is explicitly requested: GDP per capita, employment rate 15-64, and unemployment rate 15-64.
- The browser must remain a static consumer of normalized data. No backend, database, authentication, or upstream ISTAT call belongs in React code.

## Repository navigation

- `src/components/`: reusable presentation components.
- `src/features/`: dashboard-specific composition and presentation.
- `src/data/`: typed browser-side loading and normalized application models; no raw ISTAT response objects.
- `public/data/`: static normalized JSON served by Vite.
- `scripts/`: source retrieval and transformation scripts, if and when implementation starts.
- `docs/architecture.md`: intended architecture and responsibility boundaries.
- `docs/ui/design-system.md`: UI tokens, component conventions, and design-system boundaries.
- `.agents/skills/ui-design-system/SKILL.md`: reusable workflow for AI agents creating or changing UI components.
- `docs/data-sources.md`: authoritative ISTAT flow, DSD, dimensions, coverage, query, and caveat research.
- `README.md`: setup, commands, layout, and current implementation scope.

## Source of truth and data reliability

- Treat `docs/data-sources.md` as the authoritative source-selection document.
- Do not add an upstream provider or assume regional coverage from a territorial code list.
- Preserve source frequency and edition/valuation selections; do not normalize periods or mix incompatible series.
- Do not combine chain-linked and current-price GDP. The current dashboard uses Eurostat `nama_10r_2gdp` at current market prices; keep it separate from the ISTAT workbook and any future ISTAT `L_2020` volume series. Prefer `L_2020` only for an explicitly selected real-GDP comparison.
- National seasonally adjusted labor rates and regional unemployment data are not directly interchangeable.
- Employment 15-64 has verified national coverage only. Do not describe regional coverage as verified without live observations for the selected regions.
- Regional unemployment data may use old ISTAT territorial codes, including separate Bolzano `ITD1` and Trento `ITD2`. Do not silently merge or relabel territories.
- For 20-region presentation decisions, account explicitly for this source's 21 territorial units or add a defined aggregation rule.

## Implementation conventions

- Make only the scope requested. Do not introduce files, dependencies, routes, data formats, or features outside the task.
- Keep data transformations outside browser components. Browser code imports stable normalized models/data.
- Prefer existing patterns and TypeScript types; avoid casts and raw upstream objects crossing the data boundary.
- Missing source observations are not zero. Flag or omit missing territories/periods according to the existing normalized model.
- Preserve source metadata needed for reliability: territory, period, frequency, unit, valuation/edition, and known revisions where relevant.
- For UI work, follow `docs/ui/design-system.md`; use existing shadcn primitives and centralized CSS variables before introducing new visual patterns.
- Keep generated shadcn primitives in `src/components/ui/`; keep shared compositions in `src/components/` and feature-specific compositions in `src/features/`.
- Keep UI tokens independent of a particular shadcn preset so the preset or theme can be changed without rewriting feature components.

## Workflow

- Read `README.md`, `docs/architecture.md`, and relevant sections of `docs/data-sources.md` before data or dashboard work.
- Validate TypeScript and build changes with `npm run typecheck` and `npm run build`.
- For documentation-only changes, verify links, dimensions, coverage statements, Markdown structure, and repository diff.
- Do not install dependencies unless a dependency change is explicitly requested or a validation command proves it is missing.
- Do not commit or push unless explicitly requested.
- Keep changes focused and report verified results, concrete blockers, and files modified.

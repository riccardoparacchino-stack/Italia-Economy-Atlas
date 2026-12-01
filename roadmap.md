# Italia Economy Atlas Roadmap

This roadmap tracks the POC required to establish technical and functional
viability with real, verified ISTAT data. `docs/data-sources.md` remains the
authoritative source research; `docs/data-model.md` defines normalization.

## POC goal

A user can explore at least one real indicator, compare at least two
territories, observe its historical trend, and trace every value to its
official source. No fabricated production data is allowed.

## Delivery sequence

### Completed foundation — Done

**Acceptance (met):** The React/Vite app builds, ECharts is configured,
`src/data/model.ts` defines normalized observation and provenance types, and
the current dashboard shell displays no production observations.

- React, TypeScript, Vite, ECharts, and the shadcn/ui foundation are configured.
- The existing dashboard shell and normalized TypeScript data model are in
  place. Keep the shell unchanged while proving the POC.
- Historical source research and unresolved decisions are recorded in the
  source and data-model documentation.

### 1. Retrieve one real ISTAT indicator — Blocked

**Acceptance:** Retrieve official observations for one indicator across at
least two territories and multiple historical periods, with the exact source
query or downloadable file recorded.

**Status:** Blocked. The 1 December 2026 SDMX retry timed out after 45,002 ms;
no current GDP edition or real GDP observation has been verified. `2025M12`
is historical research, not a confirmed current edition. See
`docs/data-sources.md` for the request details.

**Candidate:** GDP per capita, chain-linked `L_2020`; refresh its official
edition and query before using it.

**Next action:** Test other official ISTAT SDMX endpoints and official
downloadable datasets. Do not select or label an unverified edition as current.

### 2. Normalize retrieved data — Not started

**Acceptance:** Transform the selected source into the existing
`src/data/model.ts` types, preserving source territory IDs, native periods,
units, edition/version, and retrieval provenance.

**Depends on:** Step 1.

### 3. Validate data and coverage — Not started

**Acceptance:** Verify values, units, periods, at least two territory IDs,
historical coverage, and source provenance against the official source; missing
observations remain missing.

**Open research:** Regional employment-rate coverage remains unverified.
Regional and national unemployment differ in seasonal adjustment and are not
confirmed comparable. Keep both research tracks open; do not infer regional
employment rates or combine unemployment series.

**Depends on:** Steps 1–2.

### 4. Visualize the POC — Not started

**Acceptance:** Use ECharts to display the validated indicator for at least
two territories over time, with units, periods, source, and coverage
limitations visible. Do not chart unverified or synthetic values.

**Depends on:** Steps 2–3.

### 5. Evaluate POC viability — Not started

**Acceptance:** Record whether retrieval, normalization, validation, and
visualization worked, and whether the result demonstrates product value.
Decide whether to continue before defining final UX.

**Depends on:** Step 4.

## Frozen until POC evaluation

Do not refine the UI or responsive behavior, add branding or components,
deploy, automate updates, or pursue API/MCP/B2B features before the POC
evaluation. Preserve the current dashboard shell as-is.

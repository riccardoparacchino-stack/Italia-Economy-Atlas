# Italia Economy Atlas Roadmap

This file is the single source of truth for project progress. Update statuses
and checklists here as work is verified; planned work is not complete work.

## MVP scope

Explore three Italian economic indicators: GDP per capita, employment rate
(ages 15–64), and unemployment rate (ages 15–64). Prioritize official data,
traceability, reproducibility, and honest treatment of missing or unavailable
coverage. The MVP is a static dashboard consuming normalized data. API, MCP,
and B2B use cases are long-term possibilities and **out of scope** for the MVP.

## 1. Repository and technical setup

**Objective:** Maintain a runnable React and TypeScript application foundation
with Vite and ECharts.

**Acceptance criteria**

- React, TypeScript, Vite, and ECharts are configured in the repository.
- Documented typecheck and production build commands pass.
- The browser remains a static consumer; there is no backend or upstream
  ISTAT request in the UI.

**Checklist**

- [x] Vite/React application shell and ECharts dependency exist.
- [x] `npm run typecheck` and `npm run build` passed in the latest validation.
- [x] README documents setup, development, and validation commands.

**Status:** Done — the foundation is in place. The earlier preview build
reported a bundle-size warning; the current dashboard-shell build no longer
does. Recheck bundle size when charts are introduced.

**Dependencies or blockers:** None for the foundation.

## 2. ISTAT source research and validation

**Objective:** Verify each selected indicator against official ISTAT
structures, constraints, metadata, and actual observations.

**Acceptance criteria**

- Official API responses verify the flow, dimensions, unit, periods,
  territorial coverage, and at least one observation per implemented series.
- Editions and known methodological breaks are recorded; unresolved coverage
  and comparability claims remain explicit.
- Any production retrieval uses a deliberately pinned edition, not an
  assumed-current edition.

**Checklist**

- [x] `docs/data-sources.md` records source selections and historical
  verification results for all three indicators.
- [ ] Re-fetch the GDP edition constraint, source metadata, and documented
  query; verify a real observation and the current available edition.
- [ ] Establish whether an official regional employment-rate source covers
  the required territories.
- [ ] Verify the methodological comparability of national and regional
  unemployment series, including adjustment and revision metadata.

**Status:** Blocked.

**Dependencies or blockers:** The official GDP SDMX edition-constraint
request was retried once on 1 December 2026 and failed with curl error 28
after 45,002 ms at
`https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,93_1227_DF_DCCN_TNA1_6,1.0/all`.
The current GDP edition, query, and metadata have not been revalidated, and no
real GDP observation has been retrieved and verified. `2025M12` is only the
latest edition recorded by earlier research, not a confirmed current edition.
The employment regional coverage and unemployment comparability questions
also remain open. The previous GDP pipeline attempt stopped before
implementation and changed no files; this is an external API dependency, not
an implementation failure.

**Next action:** Retry official ISTAT SDMX verification when the API is
reachable. Do not start GDP pipeline implementation until the edition, query,
metadata, and at least one real observation are verified.

## 3. Normalized data model

**Objective:** Define a small typed model that preserves each indicator's
native frequency, source territory, value, and provenance.

**Acceptance criteria**

- TypeScript types and documentation agree on indicators, territories,
  observations, periods, units, and dataset metadata.
- Annual and quarterly periods, optional territory parents, source editions,
  and missing-observation handling are documented.
- The model does not imply unsupported territory coverage or combine
  incompatible series.

**Checklist**

- [x] `src/data/model.ts` defines the shared normalized types.
- [x] `docs/data-model.md` documents the model, limitations, and examples for
  the three MVP indicators.
- [x] The model retains source IDs and does not encode missing observations
  as zero.

**Status:** Done.

**Dependencies or blockers:** Types describe the data boundary but do not
provide runtime validation; that belongs in the acquisition/normalization
pipeline.

## 4. Data acquisition and normalization pipeline

**Objective:** Retrieve verified official data outside the browser and write
reproducible normalized static datasets.

**Acceptance criteria**

- A Node.js script retrieves GDP for an explicit, verified edition and
  normalizes it to the existing model.
- The generated `public/data/` JSON contains real source observations and
  preserves source territory codes, periods, values, unit, edition, and
  retrieval provenance.
- Validation rejects malformed responses and invalid references; absent
  observations are not filled with zero.
- The documented command can reproduce the selected snapshot.

**Checklist**

- [ ] After Step 2 verification, implement the GDP retrieval and
  normalization script.
- [ ] Validate the response shape, selected dimensions, edition, periods,
  territory references, and numeric observations.
- [ ] Generate and verify the normalized GDP JSON in `public/data/`.
- [ ] Document the command, pinned edition, and known gaps.

**Status:** Blocked.

**Dependencies or blockers:** Depends on Steps 2 and 3. Step 3 is complete;
Step 2's GDP verification is blocked by ISTAT API reachability. No pipeline or
production dataset exists yet.

## 5. Dashboard and visualizations

**Objective:** Build indicator views that faithfully present only the
normalized datasets and their verified coverage.

**Acceptance criteria**

- Dashboard views consume normalized static JSON; React makes no upstream
  ISTAT calls.
- Values, units, source frequency, territories, and source limitations are
  labeled accurately.
- Missing observations remain visibly missing; unsupported regional coverage
  is not implied.
- Charts have accessible text or tabular alternatives and usable keyboard
  interaction.

**Checklist**

- [x] Add a dashboard page with cards for the three MVP indicators.
- [x] Show units, native frequency, known coverage caveats, and an unavailable
  state without displaying unverified values.
- [x] Support explicit loading, empty, and unavailable states in the reusable
  indicator presentation component.
- [ ] Load normalized static datasets through a data-access boundary.
- [ ] Add charts only after verified normalized observations are available.
- [ ] Complete keyboard and accessible alternatives for future charts.

**Status:** In progress.

**Dependencies or blockers:** Depends on a validated dataset from Step 4.
GDP remains blocked by ISTAT source verification; employment and unemployment
observations also await verified source datasets. The current page is a
presentation shell and makes no data requests.

## 6. Deployment and automated data updates

**Objective:** Publish the static application and refresh data without losing
reproducibility or hiding source failures.

**Acceptance criteria**

- A documented deployment builds and serves the static application and its
  normalized datasets.
- Updates pin and record the edition, retrieval date, and source provenance.
- A failed or invalid retrieval fails visibly and does not replace the last
  known-good dataset.
- Automated updates run only after the manual pipeline is reliable.

**Checklist**

- [ ] Choose and document the static hosting target.
- [ ] Add deployment automation and verify the published build.
- [ ] Add scheduled data updates with edition checks, validation, and
  last-known-good handling.

**Status:** Not started.

**Dependencies or blockers:** Depends on Steps 4 and 5. Automated refresh
must not select an unverified "latest" edition or silently overwrite prior
snapshots. Recheck bundle size when production charts are added.

## 7. Documentation, accessibility, and open-source release

**Objective:** Keep project and data documentation authoritative, then prepare
an accessible and reproducible public release.

**Acceptance criteria**

- Setup, data flow, sources, model, limitations, and project progress are
  documented consistently.
- Accessibility checks cover keyboard use, semantic structure, contrast, and
  accessible alternatives for visualizations.
- License, contribution guidance, and release instructions are present and
  consistent with the repository.

**Checklist**

- [x] README, architecture, source research, and data-model documentation
  exist.
- [x] `roadmap.md` records verified progress, dependencies, and blockers.
- [x] `git diff --check` passed after the latest documentation update.
- [ ] Review and update docs as implementation and source validation proceed.
- [ ] Complete accessibility checks and document results.
- [ ] Add or verify license, contribution guidance, and release instructions.

**Status:** In progress.

**Dependencies or blockers:** Documentation is established but must be
updated as Steps 2–6 progress. Final accessibility and release acceptance
depends on the dashboard and deployment work.

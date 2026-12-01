# Proposed Inflation Data Model

Status: **proposed application model**. One manually curated June 2024 FOI
observation is included in the validation fixture at
[`public/data/ccnl-foi-sample.json`](../public/data/ccnl-foi-sample.json);
there is no production FOI dataset or refresh pipeline. See the [source
audit](data-sources.md) and [calculation methodology](calculation-methodology.md).

## Selected measure

The proposed purchasing-power adjustment uses the ISTAT consumer price index
for households of workers and employees (**FOI**) excluding tobacco. ISTAT's
official consumer-price tables identify the monthly FOI series and its
base-specific coverage. An official Rivaluta Excel table was downloaded and
manually inspected for two observations; this does not establish a stable
automated ingestion contract.

Do not substitute NIC or IPCA, annual percentage inflation, or a differently
based index. An index-level ratio requires consistent series and a verified
linking rule if reference bases change. FOI is a population index, not a
household-specific cost-of-living measure.

## Manually verified observations

| Period | Series | Index level | Base | Source cell |
|---|---|---:|---|---|
| `2023-06` | National FOI excluding tobacco (`FOI(nt)`, general index) | `118.6` points | `2015=100` | Official Rivaluta table 7 workbook, “Indici-Generale senza tabacchi”, `Base 2015=100` section, row `2023`, column `GIU`. Downloaded and manually checked 1 December 2026. |
| `2024-06` | National FOI excluding tobacco (`FOI(nt)`, general index) | `119.5` points | `2015=100` | Same workbook and section, row `2024`, column `GIU`. |

These are monthly index levels, not percentage rates. Both use the same
2015=100 base and pre-2026 series definition, so comparisons between these
dates do not require a base conversion. They correspond to the separately
documented Federmeccanica–Assistal C3 contractual minimum observations, not
to an individual salary. See the [CCNL sample and caveats](data-model-contracts.md#first-verified-source-sample).

## Normalized observation

| Field | Meaning and rule |
|---|---|
| `seriesId` | Stable local ID for the exact FOI series/selection. |
| `period` | Calendar month in `YYYY-MM`; preserve monthly native frequency. |
| `indexValue` | Published index level, not a percentage rate. Store finite numeric values only. |
| `indexBase` | Exact reference-base notation from source metadata. Never assume a base year from magnitude. |
| `status` | Preliminary/definitive/revised status if provided by the source. |
| `source`, `sourceUrl`, `sourceTableOrSeries` | Publisher and exact data/table reference. |
| `retrievedAt`, `sourceUpdatedAt` | Retrieval timestamp and official update/vintage date when available. |
| `methodologicalNotes` | Series definition, exclusion, rebasing/linking and revisions. |

One normalized dataset should identify the exact index series, its unit/base,
frequency and source metadata, with observations keyed uniquely by
`seriesId + period + source vintage` when snapshots are retained. The final
shape depends on the official extract and its revision behavior.

## Data-quality rules

- Preserve monthly values and source status; do not fill absent months,
  interpolate, or treat missing data as zero.
- Store the level needed for index-ratio adjustments. Year-on-year inflation
  percentages alone are insufficient to reproduce a multi-year adjustment
  without a fully verified chaining path.
- If ISTAT rebases the index, preserve source-native values and base metadata.
  Use the official linking coefficient only for the base conversion it
  specifies; a coefficient changes the reference base, not the underlying
  series definition or population.
- Do not use the 2025-base coefficient alone to splice pre-2026 FOI to the
  January 2026-onward series. ISTAT states that adopting ECOICOP v2 creates a
  continuity break and that the 1996–2025 history needs reconstruction on the
  new classification. Until ISTAT publishes that comparable history or a
  specific bridge method, leave cross-break comparisons unavailable.
- Keep archived snapshots if reproducibility requires historical vintages;
  a live endpoint may revise old values.
- Compare like periods: monthly-to-monthly or explicitly defined annual
  averages. Do not compare a point-in-time wage to an annual average index
  without labeling the convention.

## Access and coverage note

Official references checked on **1 December 2026**:

- [ISTAT consumer-price tables](https://www.istat.it/tavole-di-dati/prezzi-al-consumo-dati/) — documents FOI tables and coverage: national FOI from 2016 in base `2015=100`, from 2011 in base `2010=100`, and 1996–2010 in base `1995=100`.
- [ISTAT FOI data-browser category](https://esploradati.istat.it/databrowser/#/it/dw/categories/IT1,Z0400PRI,1.0/PRI_CONBWCOL) — monthly/annual-average FOI category. The browser category is not itself a tested stable data API.
- [Rivaluta table 7](https://rivaluta.istat.it/Rivaluta/TavoleStream.action?meseA=Ottobre&annoA=2026&tav=7&ultimoAnno=2026&ultimoMese=Ottobre) — direct official download route tested for the manually checked sample. It returned an Excel 97–2003 workbook with one sheet, monthly columns, separate base sections, and coverage labelled January 1947–October 2026. The 1947 start belongs to the table across historical base sections; do not treat it as one uninterrupted common-base series. The workbook notes FOI excluding tobacco from February 1992.
- [ISTAT Rivaluta notice](https://www.istat.it/notizia/indice-dei-prezzi-per-le-rivalutazioni-monetarie/) — states that from January 2026 FOI uses base `2025=100`, with a `1.214` linking coefficient to the prior `2015=100` base. The coefficient is a reference-base conversion, not an inflation rate. The same notice says ECOICOP v2 introduces a continuity break and requires reconstructing the 1996–2025 history under the new classification. The Rivaluta workbook's 2015-base table covers 2016–2025 and its 2025-base section begins in 2026; do not splice these sections using the coefficient alone.
- [ISTAT method note on variations and linking coefficients](https://www.istat.it/wp-content/uploads/2026/01/NM_variazioni_coefficienti_2026.pdf) — official explanation of calculating and using the 2026 coefficients. Follow this method for base conversion; it does not supersede the ECOICOP v2 historical reconstruction needed for continuity.

The download and manual parsing succeeded once; no repeated refresh,
revision-history, endpoint-stability or scheduled automation test was made.
Treat automated retrieval as **conditional**, not production-ready. Before
building a refresh, pin the exact FOI series and table parameters, verify the
returned schema and latest definitive period across more than one request, and
add an explicit policy for base changes and historical revisions.

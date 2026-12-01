# Proposed Inflation Data Model

Status: **documentation contract only**. No FOI data is currently ingested.
See the [source audit](data-sources.md) and [calculation methodology](calculation-methodology.md).

## Selected measure

The proposed purchasing-power adjustment uses the ISTAT consumer price index
for households of workers and employees (**FOI**) excluding tobacco. ISTAT's
official consumer-price tables identify the monthly FOI series and its
base-specific coverage. An official Rivaluta Excel table was downloaded and
manually inspected for one observation; this does not establish a stable
automated ingestion contract.

Do not substitute NIC or IPCA, annual percentage inflation, or a differently
based index. An index-level ratio requires consistent series and a verified
linking rule if reference bases change. FOI is a population index, not a
household-specific cost-of-living measure.

## Manually verified observation

| Period | Series | Index level | Base | Source cell |
|---|---|---:|---|---|
| `2024-06` | National FOI excluding tobacco (`FOI(nt)`, general index) | `119.5` points | `2015=100` | Official Rivaluta table 7 workbook, “Indici-Generale senza tabacchi”, `Base 2015=100` section, row `2024`, column `GIU`. Downloaded and manually checked 1 December 2026. |

This is one monthly index level, not a percentage rate. It can be stored as a
normalized observation with the exact source-series label and base. It is the
same month as the separately documented Federmeccanica–Assistal C3 minimum
adjustment, but it does not turn that adjustment into a salary or calculate
contractual-minimum erosion. See the [CCNL sample and caveats](data-model-contracts.md#first-verified-source-sample).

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
  Convert between bases only using an official linking coefficient or a
  documented ISTAT method.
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
- [ISTAT Rivaluta notice](https://www.istat.it/notizia/indice-dei-prezzi-per-le-rivalutazioni-monetarie/) — describes the 2026 base-2025 transition and continuity/methodology issue. The workbook shows the coefficient `1.2140` between bases `2015` and `2025`; the 2015-base table includes 2016–2025, while its 2025-base section begins in 2026. Preserve source-native values and do not bridge the break or convert old bases solely with this coefficient until the applicable official methodology has been verified.

The download and manual parsing succeeded once; no repeated refresh,
revision-history, endpoint-stability or scheduled automation test was made.
Treat automated retrieval as **conditional**, not production-ready. Before
building a refresh, pin the exact FOI series and table parameters, verify the
returned schema and latest definitive period across more than one request, and
add an explicit policy for base changes and historical revisions.

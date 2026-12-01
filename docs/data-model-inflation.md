# Proposed Inflation Data Model

Status: **documentation contract only**. No FOI data is currently ingested.
See the [source audit](data-sources.md) and [calculation methodology](calculation-methodology.md).

## Selected measure

The proposed purchasing-power adjustment uses the ISTAT consumer price index
for households of workers and employees (**FOI**) excluding tobacco. ISTAT's
checked October 2026 definitive price release confirms publication of this
index and links to the official data browser. The browser's downloadable
series, historical start, base/rebasing rules and stable machine-readable URL
were not verified in this audit. Verify those before implementation.

Do not substitute NIC or IPCA, annual percentage inflation, or a differently
based index. An index-level ratio requires consistent series and a verified
linking rule if reference bases change. FOI is a population index, not a
household-specific cost-of-living measure.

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

- [ISTAT definitive consumer-price release, October 2026](https://www.istat.it/comunicato-stampa/prezzi-al-consumo-ottobre-2026/) — includes the FOI excluding tobacco and the official data-browser link.
- [ISTAT data browser](https://esploradati.istat.it/databrowser/#/) — entry point; no series download/API or earliest available month was validated in this audit.

The October 2026 definitive release confirms the measure and monthly
publication practice; it is not asserted to be the latest available month.
Neither it nor this audit establishes the complete historical coverage of the
selected downloadable series. Establish the exact range and automation before
generating a data file.

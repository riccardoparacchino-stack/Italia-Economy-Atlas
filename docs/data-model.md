# Normalized Data Model

This model is the browser-side boundary for static, normalized datasets. It is
designed around the three MVP indicators and the verified ISTAT selections in
[Data Sources](data-sources.md). It does not define an ISTAT connector,
transformation pipeline, or dashboard behavior.

The corresponding TypeScript interfaces are in `src/data/model.ts`.

## Structure

A normalized dataset contains one indicator definition, the territory records
used by that dataset, provenance/methodology metadata, and its observations.
Keep separate datasets when the source flow or methodology differs, even when
they describe the same indicator. In particular, national and regional
unemployment are separate datasets.

| Entity | Fields | Rules |
|---|---|---|
| `Indicator` | `id`, `name`, `description`, `unit`, `source`, `nativeFrequency` | The ID identifies the selected definition, including material selections such as GDP valuation. Frequency is `annual` or `quarterly`; it is not inferred from another indicator. |
| `Territory` | `id`, `name`, `level`, optional `parentTerritoryId` | Use the source territory code as the ID and the verified source label as the name. A parent is included only when the hierarchy is verified. |
| `Observation` | `indicatorId`, `territoryId`, `period`, numeric `value`, optional `dimensions`, optional `status` | `period` is a year (`YYYY`) or quarter (`YYYY-Qn`). The period form must match the indicator's native frequency. Values stay in the indicator's stated unit. `dimensions` retains source breakdowns such as age, tenure or pollutant; observations with different dimension codes are distinct series. `status` retains a source status flag when supplied. |
| `DatasetMetadata` | `source`, `sourceUrl`, `retrievedAt`, optional `sourceVersion`, optional `edition`, optional `sourceLabel`, optional `sourceSelections`, optional `dimensionLabels`, `methodologicalNotes` | Store selected source dimensions as codes and their labels separately. `sourceUrl` points to the exact selected query or, when one dataset combines territories, the applicable official flow. |

`src/data/model.ts` declares the model types and `isNormalizedDataset` validates
period/frequency agreement, unique territories and observations, references,
required metadata, and finite values. The Node retrieval script applies
source-specific checks before writing the generated dataset.

## Missing observations

An observation is present only when the source returned a numeric value. Do not
write zero, `null`, or a synthetic observation to stand for missing data.
Omission means that this dataset contains no normalized observation for that
indicator/territory/period; by itself it does not distinguish an unavailable
source value from a value that was not retrieved. Record known coverage limits
and reasons in `methodologicalNotes`, and do not infer complete coverage from
the territories listed or the source's overall period constraint.

## MVP selections and source limits

- **GDP per capita:** the Projects POC uses Eurostat
  `nama_10r_2gdp`, an annual current-market-price series for Italy and 21 NUTS 2
  units, in euros per inhabitant. The Projects POC uses the latest available
  period, currently 2024. Keep this dataset separate from ISTAT's official
  2022–2024 workbook, which reports current-price values in thousand euro per
  inhabitant for 21 source
  units, including separate Bolzano (`ITD1`) and Trento (`ITD2`), with no
  Trentino-Alto Adige aggregate. The workbook labels map to verified ISTAT
  codes; no modern territory remapping or 20-region aggregation is implied.
  For a future real-GDP view, use ISTAT chain-linked `L_2020` only after
  verifying its current availability and edition. Do not mix it with
  current-price series. Eurostat and ISTAT retain their own codes, units,
  observations and metadata; do not merge them.
- **Regional household income and compensation:** two additional Eurostat
  indicators use this same normalized observation model but remain separate
  files. `nama_10r_2hhinc` stores net disposable household income per
  inhabitant in EUR_HAB; `nama_10r_2lp10` stores ESA 2010 compensation per
  employee in EUR for all NACE activities. The files cover Italy's 21 NUTS 2
  units and a separate EU27 NUTS 1 edition with 92 macroregions. Italy's latest
  complete periods are 2024 and 2023 respectively; the European datasets are
  complete through 2023. Within the included period, source observations that
  are missing for some territories remain omitted; no zero is inferred. The
  classification is pinned to NUTS 2024. The Dashboard consumes the two EU27
  NUTS 1 files. Compensation includes employer social contributions and is not
  an individual salary or net-pay estimate.
- **European income and rent project:** the national and NUTS 1 income
  observations and national HICP actual-rent observations are stored as
  separate Eurostat-normalized datasets. Original Eurostat units and values
  remain unchanged; the project derives 2015=100 indices from each territory's
  own 2015 source value. The current HICP API category is `INX_A_AVG`; the
  legacy `I15` code is unavailable in the live API dimension. No NUTS 1 rent
  observations are inferred or populated from country data.
- **Employment rate, ages 15–64:** use the quarterly, seasonally adjusted
  national flow. The verified flow has national and macro-area codes, not a
  verified rate for all 20 regions. Regional employment counts are not a
  substitute for this rate.
- **Unemployment rate, ages 15–64:** the selected national quarterly flow is
  seasonally adjusted and has an edition; the regional quarterly flow is not
  seasonally adjusted and has no edition dimension. Store these as separate
  datasets with their own source URLs and notes, not as one directly comparable
  series. The regional flow covers 21 old-code territory units in the verified
  responses; preserve `ITD1` and `ITD2` separately.

The labor-rate values are percentages, not fractions. Their definitions,
frequency, seasonal adjustment and source selection remain explicit; do not
resample quarterly values to annual values for chart alignment.

The [data catalog](data-catalog.md) inventories implemented snapshots and
research candidates. The repeatable Eurostat catalog extraction writes
multidimensional normalized observations using this model; each output keeps
its selected source codes, dimension labels, status flags, measured coverage
and omitted missing cells. OMI remains access-gated; broad City Statistics
queries returned HTTP 413; and IDISE archive ingestion is still pending.

## Planned wage and price models

The normalized observation model supports categorical source dimensions for
statistical extracts. Do not represent wage contracts and fiscal rules as
ordinary indicator observations: the proposed source-specific shapes for CCNL
versions and wage levels, monthly FOI, and year-versioned tax/contribution
parameters remain documented separately. Existing GDP files remain unchanged:

- [Contract and wage-level model](data-model-contracts.md)
- [FOI inflation model](data-model-inflation.md)
- [Fiscal and contribution model](data-model-fiscal.md)
- [Calculation methodology and scenario assumptions](calculation-methodology.md)

These are documentation contracts only. Implementation must retain source
document identifiers, effective dates, retrieval timestamps and rule/version
provenance, and must not represent an unknown or missing source value as zero.

## Example normalized datasets

The examples use the verified selections recorded in `docs/data-sources.md`;
numeric observations are included only where that research records a value.
They are deliberately small and do not imply complete time or territorial
coverage.

### GDP per capita — annual, regional, chain-linked SDMX selection

This example records the separately researched SDMX selection. It is not the
current POC file: the SDMX host was unavailable during the POC retrieval, so
the application uses the official current-price workbook series described
below.

The research record verifies the Piedmont query, selected valuation and
edition, but does not record a numeric GDP response value. Therefore the
example includes the verified territory and provenance but no fabricated
observation. The empty array is not a claim that ISTAT returned no data.

```json
{
  "indicator": {
    "id": "gdp-per-capita-real-2020",
    "name": "GDP per capita (chain-linked, 2020 reference year)",
    "description": "Gross domestic product at market prices per inhabitant; ISTAT aggregate B1GQ_B_W2_S1_R_POP with valuation L_2020.",
    "unit": "euro per inhabitant",
    "source": "ISTAT",
    "nativeFrequency": "annual"
  },
  "territories": [
    { "id": "ITC1", "name": "Piemonte", "level": "region" }
  ],
  "metadata": {
    "source": "ISTAT SDMX-WS, dataflow 93_1227_DF_DCCN_TNA1_6",
    "sourceUrl": "https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,93_1227_DF_DCCN_TNA1_6,1.0/A.ITC1.B1GQ_B_W2_S1_R_POP.Z.Z.Z.L_2020.N.Z.2025M12",
    "retrievedAt": "2026-12-01",
    "sourceVersion": "1.0",
    "edition": "2025M12",
    "methodologicalNotes": [
      "L_2020 is chain-linked with reference year 2020; do not mix with current-price V.",
      "ISTAT's source territory code is retained."
    ]
  },
  "observations": []
}
```

### GDP per capita — POC workbook, current prices

The generated `public/data/gdp-per-capita.json` follows the same model while
keeping the workbook's unit and nominal valuation explicit. For example, the
official table reports Piemonte at `38.625544` thousand euro per inhabitant in
2024 and Lombardia at `50.398856`. The dataset also includes the other 19
source units and Italy.

```json
{
  "indicator": {
    "id": "gdp-per-capita-current-prices",
    "name": "GDP per capita (current prices)",
    "description": "Gross domestic product per inhabitant at current prices; annual regional estimates.",
    "unit": "thousand euro per inhabitant",
    "source": "ISTAT",
    "nativeFrequency": "annual"
  },
  "territories": [
    { "id": "ITC1", "name": "Piemonte", "level": "region" },
    { "id": "ITC4", "name": "Lombardia", "level": "region" }
  ],
  "metadata": {
    "source": "ISTAT, Conti economici territoriali 2022–2024, Tavola 1",
    "sourceUrl": "https://www.istat.it/wp-content/uploads/2025/12/Tavole-allegate-2025-1.xlsx",
    "retrievedAt": "2026-12-01",
    "sourceVersion": "2025-12-22",
    "edition": "2022–2024 (published 22 December 2025)",
    "methodologicalNotes": [
      "Current-price values in thousands of euro; separate from chain-linked L_2020.",
      "2022 final, 2023 semi-definitive, and 2024 preliminary estimates."
    ]
  },
  "observations": [
    {
      "indicatorId": "gdp-per-capita-current-prices",
      "territoryId": "ITC1",
      "period": "2024",
      "value": 38.625544251294777
    },
    {
      "indicatorId": "gdp-per-capita-current-prices",
      "territoryId": "ITC4",
      "period": "2024",
      "value": 50.398856321357663
    }
  ]
}
```

### Employment rate 15–64 — quarterly, national

```json
{
  "indicator": {
    "id": "employment-rate-15-64",
    "name": "Employment rate, ages 15–64",
    "description": "Employment rate for both sexes (SEX 9), ages 15–64 (AGE Y15-64), seasonally adjusted.",
    "unit": "percent",
    "source": "ISTAT",
    "nativeFrequency": "quarterly"
  },
  "territories": [
    { "id": "IT", "name": "Italia", "level": "country" }
  ],
  "metadata": {
    "source": "ISTAT SDMX-WS, dataflow 150_883",
    "sourceUrl": "https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,150_883,1.0/Q.IT.EMP_R.9.Y15-64.2026M9G11",
    "retrievedAt": "2026-12-01",
    "sourceVersion": "1.0",
    "edition": "2026M9G11",
    "methodologicalNotes": [
      "The selected flow is quarterly and seasonally adjusted.",
      "No regional 15–64 employment-rate flow covering all regions was verified."
    ]
  },
  "observations": [
    {
      "indicatorId": "employment-rate-15-64",
      "territoryId": "IT",
      "period": "2004-Q1",
      "value": 57.399256
    },
    {
      "indicatorId": "employment-rate-15-64",
      "territoryId": "IT",
      "period": "2004-Q2",
      "value": 57.478935
    }
  ]
}
```

### Unemployment rate 15–64 — quarterly, regional

This example deliberately uses the distinct regional flow. It must not be
combined with the seasonally adjusted national unemployment flow.

```json
{
  "indicator": {
    "id": "unemployment-rate-15-64",
    "name": "Unemployment rate, ages 15–64",
    "description": "Unemployment rate for both sexes (SEX 9), ages 15–64 (AGE Y15-64).",
    "unit": "percent",
    "source": "ISTAT",
    "nativeFrequency": "quarterly"
  },
  "territories": [
    { "id": "ITC1", "name": "Piemonte", "level": "region" }
  ],
  "metadata": {
    "source": "ISTAT SDMX-WS, dataflow 151_914_DF_DCCV_TAXDISOCCU1_7",
    "sourceUrl": "https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,151_914_DF_DCCV_TAXDISOCCU1_7,1.0/Q.ITC1.UNEM_R.9.Y15-64.99.TOTAL.TOTAL",
    "retrievedAt": "2026-12-01",
    "sourceVersion": "1.0",
    "methodologicalNotes": [
      "This regional flow has no edition or seasonal-adjustment dimension.",
      "Regional observations are verified from 2018-Q1; preserve old ISTAT territorial codes, including separate ITD1 and ITD2."
    ]
  },
  "observations": [
    {
      "indicatorId": "unemployment-rate-15-64",
      "territoryId": "ITC1",
      "period": "2018-Q1",
      "value": 8.450918
    }
  ]
}
```

## Decisions still open

- Whether the dashboard presents 21 source territorial units or defines a
  verified aggregation to 20 administrative regions (notably for Bolzano and
  Trento).
- Whether an officially comparable regional employment-rate source or a
  methodologically approved derivation becomes available.
- The appropriate treatment of regional unemployment seasonality and
  pre-2018 revisions.
- A GDP numeric fixture and the ongoing policy for pinning/updating editions
  should be established when retrieval is implemented. No GDP value is
  fabricated in this type/documentation change.

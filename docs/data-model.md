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
| `Observation` | `indicatorId`, `territoryId`, `period`, numeric `value` | `period` is a year (`YYYY`) or quarter (`YYYY-Qn`). The period form must match the indicator's native frequency. Values stay in the indicator's stated unit. |
| `DatasetMetadata` | `source`, `sourceUrl`, `retrievedAt`, optional `sourceVersion`, optional `edition`, `methodologicalNotes` | Store the selected ISTAT flow version and edition where that flow provides them. `sourceUrl` points to the exact selected query or, when one dataset combines territories, the applicable official flow. |

`src/data/model.ts` declares types only. It does not validate at runtime that
periods match frequencies, references resolve, or values are finite; a future
normalization pipeline must enforce those invariants.

## Missing observations

An observation is present only when the source returned a numeric value. Do not
write zero, `null`, or a synthetic observation to stand for missing data.
Omission means that this dataset contains no normalized observation for that
indicator/territory/period; by itself it does not distinguish an unavailable
source value from a value that was not retrieved. Record known coverage limits
and reasons in `methodologicalNotes`, and do not infer complete coverage from
the territories listed or the source's overall period constraint.

## MVP selections and source limits

- **GDP per capita:** use the selected chain-linked `L_2020` series, in euros
  per inhabitant, with annual periods. Keep valuation in the indicator
  definition and edition in dataset metadata; do not combine this series with
  current-price `V`. ISTAT's older territorial scheme has 21 region/province
  units, including separate Bolzano (`ITD1`) and Trento (`ITD2`). No modern
  territory remapping or 20-region aggregation is implied.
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

## Example normalized datasets

The examples use the verified selections recorded in `docs/data-sources.md`;
numeric observations are included only where that research records a value.
They are deliberately small and do not imply complete time or territorial
coverage.

### GDP per capita — annual, regional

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

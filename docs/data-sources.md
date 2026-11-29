# ISTAT Data Sources

Research date: **29 November 2026**

## 1. Overview

ISTAT publishes the data needed by the MVP through the official ISTAT SDMX/SDMX-WS service. The base endpoints used in this document are:

- SDMX REST data: `https://esploradati.istat.it/SDMXWS/rest/v1.0/data/{agency},{dataflow},{version}/{key}`
- Dataflow structure: `https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/{dataflow}/1.0`
- Data structure definition: `https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/{structure}/1.0`
- Available content constraints: `https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,{dataflow},1.0/all`
- ISTAT data browser: <https://esploradati.istat.it/>

The live responses and structures below were checked against ISTAT on 29 November 2026. Edition dimensions identify a publication release; an implementation should pin the edition when reproducibility matters and periodically update to the latest confirmed edition.

## 2. GDP per capita

**Indicator:** GDP per capita (PIL pro capite)

**Selected official dataflow:** `93_1227_DF_DCCN_TNA1_6`

- Agency: `IT1`
- Version: `1.0`
- English name: **Per capita values**
- Italian name: **Valori pro capite**
- DSD: `DCCN_TNA1`
- ISTAT dataflow structure: <https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/93_1227_DF_DCCN_TNA1_6/1.0>
- ISTAT DSD: <https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/DCCN_TNA1/1.0>
- Available constraints: <https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,93_1227_DF_DCCN_TNA1_6,1.0/all>
- ISTAT metadata: <https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?nodeId=DW&metadataSetId=MS_ISTAT_TOPMETA2&reportId=DCCN_TNA1_C2&lang=en&BaseUrlMDA=https://esploradati.istat.it/METADATA_API>

### Dimensions and verified codes

The live DSD and data response identify these dimensions, in key order:

| Position | Dimension | Code used below |
|---|---|---|
| 1 | `FREQ` | `A` (annual) |
| 2 | `REF_AREA` | `IT` for Italy; region code for a region |
| 3 | `DATA_TYPE_AGGR` | `B1GQ_B_W2_S1_R_POP` |
| 4 | `BRKDW_INDUSTRY_NACE_REV2` | `Z` |
| 5 | `NONFIN_ASSETS` | `Z` |
| 6 | `EXPEND_PURPOSE_COICOPCOFOG` | `Z` |
| 7 | `VALUATION` | `L_2020` |
| 8 | `ADJUSTMENT` | `N` |
| 9 | `PRICE` | `Z` |
| 10 | `EDITION` | `2025M12` in the verified example |

`B1GQ_B_W2_S1_R_POP` is the per-capita gross domestic product code available in the live content constraint. `L_2020` denotes chain-linked values with 2020 as the reference year; `V` is also present in the constraint as an alternative valuation, but it was not selected for the MVP example. `N` denotes no adjustment.

Verified regional `REF_AREA` codes in the live constraint include `ITC1`, `ITC2`, `ITC4`, `ITH3`, `ITH4`, `ITH5`, `ITI1`, `ITI2`, `ITI3`, `ITI4`, `ITF1`, `ITF2`, `ITF3`, `ITF4`, `ITF5`, `ITF6`, `ITG1`, and `ITG2`. Based on ISTAT's NUTS 2 regional structure, these correspond to the 18 regions/regions+autonomous provinces represented by the NUTS 2 level; `ITH10` (Bolzano/Bozen) and `ITH20` (Trento) are also present for the two autonomous provinces. Exact official name/level mapping should be confirmed in the returned CSV labels before implementation.

The live constraint reported **139 territorial codes**, including national, NUTS 1/2/3 and provincial-era codes. It does not prove that every code has observations for every year or every edition.

### Verified API queries

Italy, chain-linked per-capita GDP, 2025 December edition:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,93_1227_DF_DCCN_TNA1_6,1.0/A.IT.B1GQ_B_W2_S1_R_POP.Z.Z.Z.L_2020.N.Z.2025M12>

Example region (Piedmont), same selection:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,93_1227_DF_DCCN_TNA1_6,1.0/A.ITC1.B1GQ_B_W2_S1_R_POP.Z.Z.Z.L_2020.N.Z.2025M12>

CSV was also requested with `Accept: text/csv`. The live national and Piedmont queries returned data beginning in 1995.

### Territorial and temporal coverage

- Frequency: annual.
- Time coverage stated by the live `Actual` content constraint: **1995 through 2024**.
- Edition coverage in the live constraint: `2025M1`, `2025M6`, `2025M12`.
- National and regional observations were returned for the selected `L_2020` measure. The test response begins in 1995.
- The content constraint is an availability statement, not a guarantee that all territories have complete time series; missing or revised observations must be checked per region and edition.

### Unit and definition

The dataflow name is **per capita values**, and ISTAT labels the selected aggregate **gross domestic product at market prices per inhabitant** (`R_POP`). The live label/response verifies chain-linked 2020 values (`L_2020`). The `UNIT_MEAS` and `UNIT_MULT` CSV attributes were not populated in the test rows, so the presentation unit and multiplier remain unresolved even though the aggregate definition is verified.

Official comparison: the 2020-chain-linked valuation is a volume measure. Use edition and valuation consistently; do not combine chain-linked and current-price/current-valuation series without explicit normalization.

### Limitations and unresolved points

- The exact 20-region mapping for Bolzano/Trento and the 18 regions should be validated against official ISTAT region labels in the SDMX code list before hard-coding.
- `UNIT_MEAS`, `UNIT_MULT`, and the exact per-capita unit should be confirmed from official metadata or dimension attributes rather than inferred from response values.
- Regional GDP revisions and territorial classification changes require edition-aware retrieval.
- Which valuation is simplest for the MVP (`L_2020` chain-linked volumes versus `V` current values) needs a human product decision.

## 3. Employment rate, ages 15–64

**Indicator:** Employment rate, ages 15–64 (tasso di occupazione 15–64 anni)

**Selected official dataflow:** `150_883`

- Agency: `IT1`
- Version: `1.0`
- English name: **Employment rate - quarterly seasonally adjusted data**
- Italian name: **Tasso di occupazione - dati trimestrali destagionalizzati**
- DSD: `DCCV_TAXOCCUDE1`
- ISTAT dataflow structure: <https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/150_883/1.0>
- ISTAT DSD: <https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/DCCV_TAXOCCUDE1/1.0>
- Available constraints: <https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,150_883,1.0/all>
- ISTAT metadata: <https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?nodeId=DW&metadataSetId=MS_ISTAT_TOPMETA2&reportId=DCCV_TAXOCCUDE1&lang=en&BaseUrlMDA=https://esploradati.istat.it/METADATA_API>

### Dimensions and verified codes

| Position | Dimension | Code used below |
|---|---|---|
| 1 | `FREQ` | `Q` |
| 2 | `REF_AREA` | `IT` for Italy |
| 3 | `DATA_TYPE` | `EMP_R` |
| 4 | `SEX` | `9` (total) |
| 5 | `AGE` | `Y15-64` |
| 6 | `EDITION` | `2026M9G11` in the verified example |

The live constraint also allows sex codes `1`, `2`, and `9`, and age codes from `Y15-24` to `Y15-89`. For the MVP, sex `9` and age `Y15-64` are the requested fixed selections.

### Verified API query

Italy, both sexes/total, age 15–64, seasonally adjusted:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,150_883,1.0/Q.IT.EMP_R.9.Y15-64.2026M9G11>

A live CSV request returned `2004-Q1` onward. Example observations in the returned data include `57.399256` for 2004-Q1, `57.478935` for 2004-Q2, `57.547677` for 2004-Q3, and `57.459555` for 2004-Q4.

### Territorial and temporal coverage

- Frequency: quarterly.
- Live available-period constraint: **2004-Q1 through 2026-Q2**.
- National `IT` coverage is verified.
- The live constraint lists only `IT`, `ITCD`, `ITE`, and `ITFG` as territorial codes. These are national, North-Centre, North-East/Central/North-West/South classifications; the exact macro-area mapping must be read from official labels.
- **All 20 Italian regions are not available in this selected flow.** A separate official regional LFS flow or a verified aggregation/mapping must be identified before claiming regional coverage.

### Unit and definition

The selected flow is the employment rate, seasonally adjusted, for ages 15–64. The returned observation values are percentages. The dataflow metadata URL is the authoritative definition and should be used for the exact denominator and ILO/LFS methodology. The CSV response did not populate `UNIT_MEAS` or `UNIT_MULT` in the test rows, so no alternate unit was assumed.

### Comparability and limitations

- Seasonally adjusted series are suitable for quarter-to-quarter trend comparison but should not be mixed with non-adjusted/national series.
- ISTAT's labor-force regulation changed for releases through 2020; the flow has a separate previous-regulation dataflow, `150_1175` and `150_1168` families. This selected flow is the current quarterly seasonally adjusted series, but metadata should be checked for breaks and back-casting.
- Revisions, edition codes, and seasonal recalculation can change historical observations.
- The 2026 dataflow/period constraint should be re-read periodically because the response can add new editions and quarters.

## 4. Unemployment rate

**Indicator:** Unemployment rate (tasso di disoccupazione)

**Selected official dataflow:** `151_884`

- Agency: `IT1`
- Version: `1.0`
- English name: **Unemployment rate - quarterly seasonally adjusted data**
- Italian name: **Tasso di disoccupazione - dati trimestrali destagionalizzati**
- DSD: `DCCV_TAXDISOCCUDE1`
- ISTAT dataflow structure: <https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/151_884/1.0>
- ISTAT DSD: <https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/DCCV_TAXDISOCCUDE1/1.0>
- Available constraints: <https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,151_884,1.0/all>
- ISTAT metadata: <https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?nodeId=DW&metadataSetId=MS_ISTAT_TOPMETA2&reportId=DCCV_TAXDISOCCUDE1&lang=en&BaseUrlMDA=https://esploradati.istat.it/METADATA_API>

### Dimensions and verified codes

| Position | Dimension | Code used below |
|---|---|---|
| 1 | `FREQ` | `Q` |
| 2 | `REF_AREA` | `IT` for Italy |
| 3 | `DATA_TYPE` | `UNEM_R` |
| 4 | `SEX` | `9` (total) |
| 5 | `AGE` | `Y15-64` |
| 6 | `EDITION` | `2026M9G11` in the verified example |

The task did not restrict the unemployment age band. `Y15-64` is the common 15–64 total-series selection and was used for MVP consistency. The live flow also provides `Y15-24`, `Y15-34`, `Y15-74`, `Y25-34`, `Y35-49`, `Y50-64`, and `Y50-74`.

### Verified API query

Italy, both sexes/total, age 15–64, seasonally adjusted:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,151_884,1.0/Q.IT.UNEM_R.9.Y15-64.2026M9G11>

A live CSV request returned `2004-Q1` onward. Example observations in the returned data include `8.269441` for 2004-Q1, `8.158632` for 2004-Q2, `7.993391` for 2004-Q3, and `8.032428` for 2004-Q4.

### Territorial and temporal coverage

- Frequency: quarterly.
- Live available-period constraint: **2004-Q1 through 2026-Q2**.
- National `IT` coverage is verified.
- The live constraint lists only `IT`, `ITCD`, `ITE`, and `ITFG` as territorial codes.
- **All 20 Italian regions are not available in this selected flow.** A separate official regional LFS flow or verified data source must be identified before claiming regional coverage.

### Unit and definition

The selected flow is the unemployment rate, seasonally adjusted. The returned values are percentages. The metadata URL is the authoritative source for the labour-force denominator and ILO/LFS definition. The CSV test did not populate `UNIT_MEAS` or `UNIT_MULT`, so no alternate unit was assumed.

### Comparability and limitations

- Seasonally adjusted series are suitable for trend comparison but should not be mixed with non-seasonally adjusted values.
- ISTAT has separate previous-regulation releases for unemployment (including `151_1178` and `151_1176` families). Confirm whether the current flow's back series is comparable before producing a single 1992–present series.
- Revisions and edition changes can alter historical observations.
- The 15–64 age selection is a reasonable but explicit choice; broad-all-age ISTAT unemployment series are not equivalent to this exact selection.

## 5. Cross-indicator consistency

All three indicators can use ISTAT SDMX-WS 2.1 REST data queries with the same agency and base URL pattern, but their dimensional schemas and frequencies differ:

| Indicator | Frequency | Territorial scope verified | Historical constraint | Edition example |
|---|---|---|---|---|
| GDP per capita | Annual | National and regional/NUTS coverage | 1995–2024 | `2025M12` |
| Employment rate 15–64 | Quarterly, seasonally adjusted | National and macro-area codes | 2004-Q1–2026-Q2 | `2026M9G11` |
| Unemployment rate | Quarterly, seasonally adjusted | National and macro-area codes | 2004-Q1–2026-Q2 | `2026M9G11` |

The labor flows have the same dimensions for this selection but use different `DATA_TYPE` codes: `EMP_R` versus `UNEM_R`. GDP per capita uses a 10-dimension regional national-accounts structure.

## 6. Historical comparability

- **GDP per capita:** annual and available from 1995 in the live constraint, but the `EDITION` and `VALUATION` dimensions must remain explicit. Territorial and methodological revisions can require edition matching.
- **Employment rate:** quarterly from 2004-Q1 in the selected current-regulation flow. Compare seasonally adjusted values within that flow and check metadata before extending into older previous-regulation series.
- **Unemployment rate:** quarterly from 2004-Q1 in the selected current-regulation flow. Check metadata and edition before combining with previous-regulation series.

Do not normalize labor percentages to annual values solely for chart alignment. Preserve the source frequency and aggregate only if the dashboard explicitly defines an aggregation rule.

## 7. Recommended retrieval strategy

Use ISTAT SDMX-WS as the only MVP source.

1. First retrieve each flow's live structure and `availableconstraint` document.
2. Select GDP per capita with `A`, `IT` or a region code, `B1GQ_B_W2_S1_R_POP`, `Z/Z/Z`, `L_2020`, `N`, `Z`, and an explicitly pinned edition.
3. Select the employment and unemployment flows with `Q`, `IT` or a verified regional code, `EMP_R` or `UNEM_R`, sex `9`, age `Y15-64`, and the current edition.
4. Pin editions for reproducible builds. On scheduled refresh, discover the latest edition in the constraint and update only after verifying that the same dimensions and regional classifications still exist.
5. Normalize observations outside the browser: stable `indicator`, `territory`, `frequency`, `period`, `unit`, `edition`, and `value` fields.
6. Preserve source notes and revisions rather than overwriting prior observations silently.
7. Reject or flag territorial codes that do not return observations for every intended region rather than silently treating missing observations as zero.

## 8. Limitations and unresolved questions

### Verified readiness

- **GDP per capita:** ready for national and 20-region investigation because the live flow has Italy, region-level NUTS 2, and provincial ISO-style territorial codes plus annual observations. Exact unit and region-label mapping need final metadata confirmation.
- **Employment rate:** ready for national implementation and likely macro-area research, but **not ready for a verified 20-region dashboard** in the selected flow.
- **Unemployment rate:** ready for national implementation and likely macro-area research, but **not ready for a verified 20-region dashboard** in the selected flow.

### Unresolved

- An official regional employment-rate 15–64 flow for all 20 regions was not verified.
- An official regional unemployment-rate flow for all 20 regions was not verified.
- GDP unit fields and the exact presentation unit need confirmation from official metadata.
- The Bolzano/Trento and 18-region mapping, and all official labels, require final code-list verification.
- Human approval is needed on whether the MVP is national-only or requires an additional regional labor-flow discovery step.
- Human approval is needed on whether GDP per capita should use chain-linked 2020 values or current valuation.

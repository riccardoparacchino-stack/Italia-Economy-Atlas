# Data Sources

Research date: **1 December 2026**

## 1. Overview

ISTAT publishes MVP data through its official SDMX/SDMX-WS service and
publication downloads. The base endpoints used in this document are:

- SDMX REST data: `https://esploradati.istat.it/SDMXWS/rest/v1.0/data/{agency},{dataflow},{version}/{key}`
- Dataflow structure: `https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/{dataflow}/1.0`
- Data structure definition: `https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/{structure}/1.0`
- Available content constraints: `https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,{dataflow},1.0/all`
- Eurostat Statistics API: `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{datasetCode}?{filters}`
- ISTAT data browser: <https://esploradati.istat.it/>

The recorded live ISTAT responses and structures below were checked on
1 December 2026; the follow-up transport failures do not establish that the
datasets are missing. Edition dimensions identify a publication release; an
implementation should pin the edition when reproducibility matters and
periodically update to the latest confirmed edition.

**Follow-up validation status (1 December 2026):** direct retries of the GDP,
employment and regional-unemployment data queries timed out at the SDMX host.
The legacy `dati.istat.it` portal redirects to the same unavailable
EsploraDati browser. The official `www.istat.it` site and its publication
downloads are reachable; the GDP POC uses its published workbook. The separate
Eurostat API was reachable and returned regional GDP-per-inhabitant
observations; see the API audit below. Previously recorded live ISTAT SDMX
findings remain distinct from this follow-up.

**Latest GDP edition retry (1 December 2026):** the single 45-second request
to `https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,93_1227_DF_DCCN_TNA1_6,1.0/all`
failed with `curl: (28) Connection timed out after 45002 milliseconds`.
Consequently, the current chain-linked SDMX edition list remains unknown.
Those endpoints did not provide a current `L_2020` observation.

## 2. GDP per capita

### Official downloadable dataset used by the POC

The official release [Conti economici territoriali – 2022–2024](https://www.istat.it/comunicato-stampa/conti-economici-territoriali-2022-2024/)
was published on **22 December 2025** and updated on 23 December. Its
[Tavole-allegate-2025-1.xlsx](https://www.istat.it/wp-content/uploads/2025/12/Tavole-allegate-2025-1.xlsx)
workbook was retrieved successfully from ISTAT. **Tavola 1** is titled
“PIL PER ABITANTE - valori correnti in migliaia di euro” and reports Italy
and 21 source territorial units for 2022, 2023, and 2024. The table reports
current-price (nominal) values in **thousand euro per inhabitant**; these are
not the chain-linked `L_2020` series. The POC stores this publication as the
separate indicator `gdp-per-capita-current-prices`.

The table's 21 rows correspond to 19 regions plus separate autonomous
provinces Bolzano (`ITD1`) and Trento (`ITD2`); there is no
Trentino-Alto Adige aggregate in this table. The workbook supplies official
territorial labels, not codes; the pipeline maps exact labels to the
territorial codes listed below from ISTAT's GDP code list. The release marks
2022 as final, 2023 as semi-definitive, and 2024 as preliminary. For a direct
source check, the workbook reports 2024 values of `38.625544` thousand euro
for Piemonte (`ITC1`) and `50.398856` for Lombardia (`ITC4`).

This workbook provides three annual observations per territory. ISTAT's
official page says that the historical regional GDP series from 1995 includes
current-price, previous-year-price, and chain-linked-2020 aggregates, but
those longer series are currently served via the unavailable EsploraDati
host. The POC does not infer those missing historical observations. Because
the downloadable POC uses current prices, it must remain separate from any
future `L_2020` dataset.

### Alternative public API tested: Eurostat

The public [Eurostat Statistics API](https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-detailed-guidelines/api-statistics)
provides a separate official source; it is **not the ISTAT API**. A Node.js
`fetch` request to dataset `nama_10r_2gdp` returned HTTP 200 without
credentials. The response is JSON-stat 2.0 and exposes dimensions `freq`,
`unit`, `geo`, and `time`.

Tested query:

`https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10r_2gdp?freq=A&unit=EUR_HAB&geo=ITC1&geo=ITC4&sinceTimePeriod=2022&untilTimePeriod=2024`

The response identifies the dataset as “Gross domestic product (GDP) at
current market prices by NUTS 2 region”, with `EUR_HAB` labelled “Euro per
inhabitant”. It returned these actual values:

| Eurostat geo | Territory | 2022 | 2023 | 2024 |
|---|---|---:|---:|---:|
| `ITC1` | Piemonte | 34,500 | 37,400 | 38,600 |
| `ITC4` | Lombardia | 45,900 | 49,100 | 50,400 |

The full API dataset metadata covers 2000–2024. Inspection of actual returned
observations found 2022–2024 data for all 21 Italian NUTS 2 units and Italy.
Eurostat's current geography codes differ from the older ISTAT code list:
`ITD1`–`ITD5` map by label to Eurostat `ITH1`–`ITH5`, and `ITE1`–`ITE4` map
to `ITI1`–`ITI4`; the other Italian regional codes match. Preserve the codes
as returned by each source and use an explicit, verified crosswalk if joining
them.

In the tested response, Eurostat returned `EUR_HAB` values in increments of
100 euros per inhabitant, less precise than the ISTAT workbook's decimal
thousand-euro values. The series are not interchangeable: for Bolzano in
2024 the ISTAT workbook reports
`61.6019` thousand euro per inhabitant, while the Eurostat API returns
`61,400` euro per inhabitant. Eurostat describes the regional figures as
estimates based on harmonized methodology and notes that revisions can
change the full time series.

The API response exposes dataset-level `updated` / `UPDATE_DATA` timestamps
(the tested dataset reported **10 February 2026**) and observation status
flags where present; it does not expose a distinct edition selector or
historical snapshots in this data endpoint. Eurostat's metadata says that
national revisions can revise regional GDP and that `b` marks a break when a
full-series revision cannot be made immediately. A reproducible refresh
should retain each retrieved snapshot and its update metadata.

Eurostat's guide documents optional dimension filters, repeated parameters
for multiple values, and `sinceTimePeriod` / `untilTimePeriod`. It documents
JSON as the response format, but no numeric request quota was found on the
checked page. Large extracts can be asynchronous and return a 413 warning;
the API does not notify when ready, so callers must retry the request. A
deliberately invalid query that added `na_item=B1GQ` returned HTTP 400 with
`INVALID_QUERY_DIMENSION` because `NA_ITEM` is not a dimension in this
dataset. This is an unsupported query, not evidence that the dataset or
observations are missing.

### Reproducible API dataset

`npm run data:refresh:eurostat` runs `scripts/fetch-eurostat-gdp.mjs`. It
queries the same API with `freq=A`, `unit=EUR_HAB`, Italy plus the 21 verified
Italian NUTS 2 codes, `lang=en`, and the 2000–2024 period range. The script
parses JSON-stat dimensions and values, requires every expected territory and
year to have a finite positive observation in the API's observed €100
increments, and writes the normalized dataset to
`public/data/gdp-per-capita-eurostat.json`. The generated file records the
exact request URL, dataset code, retrieval timestamp and dataset-level update
timestamp. Since the API provides no edition selector or snapshot history,
each refresh may reflect revisions and overwrites the previous generated file;
archive copies separately if vintage history is required. Keep the ISTAT
workbook dataset separate. The dashboard consumes the Eurostat dataset.

### Regional household income and employee compensation benchmarks

**API extraction verified 5 December 2026.** A read-only extraction queried
Italy plus the 21 Italian NUTS 2 units for 2000 onward, preserving Eurostat's
codes and separate Bolzano (`ITH1`) and Trento (`ITH2`) units. The response was
JSON-stat; source timestamps and selected dimensions are recorded in each
generated file.

| Dataset | Exact selection | Definition and unit | Verified coverage |
|---|---|---|---|
| [`nama_10r_2hhinc`](https://ec.europa.eu/eurostat/databrowser/product/page/nama_10r_2hhinc) | `freq=A`, `unit=EUR_HAB`, `direct=BAL`, `na_item=B6N` | Net disposable income of private households, euro per inhabitant | 550/550 observations: 22 territories × 25 years, 2000–2024; no missing observations in this selection. API update timestamp: 20 May 2026. |
| [`nama_10r_2lp10`](https://ec.europa.eu/eurostat/databrowser/view/NAMA_10R_2LP10%24DEFAULTVIEW/default/table) | `freq=A`, `nace_r2=TOTAL`, `na_item=D1_SAL_PER`, `unit=EUR` | ESA 2010 compensation per employee, euro; total economy | 528/550 observations: 22 territories × 24 years, 2000–2023. All 22 values for 2024 are missing even though 2024 appears in the time dimension. API update timestamp: 26 June 2026. |

For 2024, the selected household-income values include Italy at €22,000 per
inhabitant, Bolzano at €30,300 and Calabria at €16,200. For 2023, compensation
per employee includes Italy at €41,100, Bolzano at €49,500 and Calabria at
€32,400. These values are validation examples, not salary thresholds or
personal estimates. Eurostat ESA 2010 compensation of employees (D.1) includes
wages and salaries plus employer social contributions; it is not take-home
pay or an employee's gross salary. [Eurostat definition](https://ec.europa.eu/eurostat/statistics-explained/SEPDF/cache/13746.pdf#page=1)

The separate SES source provides harmonized gross earnings but is collected
every four years; its 2022 metadata says only a limited set of indicators is
published at NUTS 1 level. It remains a possible separate gross-earnings
benchmark for macroregions, but does not replace the annual national-accounts
income and compensation series above. [SES 2022 metadata](https://ec.europa.eu/eurostat/cache/metadata/en/earn_ses2022_esms.htm)

#### EU27 macroregional extraction — NUTS 1

The European outputs select the **92 NUTS 1 codes for the EU27 under NUTS
2024**, taken from Eurostat GISCO's official
[`NUTS_AT_2024.csv`](https://gisco-services.ec.europa.eu/distribution/v2/nuts/csv/NUTS_AT_2024.csv)
code table. The Eurostat API returns all 92 requested geo codes for both
indicators. Codes are explicitly listed in the refresh script; they are not
inferred from arbitrary geo-code prefixes. The files retain the API's English
labels and `NUTS 2024` edition metadata.

| Dataset | Selection | Latest common-complete year | Extracted observations | Coverage notes |
|---|---|---:|---:|---|
| `nama_10r_2hhinc` | `freq=A`, `unit=EUR_HAB`, `direct=BAL`, `na_item=B6N` | 2023 | 1,976 | 92/92 regions complete in 2023; 2024 has values for only 20/92. Some older years are also incomplete. |
| `nama_10r_2lp10` | `freq=A`, `nace_r2=TOTAL`, `na_item=D1_SAL_PER`, `unit=EUR` | 2023 | 2,199 | 92/92 regions complete in 2023; 2024 has values for only 34/92. Nine historical cells are missing through 2023. |

The two outputs cover 2000 through 2023 and preserve available historical
observations even when a year is incomplete. Null cells remain absent; the
latest year is chosen only when all 92 NUTS 1 regions have values. This permits
charts to show gaps without disguising them as zero. The first comparable
EU27 snapshot is therefore 2023 for both indicators, though the Italian
NUTS 2 income file reaches 2024.

NUTS 2024 is pinned so territorial codes do not silently shift during refresh.
The classification changes to NUTS 2027 on 1 January 2027; a future upgrade
must review the code list and correspondence tables, then generate a distinct
geographic vintage rather than mixing editions. [Eurostat NUTS overview](https://ec.europa.eu/eurostat/web/nuts)

`npm run data:refresh:eurostat:regional` runs
`scripts/fetch-eurostat-regional-benchmarks.mjs` and writes
`public/data/household-disposable-income-per-capita-eurostat.json` and
`public/data/compensation-per-employee-eurostat.json`, plus the EU NUTS 1 files
`public/data/household-disposable-income-per-capita-eurostat-eu-nuts1.json` and
`public/data/compensation-per-employee-eurostat-eu-nuts1.json`. It validates the
dataset identity, dimension order and labels, selected categories, exact geo
codes, and observations. For each scope, the latest period is derived from
actual numeric observations and must be complete for every requested
territory; newer partial periods are excluded. Earlier missing cells are
omitted rather than replaced with zero. Each file records its exact query,
retrieval timestamp, Eurostat update timestamp and geographic edition.
Re-running the script leaves a file untouched when its source vintage and
normalized data have not changed.

The `Refresh Eurostat regional benchmarks` GitHub Actions workflow runs
monthly and on manual dispatch. It opens or updates the branch/PR
`codex/eurostat-regional-refresh` only when generated snapshots change. Review
the source timestamps, coverage and definitions before merging; refreshes do
not update `main` directly. Repository Actions settings must allow workflows
to create pull requests. The EU27 NUTS 1 income and compensation files feed the
European Dashboard; the Italian NUTS 2 files remain unattached to the UI.
These benchmark files remain separate from GDP, ISTAT data, CCNL minima and
personal salary calculations.

#### European household-income and rent-price project — extraction verified

The official Eurostat Statistics API was reachable from the implementation
environment on 8 December 2026. A repeatable refresh script now retrieves the
selected JSON-stat datasets, checks dimensions/selections/geography/base year,
and writes normalized static files. No cells were copied from the Data
Browser. The browser only requests these local JSON files.

| Dataset | Exact API selection | Source values and coverage verified on 8 December 2026 |
|---|---|---|
| `nama_10r_2hhinc` | `freq=A`, `unit=EUR_HAB`, `direct=BAL`, `na_item=B6N` | Net disposable household income per inhabitant in euro. 2,644 observations across 27 EU countries and 92 NUTS 1 macroregions, 2000–2024. Countries: 26/27 in each year 2000–2011, 27/27 in 2012–2023, and 12/27 in 2024. NUTS 1: 76/92 in 2000–2001, 72/92 in 2002–2011, 92/92 in 2012–2023, and 20/92 in 2024. |
| `prc_hicp_aind` | `freq=A`, current API `unit=INX_A_AVG`, `coicop=CP041` | Annual-average HICP index for actual rentals for housing. 787 observations across 27 EU countries, 1996–2025. Coverage is 20/27 in 1996, 21/27 in 1997, 23/27 in 1998–1999, 25/27 in 2000, and 27/27 in 2001–2025. This is a price index, not rent in euros. |

Eurostat's current API no longer returns the legacy `I15` unit code: a request
using it returned an empty unit dimension. The current category is
`INX_A_AVG` (“Annual average index”). The script requires the source's 2015
value to equal 100 for all 27 countries; that condition was verified in the
downloaded response. It therefore uses the official annual-average CP041
series with the requested 2015 base, while recording the current API code
rather than claiming the unavailable legacy code. See [the Eurostat dataset](https://ec.europa.eu/eurostat/databrowser/view/PRC_HICP_AIND__custom_10807933/default/table?lang=en)
and [HICP metadata](https://ec.europa.eu/eurostat/cache/metadata/en/prc_hicp_esms.htm).

Both series have a verified 2015 observation for every territory used in the
index calculation (119/119 income geographies and 27/27 countries for HICP).
The chart expresses each original source value as `100 × value / its own
2015 value`; raw Eurostat values remain in the normalized JSON. The latest
common-complete year is 2023 for all 119 income geographies, and 2023 for
country income plus rents. HICP extends through 2025; income has only 12
country and 20 NUTS 1 observations in 2024. Coverage is computed from actual
numeric cells, not the dataset's time dimension. Missing cells remain absent,
and charts leave gaps.

The refresh command is `npm run data:refresh:eurostat:income-rents`, backed by
`scripts/fetch-eurostat-income-rents.mjs`. It writes
`public/data/household-disposable-income-per-capita-eurostat-europe.json`
(countries and NUTS 1, original EUR_HAB values) and
`public/data/rent-hicp-eurostat-eu.json` (national CP041 values). Each file
records the exact API URL, retrieval time, source update timestamp, unit and
coverage notes. Country income comes from Eurostat's national geo observations;
it is never calculated by averaging or summing macroregions. No regional
HICP series was selected or verified, so the Macroregioni view is income-only
and does not copy or estimate a national rent index for NUTS 1.

#### Demography, housing and quality-of-life catalog extraction

The Eurostat Statistics API was reachable from this environment. On 8 December
2026, `npm run data:refresh:eurostat:catalog` successfully retrieved 25
additional datasets and normalized **228,353 numeric observations** to static
JSON files in `public/data/`. The extraction includes population and density
(NUTS 2/3), demographic counts and rates, migration flows, income distribution,
poverty, housing affordability/conditions/tenure, national house-price
indices, regional education/labor/health/digital access, and national air
pollutant emissions. The
[catalog inventory](data-catalog.md#eurostat-catalog-snapshots) records each
file's exact selections, observation count, geography count and observed
period range; each generated file additionally records the exact API URL,
retrieval and source-update timestamps, dimension labels, flags, and coverage
by period.

The request scope is the 27 EU Member States for national series and EU
territories matching NUTS 2/3 code lengths for regional datasets. This
geographic filter does not harmonize historic boundaries. Coverage values in
the catalog are counts of distinct territories and numeric observations over
the full time range, not a guarantee of complete panels. In particular:

- The population snapshots use only `age=TOTAL` and `sex=T`. A request for
  broader age detail exceeded the API response-size limit; no age-profile
  completeness is claimed.
- `demo_gind` counts and crude rates are separate outputs because their units
  differ. Migration age totals and single-age categories, tenure categories,
  and ISCED categories may overlap and must not be added together.
- The annual and quarterly HPI select total, newly built, and existing
  dwellings. The total is not an additional disjoint category. These are
  2025=100 index series, not dwelling price levels or euros per square metre.
- The extracted regional employment rate is ages 15–64; regional unemployment
  is ages 15–74. Neither changes the distinct national labor-rate definitions
  documented elsewhere in this file.
- Air emissions are national totals by pollutant, not local ambient
  concentrations or estimates of personal exposure.
- Missing cells are omitted, never filled with zero. Eurostat status flags are
  retained on observations when supplied.

The focused parser and validation tests run with
`npm run test:eurostat:catalog`. The snapshots are available to future static
projects but have not been integrated into additional dashboard views.
City Statistics requests remain unextracted after broad requests returned
HTTP 413. OMI price quotations remain access-gated. The public ISTAT IDISE
2023 regional ZIP packages were confirmed, and a Piemonte sample workbook's
`ASC_2023`, `ADU_2023`, and `ADU_SEZ` sheets were inspected; a repeatable
multi-region download, definition mapping, and normalized snapshot have not
yet been implemented.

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

The live dataflow uses ISTAT's older territorial code scheme in the `CL_ITTER107` code list. It exposes `ITC1`, `ITC2`, `ITC3`, `ITC4`, `ITD1`, `ITD2`, `ITD3`, `ITD4`, `ITD5`, `ITE1`, `ITE2`, `ITE3`, `ITE4`, `ITF1`, `ITF2`, `ITF3`, `ITF4`, `ITF5`, `ITF6`, `ITG1`, and `ITG2`. The official Italian/English labels are:

| Territorial code | Official ISTAT label |
|---|---|
| `ITC1` | Piemonte |
| `ITC2` | Valle d'Aosta / Vallée d'Aoste |
| `ITC3` | Liguria |
| `ITC4` | Lombardia |
| `ITD1` | Provincia Autonoma Bolzano / Bozen |
| `ITD2` | Provincia Autonoma Trento |
| `ITD3` | Veneto |
| `ITD4` | Friuli-Venezia Giulia |
| `ITD5` | Emilia-Romagna |
| `ITE1` | Toscana |
| `ITE2` | Umbria |
| `ITE3` | Marche |
| `ITE4` | Lazio |
| `ITF1` | Abruzzo |
| `ITF2` | Molise |
| `ITF3` | Campania |
| `ITF4` | Puglia |
| `ITF5` | Basilicata |
| `ITF6` | Calabria |
| `ITG1` | Sicilia |
| `ITG2` | Sardegna |

This code scheme exposes **21 NUTS-style territorial units** because Trentino-Alto Adige/Südtirol is represented by the two autonomous provinces `ITD1` and `ITD2`. Administratively, Italy has 20 regions; for the dashboard, `ITD1` and `ITD2` are the appropriate entries for the province/region-equivalent split of Trentino-Alto Adige. The two Bolzano/Trento units must not be silently merged with a separate Trentino-Alto Adige aggregate unless the product explicitly adds that aggregate.

The count reconciles as **19 source units corresponding one-to-one to
administrative regions, plus two autonomous-province units (`ITD1` Bolzano and
`ITD2` Trento) for the single administrative region Trentino-Alto
Adige/Südtirol**. Thus 20 administrative regions and 21 source territorial
units are both correct, but describe different reporting units. The documented
data queries verify the two province codes; they do not establish an
observation for a Trentino-Alto Adige aggregate. Preserve the two codes unless
a separately verified aggregate and an explicit presentation rule are adopted.
Use all 21 source units as the source-faithful default. A 20-region view
requires an explicit, indicator-appropriate aggregation; do not form it by
taking an unweighted mean of per-capita GDP or unemployment rates.

The live constraint reported **139 territorial codes**, including national, NUTS 1/2/3 and provincial-era codes. It does not prove that every code has observations for every year or every edition.

### Previously verified API queries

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

### Edition and reproducibility policy

The recorded constraint exposed `2025M1`, `2025M6` and `2025M12`; `2025M12`
is the latest edition verified by the earlier research and is the appropriate
baseline for reproducing its examples. This is not a claim that it remains the
latest edition now. For any retrieval, pin one explicit edition for the whole
dataset, including all territories and periods; do not request a moving
"latest" edition per territory. Record the edition and retrieval date, and
treat a later edition as a deliberate new snapshot after checking its
availability and territorial coverage. Retain the prior snapshot so
revisions can be compared rather than silently overwritten.

### Unit and definition

The dataflow name is **per capita values**, and ISTAT labels the selected aggregate **gross domestic product at market prices per inhabitant** (`R_POP`). The live valuation code list defines `L_2020` as **chain linked - reference year 2020** and `V` as **current prices**. The unit code list defines `EURO` and unit multiplier `0` as **Units**. The observed values are therefore euros per inhabitant; they are not thousands or millions of euro. The `UNIT_MEAS` and `UNIT_MULT` CSV attributes were blank in the test rows, but the SDMX unit code lists and the scale of the observations confirm the presentation unit.

**Practical valuation comparison:**

- `L_2020`: volume/real series with 2020 as the reference year. It removes the inflation/current-price component and is preferable for comparing living standards over time or for ranking regions over several years.
- `V`: current-price/nominal series. It reflects both real production changes and price changes and is preferable only for a nominal-current-euro view.

**Methodological preference:** use `L_2020` for an explicitly selected
real-GDP comparison across years. The Dashboard and Projects POC use Eurostat
`nama_10r_2gdp` at current market prices because the ISTAT SDMX endpoint was
unavailable in the audit run; do not describe that series as real GDP. Keep
Eurostat, the ISTAT workbook, and any future ISTAT `L_2020` series separate,
and never compare or combine their raw values as one series.

National and regional observations use the same dataflow, DSD, aggregate, valuation and annual frequency; therefore they share the same national-accounts definition.

### Limitations

- Regional GDP revisions and territorial classification changes require edition-aware retrieval.
- The live response exposes territorial units from an older ISTAT/NUTS classification. Preserve the source code rather than silently relabeling every code in a modern territorial hierarchy.
- If the MVP wants 20 administrative regions rather than 21 NUTS-style province/region units, Trentino-Alto Adige/Südtirol must be presented as an aggregate or the two provinces must be treated as two dashboard entries by an explicit product rule.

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
- **All 20 Italian regions are not available in this selected flow.** The live catalog was searched for a regional employment-rate flow, and no official DSD/dataflow providing 15–64 employment-rate observations for all region/province units was found.
- An official older regional employment **count** flow exists as `150_1188_DF_DCCV_OCCUPATIT1_UNT2020_39` (`Employment (thousands) - previous regulation (until 2020) - regional data`). It does not provide `EMP_R`, has only `Y_GE15`, and cannot serve as the requested 15–64 employment-rate indicator without combining it with a compatible regional labour-force denominator. That derivation is not verified by ISTAT and is not recommended for the MVP.
- The recorded selected-flow constraint contains `IT`, `ITCD`, `ITE` and `ITFG`; territorial codes alone do not establish regional employment-rate coverage. The exact macro-area labels still require checking against the live official code-list metadata.

**Finding:** regional 15–64 employment-rate coverage remains **unverified**.
The existing catalog search did not identify an official regional rate flow,
but the follow-up could not retrieve the live catalog and therefore cannot
prove that no such flow exists. Keep the MVP employment indicator national
only; do not derive it from the older regional counts without an ISTAT-approved
denominator and methodology.

### Unit and definition

The selected flow is the employment rate, seasonally adjusted, for ages 15–64. The returned observation values are percentages. The dataflow metadata URL is the authoritative definition and should be used for the exact denominator and ILO/LFS methodology. The CSV response did not populate `UNIT_MEAS` or `UNIT_MULT` in the test rows, so no alternate unit was assumed.

### Comparability and limitations

- Seasonally adjusted series are suitable for quarter-to-quarter trend comparison but should not be mixed with non-adjusted/national series.
- ISTAT's labor-force regulation changed for releases through 2020; the flow has a separate previous-regulation dataflow, `150_1175` and `150_1168` families. This selected flow is the current quarterly seasonally adjusted series, but metadata should be checked for breaks and back-casting.
- Revisions, edition codes, and seasonal recalculation can change historical observations.
- The 2026 dataflow/period constraint should be re-read periodically because the response can add new editions and quarters.

## 4. Unemployment rate

**Indicator:** Unemployment rate (tasso di disoccupazione)

**National comparison flow:** `151_884`

- Agency: `IT1`
- Version: `1.0`
- English name: **Unemployment rate - quarterly seasonally adjusted data**
- Italian name: **Tasso di disoccupazione - dati trimestrali destagionalizzati**
- DSD: `DCCV_TAXDISOCCUDE1`
- ISTAT dataflow structure: <https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/151_884/1.0>
- ISTAT DSD: <https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/DCCV_TAXDISOCCUDE1/1.0>
- Available constraints: <https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,151_884,1.0/all>
- ISTAT metadata: <https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?nodeId=DW&metadataSetId=MS_ISTAT_TOPMETA2&reportId=DCCV_TAXDISOCCUDE1&lang=en&BaseUrlMDA=https://esploradati.istat.it/METADATA_API>

**Recommended regional dataflow:** `151_914_DF_DCCV_TAXDISOCCU1_7`

- English name: **Regional data - duration of unemployment**
- Italian name: **Dati regionali - durata della disoccupazione**
- DSD: `DCCV_TAXDISOCCU1`
- ISTAT dataflow structure: <https://esploradati.istat.it/SDMXWS/rest/v1.0/dataflow/IT1/151_914_DF_DCCV_TAXDISOCCU1_7/1.0>
- ISTAT DSD: <https://esploradati.istat.it/SDMXWS/rest/v1.0/datastructure/IT1/DCCV_TAXDISOCCU1/1.0>
- Available constraints: <https://esploradati.istat.it/SDMXWS/rest/v1.0/availableconstraint/IT1,151_914_DF_DCCV_TAXDISOCCU1_7,1.0/all>
- ISTAT metadata: <https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?nodeId=DW&metadataSetId=MS_ISTAT_TOPMETA2&reportId=DCCV_TAXDISOCCU1&lang=en&BaseUrlMDA=https://esploradati.istat.it/METADATA_API>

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

### Regional dimensions

The regional flow `151_914_DF_DCCV_TAXDISOCCU1_7` has this key order:

| Position | Dimension | Code used below |
|---|---|---|
| 1 | `FREQ` | `Q` |
| 2 | `REF_AREA` | region/province code |
| 3 | `DATA_TYPE` | `UNEM_R` |
| 4 | `SEX` | `9` (total) |
| 5 | `AGE` | `Y15-64` |
| 6 | `EDU_LEV_HIGHEST` | `99` (total) |
| 7 | `CITIZENSHIP` | `TOTAL` |
| 8 | `DURATION_UNEMPLOYMENT` | `TOTAL` |

The regional DSD has no `EDITION` dimension.

### Verified API query

Italy, both sexes/total, age 15–64, seasonally adjusted:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,151_884,1.0/Q.IT.UNEM_R.9.Y15-64.2026M9G11>

A live CSV request returned `2004-Q1` onward. Example observations in the returned data include `8.269441` for 2004-Q1, `8.158632` for 2004-Q2, `7.993391` for 2004-Q3, and `8.032428` for 2004-Q4.

Piedmont, regional total, age 15–64:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,151_914_DF_DCCV_TAXDISOCCU1_7,1.0/Q.ITC1.UNEM_R.9.Y15-64.99.TOTAL.TOTAL>

Bolzano, regional total, age 15–64:

<https://esploradati.istat.it/SDMXWS/rest/v1.0/data/IT1,151_914_DF_DCCV_TAXDISOCCU1_7,1.0/Q.ITD1.UNEM_R.9.Y15-64.99.TOTAL.TOTAL>

Live CSV requests returned `200` and observations from `2018-Q1` through `2026-Q2` for the tested regions. The first verified Piedmont observations include `8.450918` for 2018-Q1 and `6.222792` for 2026-Q2. The Bolzano series begins with `3.054951` in 2018-Q1.

### Territorial and temporal coverage

- Frequency: quarterly.
- Live available-period constraint: **2004-Q1 through 2026-Q2**.
- National `IT` coverage is verified.
- The national flow's live constraint lists only `IT`, `ITCD`, `ITE`, and `ITFG` as territorial codes.
- The separate regional flow returned observations for all 21 old territorial units from `ITC1` through `ITG2`, including separate `ITD1` Bolzano and `ITD2` Trento. This represents 20 administrative regions plus the province-level split of Trentino-Alto Adige.
- Verified regional observations cover **2018-Q1 through 2026-Q2** in the live tested series.

### Unit and definition

The selected national flow is the unemployment rate, seasonally adjusted. The regional flow is also defined as `UNEM_R` and is suitable for a regional unemployment-rate series; the returned values are percentages. The metadata URLs are authoritative for the labour-force denominator and ILO/LFS definition. The CSV tests did not populate `UNIT_MEAS` or `UNIT_MULT`, so no unit multiplier was inferred.

### Comparability and limitations

- The national flow is explicitly seasonally adjusted (`151_884`); the regional flow has no seasonal-adjustment dimension (`151_914_DF_DCCV_TAXDISOCCU1_7`). They share quarterly frequency and the selected `UNEM_R`, sex `9`, age `Y15-64` values, but differ in source flow and available metadata: the national flow has edition `2026M9G11`, while the regional flow has no `EDITION` dimension and adds total-category dimensions for education, citizenship and unemployment duration. Do not present them as a single directly comparable quarterly series or interpret their levels as methodologically equivalent.
- **Decision:** retain national and regional unemployment as separate datasets. Direct cross-territory comparison is not established by matching the indicator name, unit, age and sex alone. A comparability claim would require a verified unadjusted national series or official documentation confirming the estimation and seasonal-adjustment relationship.
- ISTAT has separate previous-regulation releases for unemployment (including `151_1178` and `151_1176` families). Confirm whether the current flow's back series is comparable before producing a single 1992–present series.
- Revisions and edition changes can alter historical observations.
- The 15–64 age selection is a reasonable but explicit choice; broad-all-age ISTAT unemployment series are not equivalent to this exact selection.

## 5. Cross-indicator consistency

All three indicators can use ISTAT SDMX-WS 2.1 REST data queries with the same agency and base URL pattern, but their dimensional schemas and frequencies differ:

| Indicator | Frequency | Territorial scope verified | Historical constraint | Edition example |
|---|---|---|---|---|
| GDP per capita, POC workbook | Annual | Italy and 21 source units | 2022–2024 | Published 22 December 2025 |
| GDP per capita, `L_2020` SDMX | Annual | National and regional/NUTS coverage in recorded responses | 1995–2024 | `2025M12` in recorded response |
| GDP per capita, Eurostat API | Annual | Italy and 21 NUTS 2 units, actual observations checked | 2000–2024 | Dataset updated 2026-02-10; no edition dimension |
| Employment rate 15–64 | Quarterly, seasonally adjusted | National and macro-area codes | 2004-Q1–2026-Q2 | `2026M9G11` |
| Unemployment rate | Quarterly | National seasonally adjusted flow; regional flow for 21 territorial units | National: 2004-Q1–2026-Q2; regional: 2018-Q1–2026-Q2 | National edition `2026M9G11`; regional flow has no edition |

The national employment and unemployment flows use parallel keys for their MVP selections but different `DATA_TYPE` codes: `EMP_R` versus `UNEM_R`. The regional unemployment flow uses additional dimensions (`EDU_LEV_HIGHEST`, `CITIZENSHIP`, `DURATION_UNEMPLOYMENT`) and has no `EDITION` dimension. GDP per capita uses a separate 10-dimension national-accounts structure.

## 6. Historical comparability

- **GDP per capita:** the POC workbook covers 2022–2024 at current prices; the longer series from 1995 was previously verified through SDMX. Keep `EDITION` and `VALUATION` explicit when retrieving that series. The current SDMX edition remains unverified because the endpoint timed out.
- **Employment rate:** quarterly from 2004-Q1 in the selected current-regulation flow. Compare seasonally adjusted values within that flow and check metadata before extending into older previous-regulation series.
- **Unemployment rate:** the national seasonally adjusted flow is quarterly from 2004-Q1 and uses editions. The regional flow is quarterly from 2018-Q1 in the verified responses and has no edition dimension or adjustment dimension. Do not combine the two series as if they were seasonally comparable.

Do not normalize labor percentages to annual values solely for chart alignment. Preserve the source frequency and aggregate only if the dashboard explicitly defines an aggregation rule.

## 7. Retrieval strategy and implementation status

The Eurostat API pipeline is implemented as a separate normalized dataset at
`public/data/gdp-per-capita-eurostat.json`; it is separate from the ISTAT
workbook dataset and is the source loaded by the dashboard. Keep both sources and their
territorial codes, units, and observations separate. Do not call either
provider from the browser. Direct ISTAT SDMX retrieval remains blocked by
transport timeouts in this audit, not by a verified missing series. Using
Eurostat as primary is the current product decision because it provides 2000–
2024 coverage; its values, code system, and revision policy remain distinct
from ISTAT's.

1. First retrieve each flow's live structure and `availableconstraint` document.
2. For the chain-linked GDP series, select `A`, `IT` or a region code, `B1GQ_B_W2_S1_R_POP`, `Z/Z/Z`, `L_2020`, `N`, `Z`, and an explicitly pinned edition. The POC workbook is a separate current-price series.
3. For national employment/unemployment, select `Q`, `IT`, `EMP_R` or `UNEM_R`, sex `9`, age `Y15-64`, and the edition explicitly. For regional unemployment, use `Q`, an ISTAT territorial code, `UNEM_R`, sex `9`, age `Y15-64`, `99`, `TOTAL`, `TOTAL`; this regional flow has no edition.
4. Pin national editions for reproducible builds. On scheduled refresh, discover the latest edition in the constraint and update only after verifying that the same dimensions and territorial classifications still exist.
5. Normalize observations outside the browser using source-specific datasets with stable `indicator`, `territory`, `frequency`, `period`, `unit`, source version, and value fields.
6. Preserve source notes and update timestamps. The Eurostat refresh overwrites its output and cannot select or archive historical editions; archive snapshots separately if vintage history is required.
7. Reject or flag territorial codes that do not return observations for every intended region rather than silently treating missing observations as zero.

## 8. Limitations and unresolved questions

### Verified readiness

- **GDP per capita:** the dashboard uses Eurostat `nama_10r_2gdp` for 2000–2024. The separate ISTAT workbook contains official 2022–2024 current-price observations and remains a non-primary static dataset. Direct ISTAT SDMX was not viable in this audit run because the host timed out; this does not establish that the dataset is missing.
- **Employment rate:** national implementation is ready. No official regional 15–64 employment-rate flow was verified for all 20 regions.
- **Unemployment rate:** national and regional implementation have verified official flows. Regional coverage is verified for 21 old territorial units, including separate Bolzano and Trento, but the regional series is not seasonally adjusted and cannot be mixed directly with the national seasonally adjusted series.

### Unresolved

- ISTAT regional employment-rate 15–64: no verified official regional flow identified; whether to derive a rate from compatible counts is unresolved and not recommended without ISTAT methodological confirmation.
- Regional unemployment has no adjustment dimension in the recorded structure; its direct comparability with the seasonally adjusted national flow is not established. Pre-2018 regional back-casting and revisions also need confirmation.
- Whether to present 21 source units or define a defensible 20-region aggregation remains a product decision. The code-count difference itself is resolved: Bolzano and Trento are separate units for one administrative region.
- The recorded GDP edition policy is to pin an explicit edition; the latest edition and availability must be refreshed from ISTAT before implementation because this follow-up could not reach the API.
- Eurostat is now the dashboard's primary GDP source, while its values and territorial codes differ from the ISTAT workbook. Do not merge the series or present Eurostat and ISTAT observations as a continuous source lineage.

## 9. Proposed CCNL, inflation and payroll inputs

**Audit date: 1 December 2026.** The source checks below include a five-contract
coverage audit, two dated C3 contractual minimum levels, the documented
increase between them, and matching monthly FOI observations. They do not
establish an individual's salary, a continuous long-run FOI series across the
2026 classification break, or a production refresh pipeline. Current GDP
retrievals, source selections and outputs above are not changed by this plan.

| Source and intended use | Access method and evidence checked | Historical coverage verified here | Update cadence | Limits and automation assessment |
|---|---|---|---|---|
| [CNEL National Archive](https://www.cnel.it/archivio-contratti/entra-nell-archivio) — contract identity and agreement documents | CNEL identifies its National Archive as the official source under Art. 17 of Law 936/1986. Its [historical CCNL workbook](https://www.cnel.it/media/docs/default-source/archivio-contratti---cartelle-excel/principali-ccnl-storici.xlsx?sfvrsn=3f0d85db_3) and [deposited-text summary](https://www.cnel.it/media/docs/default-source/archivio-contratti---cartelle-excel/documento-riepilogativo-testi-depositati.xlsx?sfvrsn=896515fe_17) were downloaded and inspected as Excel workbooks. They list source code `C011`, “CCNL per i dipendenti dalle aziende metalmeccaniche e della installazione di impianti”, with Federmeccanica and Assistal among the employer associations; the deposited-text summary labels it vigente. The exact 5 February 2021 version's CNEL record/document identifier was not established. | The workbooks verify that the metalworking agreement family is listed; they do not establish a complete archive start date or provide a dated wage-level series. CNEL states the archive is official, but a continuous historical wage-table dataset was not found. | Agreements are deposited/processed; no fixed update cadence for the workbooks or wage tables was verified. | Contract-level code/title/status information is downloadable, but wage tables require document-level interpretation. Full schedule extraction, API/bulk access and repeatable automated refresh remain **unverified**. |
| [Federmeccanica CCNL text](https://www.federmeccanica.it/relazioni-industriali/contratto-collettivo-nazionale-di-lavoro-ccnl.html) and FIM-CISL union materials for [June 2023 (article and table PDF)](https://www.fim-cisl.it/2023/06/07/ccnl-metalmeccanici-federmeccanica-assistal-aumenti-giugno-2023/) and [June 2024 (joint signatories' release)](https://www.fim-cisl.it/2024/06/07/federmeccanica-assistal-13752-di-aumento-per-i-lavoratori-dellindustria-metalmeccanica/) — historic contractual minimum levels | Federmeccanica identifies the national agreement dated 5 February 2021. The FIM-CISL June 2023 [table PDF](https://www.fim-cisl.it/wp-content/uploads/2023/06/Flyer-A4-ridotto-aumenti-Giugno-2023-Fim-Cisl-1-1.pdf) lists the C3 (former level 5) monthly minimum as **€1,993.04** from 1 June 2023. The joint union-signatory June 2024 release reports the C3 increase to contractual minimums of **€137.52 per month**, effective 1 June 2024. The June 2024 level **€2,130.56** is the arithmetic sum of the documented June 2023 minimum and this increase; the 2024 flyer itself reports the increase, not a complete revised table. | Two adjacent dated C3 levels are supported by union materials, with the 2024 level reconstructed from the prior level plus the explicitly reported increase. This is not a complete historical wage ladder; the exact CNEL record/document identifier for the 5 February 2021 version remains unverified. | The cited observations apply to the two stated effective dates. Agreement renewals/amendments and tables are issued irregularly; no consolidated cadence was verified. | These are contractual gross minimum benchmarks, not actual worker salaries or net pay. The 2024 tranche's 6.9% basis is IPCA-NEI, not FOI. Manual source verification is demonstrated for this bounded sample; automated wage-table extraction is **not demonstrated**. |
| [ISTAT consumer-price series](https://www.istat.it/tavole-di-dati/prezzi-al-consumo-dati/), [FOI data-browser category](https://esploradati.istat.it/databrowser/#/it/dw/categories/IT1,Z0400PRI,1.0/PRI_CONBWCOL), [Rivaluta table 7 download](https://rivaluta.istat.it/Rivaluta/TavoleStream.action?meseA=Ottobre&annoA=2026&tav=7&ultimoAnno=2026&ultimoMese=Ottobre), and [ISTAT 2026 base-transition notice](https://www.istat.it/notizia/indice-dei-prezzi-per-le-rivalutazioni-monetarie/) — FOI excluding tobacco | ISTAT's page identifies monthly and annual-average FOI tables and base-specific ranges. The official Rivaluta table 7 was downloaded as an Excel 97–2003 (`.xls`) workbook; its sheet “Indici-Generale senza tabacchi” labels the series `FOI(nt)` / “Indice generale (senza tabacchi)” and supplies monthly columns. The June 2023 and June 2024 cells are **118.6** and **119.5** respectively in the `Base 2015=100` section. ISTAT says the base changed to 2025=100 from January 2026 and publishes a `1.214` linking coefficient to the prior 2015=100 base. | ISTAT lists national FOI from 2016 in base 2015=100, from 2011 in base 2010=100, and 1996–2010 in base 1995=100. The Rivaluta workbook spans January 1947–October 2026 across separate base sections; FOI excluding tobacco is noted from February 1992. These are not one unbroken, common-definition series. | Monthly. The table downloaded here ends at October 2026; this is the selected request's end period, not a claim that no later release exists. | The `1.214` coefficient links reference bases; it does not remove ISTAT's stated ECOICOP v2 break. ISTAT says the 1996–2025 historical series must be reconstructed under ECOICOP v2. Until that comparable history is published, do not splice pre-2026 observations to the 2026 base-2025 series using the coefficient alone. A same-base June 2023–June 2024 comparison remains within the 2015-base series. One direct download and manual parse succeeded; a stable automated refresh/revision process has **not** been demonstrated. |
| [MEF Open Data Dichiarazioni](https://www1.finanze.gov.it/finanze/analisi_stat/public/index.php?opendata=yes) — historical observed tax-return statistics and validation context | Public interactive catalog with annual declaration tables and direct CSV, Excel, PDF and RDF downloads. The checked page includes `2025 a.i. 2024` IRPEF statistics and identifies declared variables such as taxable income, gross/net tax and deductions. | The latest release visible on the audit date concerns 2024 income declarations filed in 2025 (published 23 Apr 2026). The catalog's earliest declaration year was not established in this audit. Declaration year and income/tax year must be kept distinct. | Annual data releases; observed publication date differs from the underlying tax year. | These are reported/aggregated declarations, not the statutory year-by-year rate and threshold schedule needed to calculate a person's net pay. CSV downloads can be automated **conditionally** for selected statistical series after schema/version tests; do not infer legal rules from group averages. Statutory tax parameters need year-specific official legal/administrative sources. |
| [INPS statistical observatories](https://www.inps.it/it/it/dati-e-bilanci/osservatori-statistici-e-altre-statistiche.html), [INPS Norme, Atti e Sentenze](https://www.inps.it/it/it/inps-comunica/atti.html), and [Gazzetta Ufficiale / Normattiva](https://www.gazzettaufficiale.it/) — employee social-contribution parameters and aggregate validation | INPS describes observatories covering the labour market, employment structure, remuneration and pensions. Its official acts page states that it includes public INPS acts and circulars. This audit did not identify a consolidated public table/API of universal employee contribution rates. Rate instructions must be selected from official acts by year and worker/employer category. | No complete historical rate series or start year was verified. The observatory landing page mentions a 2000–2014 historical series for certain pension/social-assistance publications; that does not establish historical coverage of contribution rates. | Circulars/administrative instructions as law and rates change; frequency is rule-dependent, not a single statistical refresh schedule. | Rates and bases vary by regime, sector, employer characteristics, worker status and caps/exemptions. A single national rate is not defensible. Aggregate observatories describe populations, not individual payroll rules. Automation is **low/conditional** until the applicable circulars, machine-readable content, and rule dimensions are resolved; rate approval needs human review. |

### CCNL historical coverage comparison

Ratings apply to the cited, tested material and listed periods, not to the
completeness of each entire contract archive: **A** means dated tabular values
are directly available for manual verification; **B** means only parts of the
series or adjustments are evidenced, or additional territorial/version
dimensions block a single complete series; **C** means there is not enough
accessible evidence to verify dated wage values. “Automation not tested”
means no extraction process was run; a downloadable file or public page alone
does not establish an automatable feed.

Contract updates are irregular, triggered by renewals, amendments and the
effective dates specified in each agreement; no common publication cadence or
stable wage-table feed was verified for these five contracts.

| CNEL code and exact agreement scope | Official versions, sources and formats checked | Direct wage evidence, classifications and coverage found | Rating, gaps and automation |
|---|---|---|---|
| **C011** — metalworking and plant-installation employees; CNEL historical workbook links older code C013 for 1966-11-15–1998-12-31. | CNEL historical/deposited-text workbooks (XLSX); [Federmeccanica's 5 February 2021 agreement page](https://www.federmeccanica.it/relazioni-industriali/contratto-collettivo-nazionale-di-lavoro-ccnl.html); FIM-CISL's [June 2023 table](https://www.fim-cisl.it/2023/06/07/ccnl-metalmeccanici-federmeccanica-assistal-aumenti-giugno-2023/) (HTML/PDF) and [June 2024 adjustment notice](https://www.fim-cisl.it/2024/06/07/federmeccanica-assistal-13752-di-aumento-per-i-lavoratori-dellindustria-metalmeccanica/) (HTML). | The 5 February 2021 agreement is identified, but its exact CNEL deposited-version record was not matched. A C3 (former level 5) tabular minimum is directly listed for 2023-06-01; the 2024-06-01 notice publishes the increase, not a complete revised table. Only these adjacent dates are supported; no complete level ladder or intervening history is evidenced. | **B** — 2024 minimum is derived from the published 2023 minimum plus the published adjustment; keep that derivation explicit. These are contractual minima, not actual salaries. Manual verification of this bounded sample exists; wider wage-table extraction and automation are not demonstrated. |
| **A011** — agricultural and florovivaisti employees; CNEL workbook links older code A191 for 2006-04-26–2009-12-31. | FLAI's [contract archive](https://www.flai.it/contratti/ccnl/ccnl-operai-agricoli-e-florovivaisti/) links the 2022–2025 CCNL PDF and a May 2026 agreement record; the [May 2022 renewal notice](https://www.flai.it/primo-piano/siglato-ccnl-operai-agricoli-e-florovivaisti-soddisfazione-dei-sindacati/) and [May 2026 renewal hypothesis](https://www.flai.it/primo-piano/lavoro-siglato-il-ccnl-operai-agricoli-e-florovivaisti-2026-2029/) are HTML. The archive page's metadata is inconsistent: it pairs a 23 May 2022 signature date with 2026–2029 validity while linking the 2022–2025 text and a May 2026 verbale. | The 2022 national agreement and 2022–2025 text are identifiable. The 2022 notice reports national increases of 3% from June 2022, 1.2% from January 2023 and 0.5% from June 2023, but it is not a classification-level wage table. The 2026 notice calls the new renewal an agreement hypothesis pending worker validation and confirms that provincial contracts retain economic competence for the following biennium. The national and provincial bargaining levels, agricultural/florovivaisti classifications and local wage schedules must not be collapsed into one national paid-minimum series. | **B** — primary texts and selected increase dates are accessible, but the inspected announcements do not establish a complete, independently checked class-by-date wage ladder; provincial CPL values/version coverage and the final 2026 agreement identity are material gaps. PDF transcription may be possible, but no extraction or automation was tested. |
| **H011** — Terziario, Distribuzione e Servizi; CNEL workbook links older code H101 for 1992-07-15–1998-12-31. | Confcommercio's [CCNL page and wage tables](https://www.confcommercio.it/-/ccnl-terziario-distribuzione-servizi-testo-unico-2019) (HTML) identify the renewal signed 22 March 2024 and link the [2026 consolidated text](https://www.confcommercio.it/documents/20126/64376/CCNL_dipendenti-terziario-distribuzione-servizi_2026.pdf) (PDF); page checked 1 December 2026. | Direct level tables cover effective dates 2023-04-01, 2024-04-01, 2025-03-01, 2025-11-01, 2026-11-01 and 2027-02-01. The page separates base pay, contingency + EDR, other elements and monthly total, for Q and levels I–VII plus sales operators' categories. The agreement is stated to run through 2027-03-31. A separately listed one-off payment is not recurring minimum pay and must be excluded. These tables support the displayed dates, not a complete history back to the older linked code. | **A** — the current HTML source exposes dated values by classification for direct checking; the effective-date series from April 2023 through February 2027 is usable within that scope. Broader older history is not verified. HTML extraction and refresh automation were not tested. |
| **I100** — logistics, freight transport and shipping employees (excluding managers); CNEL workbook links older code I125 for 1991-07-25–1998-12-31. | Confetra's [minimum-pay page](https://www.confetra.com/minimi-contrattuali/) (HTML with 2026 PNG tables) and its public [WordPress page record](https://www.confetra.com/wp-json/wp/v2/pages/233) were checked. Confetra also has a [6 December 2024 renewal reference](https://www.confetra.com/rinnovo-ccnl-6-12-2024/), which resolves to a press-review PDF rather than a wage schedule. | The current page labels monthly 2026 minima as including contractual minimums (ex-contingency and EDR) plus EPA, and separates non-travelling and travelling staff. The WordPress REST record's legacy `_et_pb_old_content` contains a 2018 table, but the visible current page is 2026-only; the intervening 2018–2026 dated tables and the exact CNEL record for the 2024 agreement were not verified. Older level labels and the current travelling/non-travelling structures require separate mapping. | **B** — directly accessible snapshots exist, but they do not prove a continuous sequence of renewal steps or consistent classifications. Current figures are published as images; OCR/extraction was not tested. The 2024 press-review PDF is not evidence of a complete wage table. |
| **F012** — construction companies and cooperatives; CNEL historical workbook links older code F011 for 1969-12-03–2012-12-31. | Fillea's [construction agreements and wage-table index](https://www.filleacgil.net/ccnl-e-tabelle-salariali-edilizia) (HTML) links separate industry, cooperative, PMI and artisanal agreements and dated PDF tables. The F012 renewal is the agreement for industry/cooperatives: economic part agreed 28 January 2025 and normative part signed 21 February 2025. Legacoop confirms the renewal was completed; the CNEL-derived agreement listing identifies code F012, effective 1 February 2025, expiry 30 June 2028 and deposit on 10 March 2025. | The cooperative table PDFs directly expose dates 2018-07-01, 2019-07-01, 2020-09-01, 2022-03-01, 2023-07-01, 2025-02-01, 2026-03-01 and 2027-03-01. Industry and cooperative schedules are separate. The 2025–2027 cooperative PDF lists monthly base pay, contingency, EDR, total and hourly rates; it notes that the territorial sector allowance (ITA) must be added and varies by province/region. The 2022–2023 PDF reports new minima separately, so its values must not be confused with the full totals in the later component tables. | **A** — dated wage tables are directly available and selected values have now been manually checked for one bounded scope (cooperative, level I / parameter 100, 2025–2027). The Fillea index still labels the 2025 entry “ipotesi” and shows 29 January, while the signed final agreement is dated 21 February; use the signed agreement and Legacoop confirmation, not the stale index label. The direct CNEL archive host returned HTTP 403 in this audit, so the record identity was cross-checked against a CNEL-derived public listing and the signed agreement. Historical classification/component harmonization and local ITA remain out of scope. PDF extraction and repeatable automation were not tested. |

### F012 bounded manual validation — cooperative, level I

**Scope selected:** F012 / Edilizia Cooperative only; level I, parameter 100
(the 2025 renewal explicitly identifies parameter 100 as *operaio comune*).
Do not mix this schedule with the F012 industry table, the separate PMI
(F018) or artisanal (F015) agreements, or local construction supplements.

**Agreement identity and status:** the Fillea index still labels its 2025
industry/cooperative entry “ipotesi” and dates it 29 January 2025. That label
is stale for determining final status. Legacoop states that the economic
agreement was reached on 28 January and the normative part was signed on
21 February 2025, completing the F012 renewal. The CNEL-derived agreement
listing identifies the 21 February 2025 renewal as F012, effective
1 February 2025, expiring 30 June 2028 and deposited 10 March 2025. The
signed agreement itself identifies the parties and F012 contract scope.
The CNEL archive host returned HTTP 403 during this audit; the deposited
record metadata was therefore corroborated through the CNEL-derived listing,
not directly retrieved from the CNEL host.

Sources:
- [Fillea CCNL and wage-table index](https://www.filleacgil.net/ccnl-e-tabelle-salariali-edilizia)
- [Fillea cooperative wage tables, 2025/2026/2027 (PDF)](https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/Tabelle_salariali_edilizia_COOPERATIVE_2025_2026_2027.pdf)
- [Signed F012 renewal, 21 February 2025 (PDF)](https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/20250221_Verbale_accordo_rinnovo-CCNL_EDILIZIA_INDUSTRIA_E_COOPERATIVE_2025_compressed-compresso.pdf)
- [Legacoop confirmation of completed renewal](https://www.legacoop.coop/rinnovato-il-ccnl-imprese-edili-e-cooperative/25/)
- [CNEL-derived F012 agreement record](https://osservatorioccnl.it/ccnl/lavoratori-dipendenti-delle-imprese-edili-ed-affini-e-delle-cooperative/accordi/212523)

**Manually checked Level I / parameter 100 table values:**

| Effective date | Minimum base pay | Contingency | EDR | Monthly total | Hourly rate |
|---|---:|---:|---:|---:|---:|
| 2025-02-01 | €1,085.21 | €513.73 | €10.33 | €1,609.27 | €9.30 |
| 2026-03-01 | €1,135.21 | €513.73 | €10.33 | €1,659.27 | €9.59 |
| 2027-03-01 | €1,185.21 | €513.73 | €10.33 | €1,709.27 | €9.88 |

The monthly total equals minimum base pay + contingency + EDR. It **excludes
the ITA (indennità territoriale di settore)**, which the Fillea table explicitly
says varies by province/region and must be added. Therefore these figures are
not a complete territory-specific gross wage. The agreement sets the
parameter-100 increase at €80 from February 2025, then €50 from March 2026
and €50 from March 2027.

The signed agreement retains a level VIII* row in its cooperative
annex, while Fillea's summary table lists levels VII–I. The agreement footnote
states that level VIII was suppressed from the 18 July 2018 agreement, without
prejudice to existing classifications and pay. This is a legacy-protection
note, not evidence that level VIII is a generally active level in the current
schedule. The fixture therefore stays on level I and does not infer a mapping
for level VIII.

The manually verified records are stored in
[`public/data/ccnl-f012-cooperative-sample.json`](../public/data/ccnl-f012-cooperative-sample.json).
The dedicated validator and tests are
[`scripts/ccnl-f012-validator.mjs`](../scripts/ccnl-f012-validator.mjs) and
[`scripts/ccnl-f012-validator.test.mjs`](../scripts/ccnl-f012-validator.test.mjs);
run them with `npm run data:validate:f012` and `npm run test:f012`.
This fixture is isolated from the C011/FOI sample and is not consumed by the
dashboard.

#### F012 cooperative historical audit: 2018–2023

Audit scope: only F012 Edilizia Cooperative, level I / parameter 100,
excluding the industry, PMI and artisanal schedules and excluding territorial
ITA, EVR and local/individual supplements. The Fillea cooperative index links
one PDF to both the 2022-03-01 and 2023-07-01 labels. That PDF contains a
single “nuovi minimi” table dated from its own 2022 agreement and must not be
treated as a component table or as two observations of the 2022/2023 increase.

| Effective date | Fillea PDF / locator | Classification | Minimum base pay | Contingency | EDR | Other national components | Monthly total | Hourly rate | Evidence status / comparability |
|---|---|---|---:|---:|---:|---|---:|---:|---|
| 2018-07-01 | [Cooperative 2018 table](https://www.filleacgil.net/images/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/TABELLA_SALARIALE_EDILIZIA_COOP_2018.pdf), table row I, PDF title “CCNL EDILIZIA COOPERATIVE 1 LUGLIO 2018”; PDF metadata was created 2020-06-30. Agreement: 18 July 2018 renewal linked from Fillea index. | Level I; parameter 100 is not printed in this page, but the index maps this row to the cooperative level-I series. | €878.21 | €513.73 | €10.33 | No I-level EVR/ITA/other national component is shown in this row. | €1,402.27 | €8.11 | **Direct**. Comparable to 2019/2020 component tables for the visible I-level national components. ITA remains outside the total. |
| 2019-07-01 | [Cooperative 2019 table](https://www.filleacgil.net/images/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/TABELLA_SALARIALE_EDILIZIA_COOP_DAL_2019.pdf), table row I, PDF title “CCNL EDILIZIA COOPERATIVE 1 LUGLIO 2019”; PDF metadata was created 2020-06-30. | Level I; parameter 100 not printed on this page. | €888.21 | €513.73 | €10.33 | No I-level EVR/ITA/other national component is shown in this row. | €1,412.27 | €8.16 | **Direct**. Comparable to 2018/2020 component tables. ITA remains outside the total. |
| 2020-09-01 | [Cooperative 2020 table](https://www.filleacgil.net/images/GIORGI/Dipartimento_Edilizia/Tabella_paga_Coop_01.09.2020.pdf), table row I, one-page PDF, PDF title “CCNL EDILIZIA COOPERATIVE 1 SETTEMBRE 2020”; PDF metadata was created 2020-03-06, apparently predating the stated table date. | Level I; parameter 100 not printed on this page. | €913.21 | €513.73 | €10.33 | No I-level EVR/ITA/other national component is shown. | €1,437.27 | €8.31 | **Direct**. Comparable to 2018/2019 component tables. The creation date is metadata only, not an effective date or publication assertion. |
| 2022-03-01 | [Cooperative 2022/2023 “nuovi minimi” PDF](https://www.filleacgil.net/images/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/TABELLA_SALARIALE_EDILIZIA_COOPERATIVE_2022_2023.pdf), level I, parameter 100; PDF metadata is created 2022-03-10 and identifies the cooperative new-minimum presentation. Agreement signed 3 March 2022. | Level I / parameter 100. | €965.21 | Unavailable | Unavailable | Not shown in this presentation. ITA, EVR, superminimums and local/individual items are not components of this table. | Unavailable / **non-comparable as a total** | Unavailable | **Direct for minimum base pay; non-comparable for the missing component/total fields**. The €92.00 column is the complex-row total increase for parameter 100, split €52.00 from 2022-03-01 and €40.00 from 2023-07-01. Do not add it to 2020 contingency/EDR and label the result a verified total. |
| 2023-07-01 | Same [cooperative 2022/2023 “nuovi minimi” PDF](https://www.filleacgil.net/images/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/TABELLA_SALARIALE_EDILIZIA_COOPERATIVE_2022_2023.pdf), level I, parameter 100. The index does not link a separate 2023 component-table PDF. | Level I / parameter 100. | €1,005.21 | Unavailable | Unavailable | Not shown. | Unavailable / **non-comparable as a total** | Unavailable | **Direct for minimum base pay; non-comparable for missing components**. This endpoint is not a re-keyed copy of a component table. |
| 2025-02-01 | [Cooperative 2025/2026/2027 table](https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/Tabelle_salariali_edilizia_COOPERATIVE_2025_2026_2027.pdf), level I row, PDF title “CCNL EDILIZIA COOPERATIVE 1 FEBBRAIO 2025”; the existing fixture is the end-to-end source validation of this endpoint. | Level I / parameter 100; the signed agreement identifies this level as operaio comune. | €1,085.21 | €513.73 | €10.33 | ITA shown only as an explicit territorial addition outside the table; EVR and individual/local items are excluded. | €1,609.27 excluding ITA | €9.30 | **Direct** for the national components and the hourly value. A 2024 observation and the 2025 pre-February state remain missing. |
| 2026-03-01 | Same cooperative 2025/2026/2027 table, level I row. | Level I / parameter 100. | €1,135.21 | €513.73 | €10.33 | ITA excluded; EVR/local/individual items excluded. | €1,659.27 excluding ITA | €9.59 | **Direct** for the included national components. |
| 2027-03-01 | Same cooperative 2025/2026/2027 table, level I row. | Level I / parameter 100. | €1,185.21 | €513.73 | €10.33 | ITA excluded; EVR/local/individual items excluded. | €1,709.27 excluding ITA | €9.88 | **Direct** for the included national components. |

The 2018, 2019 and 2020 PDFs preserve the same visible level-I label and
component layout: minimum base pay, contingency, EDR, monthly total and hourly
rate. The 2022/2023 PDF changes the presentation to parameter-based “new
minimums” and does not state contingency or EDR. The 2025 PDF returns to a
component layout but explicitly requires a territorial ITA addition. It
does not add EVR or individual/local supplements. No source in this audit
evidences EVR or ITA levels, so these components remain outside every
historical observation.

Classification continuity is supported for level I / parameter 100 only across
the level-I labels and the explicit 2022/2025 parameter-100 references. The
2018 and 2019 PDFs do not print parameter 100, and the 2020 PDF does not
print it either. The 2025 signed agreement identifies parameter 100 as
*operaio comune*. This agreement-level interpretation should be corroborated
against the 2018, 2022 and 2025 agreement texts before it is used to
automatically map archival classifications.

#### F012 cooperative contractual continuity: 2023–2025

This continuity audit covers the F012 cooperative schedule only. It does not
combine the 2022 industry/cooperative agreement with the separate PMI or
artisanal renewal or with ITA, EVR, local supplements or individual items.

| Effective date | Agreement or adjustment | Official source / locator | Level / parameter | Verified values and components | Evidence status | Continuity notes |
|---|---|---|---|---|---|---|
| 2023-07-01 | 2022 renewal: second tranche of the €92 increase, signed 3 March 2022. | [Fillea cooperative 2022/2023 “nuovi minimi” PDF](https://www.filleacgil.net/images/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/TABELLA_SALARIALE_EDILIZIA_COOPERATIVE_2022_2023.pdf), page/row I; [ANCE 3 March 2022 renewal notice](https://ance.it/2022/03/firmato-il-contratto-collettivo-nazionale-di-lavoro-delledilizia/) states the €92 total, €52 from 2022-03-01 and €40 from 2023-07-01. | Level I / parameter 100. | €1,005.21 minimum value in the 2023 column. Contingency, EDR, other national components, monthly total and hourly rate: unavailable. | **Direct** for €1,005.21 and the 2023 tranche; **non-comparable** for component fields. | The PDF's presentation is parameter-based and labelled “nuovi minimi”, not a component-based wage table. The €40 tranche is its second increase, not a separate published total wage component. |
| 2024-xx-xx | No 2024 adjustment verified in this audit. | Fillea's cooperative table index jumps from 2023 to the 2025/2026/2027 PDF. Fillea, ANCE and Legacoop source searches found no separate cooperative 2024 wage-table PDF or adjustment record. | Level I / parameter 100. | No directly verified minimum or component value. | **Unavailable**. | Absence from the tested official index and source searches is evidence of a source gap, not proof that no payment or correction occurred. |
| 2025-01-28 | Economic agreement reached for the F012 renewal. | [Legacoop completed-renewal notice](https://www.legacoop.coop/rinnovato-il-ccnl-imprese-edili-e-cooperative/) records economic agreement on 28 January 2025 and normative signature on 21 February 2025. [ANCE 2025 renewal notice](https://ance.it/2025/02/rinnovato-il-contratto-collettivo-nazionale-di-lavoro-delledilizia/) records the €180 parameter-100 increase. | Level I / parameter 100. | First tranche €80 effective 2025-02-01; later €50 tranches effective 2026-03-01 and 2027-03-01. No 2025 table components published in these HTML notices alone. | **Direct** for agreement/increase dates and amount; **unavailable** for a 2025 HTML component total. | This is an agreement and publication date distinct from the 2025-02-01 effective date and 2025-02-21 signing date. |
| 2025-02-01 | F012 renewed component table; first economic tranche effective. | [Fillea cooperative 2025/2026/2027 PDF](https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/Tabelle_salariali_edilizia_COOPERATIVE_2025_2026_2027.pdf), level I row and footnote, under “1 FEBBRAIO 2025”. [Signed F012 renewal](https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/20250221_Verbale_accordo_rinnovo-CCNL_EDILIZIA_INDUSTRIA_E_COOPERATIVE_2025_compressed-compresso.pdf), economic and duration clauses. | Level I / parameter 100; signed agreement identifies parameter 100 as *operaio comune*. | Minimum base pay €1,085.21; contingency €513.73; EDR €10.33; monthly total €1,609.27 excluding ITA; hourly rate €9.30. | **Direct** for all listed table components. | The 2025-02-01 state is the first fixture observation. ITA is explicitly excluded and must be added from a territorial table. |
| 2025-02-21 | Economic and normative renewal signature; publication/confirmation follows later. | [Legacoop 21 February signed-renewal record](https://www.legacoop.coop/rinnovato-il-ccnl-imprese-edili-e-cooperative/); [ANCE renewal notice](https://ance.it/2025/02/rinnovato-il-contratto-collettivo-nazionale-di-lavoro-delledilizia/); [signed verbale](https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/20250221_Verbale_accordo_rinnovo-CCNL_EDILIZIA_INDUSTRIA_E_COOPERATIVE_2025_compressed-compresso.pdf). | Level I / parameter 100. | No new level-I component value is introduced solely by the signature date. Effective base-pay change remains 2025-02-01. | **Direct** for signature and contract status. | Signature is not a retroactive component observation; it confirms the agreement whose economic tranche was already effective 1 February 2025. |
| 2026-03-01 | Second 2025-renewal tranche. | Same Fillea 2025/2026/2027 PDF, level I row. | Level I / parameter 100. | Minimum base pay €1,135.21; contingency €513.73; EDR €10.33; monthly total €1,659.27 excluding ITA; hourly rate €9.59. | **Direct**. | This is a fixture endpoint outside the 2023–2025 bridge. |
| 2027-03-01 | Third 2025-renewal tranche. | Same Fillea 2025/2026/2027 PDF, level I row. | Level I / parameter 100. | Minimum base pay €1,185.21; contingency €513.73; EDR €10.33; monthly total €1,709.27 excluding ITA; hourly rate €9.88. | **Direct**. | This confirms the full €180 parameter-100 schedule only from 2025 onward, not 2023 components. |

The 2023–2025 base-pay arithmetic is consistent in isolation:
€1,005.21 (2023 “nuovi minimi” value) + €80.00 (2025 first tranche) =
€1,085.21 (2025 table's minimum base pay). This is a **derived reconciliation**
only. The 2023 PDF does not label €1,005.21 explicitly as the minimum base-pay
component, contingency or EDR. It therefore does not prove that contingency,
EDR or hourly convention remained unchanged. The 2025 renewal states that the
increase applies to “minimum base pay and salary”; it does not supply the
2023–2025 intervening state of any other component.

The 2022 agreement establishes the 2023 level-I minimum value and the
2025 agreement establishes the 2025 value and the €80 base-pay increase.
However, no official 2024 cooperative wage table or 2024 adjustment was
located. The 2025 document may overlap the 2022 agreement's expiry
30 June 2024; the exact 2024 year-end, lapse/renewal and ratification
transitions are not evidenced.

**2023–2025 continuity decision:** **NO-GO** for a reliable component-based
bridge. Directly verified are the 2023-07-01 level-I / parameter-100
“nuovi minimi” value of €1,005.21, the 2025 economic agreement's €80 first
tranche, and the 2025-02-01 component table. The arithmetic €1,005.21 +
€80.00 = €1,085.21 is internally consistent, but it is a derived base-pay
reconciliation only. It does not establish 2023 contingency, EDR, monthly
total or hourly rate as components of 2025.

The exact unresolved gaps are: (1) a component-based 2023 cooperative table;
(2) the 2023 PDF's component meaning and exact relation to minimum base pay;
(3) every 2024 wage observation or adjustment; (4) the 2024 to 2025 contractual
transition and any lapse interval; (5) classification text proving that level I
and parameter 100 were equivalent at each agreement; (6) hourly convention
continuity; and (7) EVR/ITA treatment. No interpolation or extrapolation should
be used to fill these gaps.

### First manually verified CCNL + FOI sample

The following two-date sample is a source-validation result, not a personal
salary or net-pay series. The 2024 level is derived transparently from the
2023 published minimum plus the separately reported 2024 contractual increase.

| Observation | Period/effective date | Value and unit | Provenance and interpretation |
|---|---|---|---|
| C3 (former level 5) tabular contractual minimum | Effective 2023-06-01 | **€1,993.04 gross per month** | FIM-CISL [June 2023 table page](https://www.fim-cisl.it/2023/06/07/ccnl-metalmeccanici-federmeccanica-assistal-aumenti-giugno-2023/) and [linked table PDF](https://www.fim-cisl.it/wp-content/uploads/2023/06/Flyer-A4-ridotto-aumenti-Giugno-2023-Fim-Cisl-1-1.pdf); the table gives the monthly contractual minimum. |
| C3 tabular-minimum adjustment | Effective 2024-06-01 | **+€137.52 gross per month** | Joint union signatories' [7 June 2024 release](https://www.fim-cisl.it/2024/06/07/federmeccanica-assistal-13752-di-aumento-per-i-lavoratori-dellindustria-metalmeccanica/), referring to the 5 February 2021 CCNL. It reports the C3 increase and says the 6.9% adjustment is based on IPCA-NEI, not FOI. |
| C3 (former level 5) tabular contractual minimum | Effective 2024-06-01 | **€2,130.56 gross per month** | Reconstructed as `€1,993.04 + €137.52`; both inputs are in the linked FIM-CISL materials above. The 2024 material reports the increase, not a separate full post-increase table, so retain this derivation in provenance. |
| ISTAT national FOI excluding tobacco (`FOI(nt)`, general index) | 2023-06 | **118.6 index points**, base 2015=100 | Official Rivaluta table 7 workbook, sheet “Indici-Generale senza tabacchi”, `Base 2015=100` section, row 2023 / column GIU; downloaded and manually checked 1 December 2026. |
| ISTAT national FOI excluding tobacco (`FOI(nt)`, general index) | 2024-06 | **119.5 index points**, base 2015=100 | Same workbook and section, row 2024 / column GIU. The index values are levels, not percentage rates. |

These are gross contractual minimums and an index series; none is an
individual worker's observed salary. The pair describes contractual-minimum
evolution only for the selected classification and dates. It does not account
for hours worked, allowances, bonuses, superminimums, deductions, tax or
contributions, and it does not establish a personal purchasing-power loss.
The exact CNEL record for the 2021 version and a broader wage history remain
open.

### Source-policy decisions and blockers

- Do not model a CNEL agreement as an individual's actual wage. A CCNL
  classification/minimum is a contractual benchmark; actual earnings can
  include seniority, allowances, overtime, bonuses, superminimum and individual
  arrangements.
- Use FOI excluding tobacco for the proposed purchasing-power comparison, but
  preserve its exact base and series metadata. The June 2023 and June 2024
  observations are both on the 2015 base and can be compared within that
  series. The 1.214 coefficient is for linking reference bases; it does not
  resolve the ECOICOP v2 break. For comparisons spanning 2026, wait for the
  official comparable historical reconstruction or another explicit ISTAT
  method. Do not substitute NIC/IPCA or an annual inflation rate for index
  levels.
- Use MEF declarations to describe/validate population-level outcomes only.
  Build scenario tax brackets from the official rules that apply to each tax
  year; include the legal source, validity and applicable provisions. The
  [Gazzetta Ufficiale](https://www.gazzettaufficiale.it/) is the official
  publication/archive; [Normattiva](https://www.normattiva.it/) provides
  consolidated legislation and its historical amendments.
- INPS must supply the contribution rule for a declared worker profile. Until
  its eligibility, contribution base, ceiling and worker share are known,
  net-pay calculations are unavailable rather than approximated by a generic
  percentage.
- The C3/FOI sample above is manually curated in
  [`public/data/ccnl-foi-sample.json`](../public/data/ccnl-foi-sample.json) and checked by
  a standalone validator. This is not a source ingestion pipeline: the
  dashboard does not load it, no upstream request is made by browser code, and
  no broader wage or FOI history is inferred.

## MVP Data Source Decisions

| Indicator | Regional coverage | Frequency | Selected dataflow | Readiness | Open issues |
|---|---|---|---|---|---|
| GDP per capita | Primary dashboard: Italy and 21 NUTS 2 units; separate ISTAT workbook: Italy and 21 source units | Annual | Eurostat `nama_10r_2gdp`; ISTAT workbook; ISTAT SDMX `93_1227_DF_DCCN_TNA1_6` | Eurostat refresh implemented, 2000–2024; workbook POC complete, 2022–2024; ISTAT SDMX transport failed | Keep Eurostat and ISTAT sources and `L_2020` separate; account for Eurostat precision, codes, and revisions |
| Net disposable household income per inhabitant | Italy and 21 NUTS 2 units; 27 EU countries and 92 NUTS 1 macroregions in the project extract | Annual | Eurostat `nama_10r_2hhinc` | Static refresh implemented; country/NUTS 1 project extract covers 2000–2024, with 2023 latest common-complete year | Household-income benchmark, not an individual wage; revisions and NUTS edition |
| Rent-price index | 27 EU countries; no verified NUTS 1 coverage | Annual | Eurostat `prc_hicp_aind`, CP041, current API unit `INX_A_AVG` | Static refresh implemented; 1996–2025, complete across 27 countries from 2001; checked 2015 base | Price index, not rent in euros; legacy `I15` code unavailable in current API |
| Compensation per employee | Italy and 21 NUTS 2 units; EU27 NUTS 1 (92 macroregions) | Annual | Eurostat `nama_10r_2lp10`, all NACE activities, `D1_SAL_PER` | Static refresh implemented; Italy and EU27 complete through 2023; latest-year holes excluded and earlier omissions retained | Includes employer social contributions; not gross/net salary; use latest common complete year |
| Employment rate, 15–64 | No verified regional 15–64 rate flow | Quarterly, seasonally adjusted nationally | National: `150_883` / `DCCV_TAXOCCUDE1` | Blocked for a 20-region dashboard; national ready | Official regional employment-rate source; comparability of regional derivation |
| Unemployment rate, 15–64 | Verified regional/province observations for 21 old territorial units in recorded responses | Quarterly | National: `151_884` / `DCCV_TAXDISOCCUDE1`; regional: `151_914_DF_DCCV_TAXDISOCCU1_7` / `DCCV_TAXDISOCCU1` | Keep national SA and regional non-SA data separate; direct comparability is not established | Methodological relationship/revisions; pre-2018 back-casting; territory presentation |

## 10. Candidate demography, housing and quality-of-life sources

The proposed static-file inventory, use cases, evidence labels, and ingestion
sequence are maintained in the [data catalog](data-catalog.md). It distinguishes
the repository's existing snapshots from new files that are only candidates;
the latter must not be described as implemented or fully covered.

Additional live Eurostat probes confirmed that the API is reachable and
returned Italy observations for selected queries to `demo_r_d2jan`,
`demo_r_d3dens`, `ilc_di03`, `ilc_di12`, `ilc_li02`, `ilc_lvho07a`,
`ilc_lvho05a`, `ilc_mdho06a`, `ilc_lvho08a`, `ilc_lvho02`, `ilc_mdes01`,
`prc_hpi_a`, `prc_hpi_q`, `prc_hpi_hsva`, `edat_lfse_04`,
`lfst_r_lfe2emprt`, `demo_r_mlifexp`, `hlth_hlye`, `isoc_r_iacc_h`, and
`env_air_emis`. Regional probes returned observations for `ITC1` in
`demo_r_d2jan`, `demo_r_d3dens`, `edat_lfse_04`,
`lfst_r_lfe2emprt`, `demo_r_mlifexp`, and `isoc_r_iacc_h`. These are
dataset/query existence checks, not full coverage audits or normalized
extracts.

Queries for `prc_hpi_reg_a` and `prc_hpi_reg_q` returned valid dataset
metadata but no values for the tested Italian NUTS 3 codes `ITC1` and `ITC11`.
Do not treat the presence of the regional HPI datasets as verified Italian
coverage. Broad City Statistics requests returned HTTP 413, and no narrowed
city extract has yet been validated.

The official OMI pages describe free downloads of semiannual quotations and
zone boundaries through the “Forniture dati OMI” service, and annual
municipal transaction-volume data. The download service is for users with
access to the Agenzia delle Entrate reserved area. Quotations are
minimum/maximum euro-per-square-metre ranges by OMI zone, property type and
condition; they are broad valuation indications, not transaction prices or
an individual property's estimate. OMI's official use terms specify CC BY
4.0 and attribution to “Agenzia delle Entrate – OMI”. No OMI download was
performed and no automated or credential-free retrieval path has been
verified.

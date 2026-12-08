# Data Catalog: Demography, Housing and Quality of Life

This catalog distinguishes generated static snapshots from researched
candidates for future Atlas projects. Snapshot coverage below is based on
numeric observations actually returned by the source; it does not imply
complete coverage for every territory, period, or dimension.

The source audit in [`data-sources.md`](data-sources.md) remains authoritative
for source selections and evidence. A dataset identifier or territorial code
alone does not prove that a requested selection has observations. Before
implementing a row, verify the exact dimensions, selections, values, units,
geographies, periods, and source update metadata using the live source.

## Status and file conventions

| Status | Meaning |
|---|---|
| **Implemented** | A normalized static snapshot exists in `public/data/`, and its extraction and measured coverage are documented. |
| **API probe** | The official endpoint returned a dataset and observations for the specifically tested query. Full extraction, selection, and coverage validation are still required. |
| **Candidate** | An official dataset or source family is identified, but a usable query and/or its real coverage has not been verified. |
| **Access-gated** | The source documents the data and download route, but automated retrieval or access conditions are not yet established. |

Proposed filenames use lowercase kebab-case, name the subject and geography,
and keep distinct source datasets or native frequencies separate. For
Eurostat, retain the source code, selected dimensions, unit, native period,
geographic classification, source update timestamp, retrieval timestamp,
status flags, and actual observation coverage in dataset metadata. For
Italian releases, retain the publication/version, territorial code edition,
source table and extraction date. Missing observations remain absent, never
zero-filled.

## Existing files

| Static file | Source and content | Current status and use |
|---|---|---|
| `public/data/household-disposable-income-per-capita-eurostat-europe.json` | Eurostat `nama_10r_2hhinc`; annual household net disposable income per inhabitant, national and NUTS 1, EUR per inhabitant. | **Implemented.** 2,644 observations across 27 countries and 92 NUTS 1 units, 2000–2024. Source coverage and selections are in [`data-sources.md`](data-sources.md). |
| `public/data/rent-hicp-eurostat-eu.json` | Eurostat `prc_hicp_aind`; annual HICP actual rentals (`CP041`), national, index. | **Implemented.** 787 observations across 27 EU countries, 1996–2025. It is a price-change index, not rent in euros. |
| `public/data/household-disposable-income-per-capita-eurostat.json` | Eurostat `nama_10r_2hhinc`; annual income per inhabitant, Italy NUTS 2. | **Implemented.** Separate from the national/NUTS 1 extract. |
| `public/data/compensation-per-employee-eurostat.json` | Eurostat `nama_10r_2lp10`; annual compensation per employee, Italy NUTS 2. | **Implemented.** Compensation includes employer social contributions; it is not take-home pay. |
| `public/data/household-disposable-income-per-capita-eurostat-eu-nuts1.json` | Eurostat `nama_10r_2hhinc`; annual income per inhabitant, EU27 NUTS 1. | **Implemented.** 92 NUTS 1 units under NUTS 2024. |
| `public/data/compensation-per-employee-eurostat-eu-nuts1.json` | Eurostat `nama_10r_2lp10`; annual compensation per employee, EU27 NUTS 1. | **Implemented.** 92 NUTS 1 units under NUTS 2024. |
| `public/data/gdp-per-capita-eurostat.json` | Eurostat `nama_10r_2gdp`; annual GDP per inhabitant at current market prices. | **Implemented.** Italy, national and NUTS 2. Keep separate from real/chain-linked GDP. |
| `public/data/gdp-per-capita.json` | ISTAT `Conti economici territoriali 2022–2024`, Tavola 1; current-price GDP per inhabitant. | **Implemented.** Publication workbook snapshot; keep separate from Eurostat. |

The exact coverage, selected API dimensions, source revisions, and intended
consumers for existing files are maintained in [`data-sources.md`](data-sources.md),
[`data-model.md`](data-model.md), and the relevant project schemas.

## Eurostat catalog snapshots

The repeatable extraction was run successfully on 8 December 2026. It produced
25 normalized files with **228,353 numeric observations** from 27 EU countries
and EU NUTS 2/3 territories. Exact selected codes, dimension labels, retrieval
timestamps, update timestamps, status flags, and per-period territory coverage
are recorded in each file. Coverage counts below are totals over the full
period; a listed territory is not necessarily observed in every year. Missing
source cells are omitted, not converted to zero. NUTS historic codes are kept
as returned, without a geography crosswalk.

| Static file | Dataset and exact selection | Observed coverage |
|---|---|---|
| `europe-population-nuts2.json` | `demo_r_d2jan`; `freq=A`, `unit=NR`, `sex=T`, `age=TOTAL` | 8,100 observations; 261 territories; 1990–2025. Total population only; age detail was not retrieved. |
| `europe-population-nuts3.json` | `demo_r_pjangrp3`; `freq=A`, `sex=T`, `unit=NR`, `age=TOTAL` | 14,580; 1,248 territories; 2014–2025. Total population only. |
| `europe-population-density-nuts3.json` | `demo_r_d3dens`; `freq=A`, `unit=PER_KM2` | 34,442; 1,225 territories; 1990–2024. Persons per km². |
| `europe-demographic-balance-counts-country.json` | `demo_gind`; `freq=A`, `indic_de=JAN,LBIRTH,DEATH,NATGROW,GROW,CNMIGRAT` | 10,487; 27 countries; 1960–2026. Counts/population, unit persons. |
| `europe-demographic-balance-rates-country.json` | `demo_gind`; `freq=A`, `indic_de=NATGROWRT,GROWRT,CNMIGRATRT` | 5,222; 27 countries; 1960–2025. Crude rates per 1,000 inhabitants; kept separate from counts. |
| `europe-migration-inflows-country.json` | `migr_imm8`; `freq=A`, `agedef=COMPLET`, `unit=NR`, `sex=T` | 41,117; 27 countries; 1990–2024. Age dimension includes total and age categories; do not sum them together. |
| `europe-migration-outflows-country.json` | `migr_emi2`; `freq=A`, `agedef=COMPLET`, `unit=NR`, `sex=T` | 41,268; 27 countries; 1990–2024. Age dimension includes total and age categories; do not sum them together. |
| `europe-income-distribution-country.json` | `ilc_di03`; `freq=A`, `age=TOTAL`, `sex=T`, `statinfo=MEAN_EI,MED_EI`, `unit=PPS` | 1,322; 27 countries; 1995–2025. Equivalised income, distinct from national-accounts income per inhabitant. |
| `europe-income-inequality-country.json` | `ilc_di12`; `freq=A`, `age=TOTAL`, `statinfo=GINI_HND` | 578; 27 countries; 2003–2025. Gini on source 0–100 scale. |
| `europe-at-risk-of-poverty-country.json` | `ilc_li02`; `freq=A`, `statinfo=MEAN_EI`, `unit=PC`, `rskpovth=B_60`, `sex=T`, `age=TOTAL` | 656; 27 countries; 1995–2025. Total-population rate at the 60% threshold. |
| `europe-housing-cost-overburden-country.json` | `ilc_lvho07a`; `freq=A`, `unit=PC`, `rskpovth=TOTAL`, `age=TOTAL`, `sex=T` | 566; 27 countries; 2003–2025. Direct EU-SILC housing-cost outcome, not rent price. |
| `europe-housing-cost-burden-median-country.json` | `ilc_lvho08a`; `freq=A`, `unit=PC`, `rskpovth=TOTAL`, `age=TOTAL`, `sex=T` | 566; 27 countries; 2003–2025. Source-defined median burden statistic. |
| `europe-housing-tenure-country.json` | `ilc_lvho02`; `freq=A`, `rskpovth=TOTAL`, `hhcomp=TOTAL`, `tenure=TOTAL,OWN,OWN_L,OWN_NL,RENT,RENT_MKT,RENT_FR`, `unit=PC` | 3,864; 27 countries; 2003–2025. Tenure categories overlap; do not sum total and components. |
| `europe-overcrowding-country.json` | `ilc_lvho05a`; `freq=A`, `unit=PC`, `rskpovth=TOTAL`, `age=TOTAL`, `sex=T` | 578; 27 countries; 2003–2025. |
| `europe-housing-deprivation-country.json` | `ilc_mdho06a`; `freq=A`, `unit=PC`, `rskpovth=TOTAL`, `sex=T`, `age=TOTAL` | 468; 27 countries; 2003–2023. Severe housing deprivation. |
| `europe-energy-poverty-country.json` | `ilc_mdes01`; `freq=A`, `hhcomp=TOTAL`, `rskpovth=TOTAL`, `unit=PC` | 579; 27 countries; 2003–2025. Inability to keep home adequately warm. |
| `europe-house-price-index-country-annual.json` | `prc_hpi_a`; `freq=A`, `purchase=TOTAL,DW_NEW,DW_EXST`, `unit=I25_A_AVG` | 1,490; 26 countries; 2005–2025. Index 2025=100; total overlaps new/existing dwellings. Not €/m². |
| `europe-house-price-index-country-quarterly.json` | `prc_hpi_q`; `freq=Q`, `purchase=TOTAL,DW_NEW,DW_EXST`, `unit=I25_Q` | 6,122; 26 countries; 2005-Q1–2026-Q2. Index 2025=100; total overlaps new/existing dwellings. Not €/m². |
| `europe-education-attainment-nuts2.json` | `edat_lfse_04`; `freq=A`, `sex=T`, `isced11=ED0-2,ED3-8,ED3_4,ED34_44,ED35_45,ED5-8`, `age=Y25-64`, `unit=PC` | 26,508; 256 territories; 2000–2025. ISCED categories overlap. |
| `europe-employment-rate-nuts2.json` | `lfst_r_lfe2emprt`; `freq=A`, `unit=PC`, `sex=T`, `age=Y15-64` | 6,289; 256 territories; 1999–2025. Annual NUTS 2 series. |
| `europe-unemployment-rate-nuts2.json` | `lfst_r_lfu3rt`; `freq=A`, `isced11=TOTAL`, `sex=T`, `age=Y15-74`, `unit=PC` | 6,199; 255 territories; 1999–2025. NUTS 2 unemployment ages 15–74, not 15–64. |
| `europe-life-expectancy-nuts2.json` | `demo_r_mlifexp`; `freq=A`, `unit=YR`, `sex=T`, `age=Y_LT1` | 7,165; 250 territories; 1990–2024. Life expectancy at birth. |
| `europe-healthy-life-years-country.json` | `hlth_hlye`; `freq=A`, `unit=YR`, `sex=T`, `hlth_hle=HLY_Y0` | 540; 27 countries; 2004–2024. Healthy life years at birth. |
| `europe-household-internet-access-nuts2.json` | `isoc_r_iacc_h`; `freq=A`, `unit=PC_HH` | 2,951; 203 territories; 2006–2025. Denominator is households. |
| `europe-air-pollutant-emissions-country.json` | `env_air_emis`; `freq=A`, `unit=T`, `airpol=PM2_5,PM10,NOX,SOX,NH3,NMVOC,CO`, `src_nfr=NFR_TOT_NAT` | 6,696; 27 countries; 1987–2024. National emissions by pollutant, not local ambient exposure. |

`npm run data:refresh:eurostat:catalog` reruns this extraction;
`npm run test:eurostat:catalog` tests JSON-stat normalization and selection
validation. The API response-size limit prevented broader age-detail requests
for some population tables, so the files deliberately retain total-only
selections. These files are data sources, not yet integrated into new dashboard
projects.

## Source inventory by subject

The table gives one normalized output per source concept and practical
geographic/frequency boundary. A “country” file must not be joined to a
regional file as if the source concepts or coverage were interchangeable.

### Demography and migration

| File | Official source / native content | Geography and period | Status; useful analyses |
|---|---|---|---|
| `europe-population-nuts2.json` | Eurostat `demo_r_d2jan`; population on 1 January, total age and sex. | NUTS 2; annual. | **Implemented.** Exact selection and measured coverage in the snapshot table above. Population ageing requires a future age-detail extraction. |
| `europe-population-nuts3.json` | Eurostat `demo_r_pjangrp3`; population on 1 January, total age and sex. | NUTS 3; annual. | **Implemented.** Exact selection and measured coverage above. |
| `europe-population-density-nuts3.json` | Eurostat `demo_r_d3dens`; population density. | NUTS 3; annual. | **Implemented.** Persons per km²; measured coverage above. |
| `europe-demographic-balance-counts-country.json` and `europe-demographic-balance-rates-country.json` | Eurostat `demo_gind`; demographic counts and crude rates. | Countries; annual. | **Implemented as separate unit-consistent files.** See exact selections and coverage above; do not combine counts with rates. |
| `europe-migration-inflows-country.json` | Eurostat `migr_imm8`; immigration by age. | Countries; annual. | **Implemented.** Exact selection and coverage above. Counts are flows, not rates. |
| `europe-migration-outflows-country.json` | Eurostat `migr_emi2`; emigration by age. | Countries; annual. | **Implemented.** Exact selection and coverage above. Net migration requires aligned definitions and periods. |

### Income, poverty and distribution

| File | Official source / native content | Geography and period | Status; useful analyses |
|---|---|---|---|
| `europe-income-distribution-country.json` | Eurostat `ilc_di03`; mean and median equivalised income. | Countries; annual. | **Implemented.** PPS; distinct from national-accounts household income per inhabitant. See coverage above. |
| `europe-income-inequality-country.json` | Eurostat `ilc_di12`; Gini coefficient of equivalised disposable income. | Countries; annual. | **Implemented.** Total population, source 0–100 scale; coverage above. |
| `europe-at-risk-of-poverty-country.json` | Eurostat `ilc_li02`; at-risk-of-poverty rate. | Countries; annual. | **Implemented.** Total population and 60% threshold; coverage above. |
| `europe-housing-cost-overburden-country.json` | Eurostat `ilc_lvho07a`; housing-cost overburden rate. | Countries; annual. | **Implemented.** Direct EU-SILC affordability outcome, not a rent-price series; coverage above. |
| `europe-housing-cost-burden-median-country.json` | Eurostat `ilc_lvho08a`; median housing-cost-burden statistic. | Countries; annual. | **Implemented.** Regional EU-SILC coverage is not inferred; coverage above is national. |

### Housing, rents and purchase prices

| File | Official source / native content | Geography and period | Status; useful analyses |
|---|---|---|---|
| `europe-housing-tenure-country.json` | Eurostat `ilc_lvho02`; population by tenure status. | Countries; annual. | **Implemented.** National values only; nested tenure categories must not be added together. |
| `europe-overcrowding-country.json` | Eurostat `ilc_lvho05a`; overcrowding rate. | Countries; annual. | **Implemented.** Total-population selection; national coverage above. |
| `europe-housing-deprivation-country.json` | Eurostat `ilc_mdho06a`; severe housing deprivation rate. | Countries; annual. | **Implemented.** Total-population selection; national coverage above. |
| `europe-energy-poverty-country.json` | Eurostat `ilc_mdes01`; inability to keep the home adequately warm. | Countries; annual. | **Implemented.** National coverage above; regional availability is not inferred. |
| `europe-rent-hicp-country.json` | Eurostat `prc_hicp_aind`; actual rentals for housing (`CP041`), annual-average HICP. | Countries; annual. | **Implemented under the current filename** `rent-hicp-eurostat-eu.json`. Price index only; never label it as euro rent or use it alone as affordability. |
| `europe-house-price-index-country-annual.json` | Eurostat `prc_hpi_a`; annual HPI, total/new/existing dwellings. | Countries; annual. | **Implemented.** 2025=100 index; source coverage above. Price change, not €/m². |
| `europe-house-price-index-country-quarterly.json` | Eurostat `prc_hpi_q`; quarterly HPI, total/new/existing dwellings. | Countries; quarterly. | **Implemented.** 2025=100 index; preserve native quarter and source breaks. Not €/m². |
| `europe-house-price-index-nuts3-annual.json` | Eurostat `prc_hpi_reg_a`; annual HPI by NUTS 3. | NUTS 3; annual. | **API probe, no Italian values in the tested query.** The dataset exists, but queries for Italian NUTS 3 codes `ITC1` and `ITC11` returned no observations. Do not claim Italian coverage until current observations are confirmed. |
| `europe-house-price-index-nuts3-quarterly.json` | Eurostat `prc_hpi_reg_q`; quarterly HPI by NUTS 3. | NUTS 3; quarterly. | **API probe, no Italian values in the tested query.** Same coverage restriction as the annual regional dataset. |
| `italy-omi-residential-quotations-zone-semester.json` | Agenzia delle Entrate OMI; min/max market and rental quotations in euros per m², by OMI zone, municipality, property type and condition. | OMI zones; half-yearly. | **Access-gated.** The official OMI pages state that downloadable quotations begin in 2004 and the “Forniture dati OMI” service requires reserved-area access. The values are broad reference ranges, not transaction prices or a point estimate. Confirm an authorized repeatable retrieval path and the data terms before building ingestion. |
| `italy-omi-zone-boundaries-semester.geojson` | OMI zone boundaries; offered as KML through the official OMI map/data service. | OMI zones within municipalities; boundary vintage by semester. | **Source verified, file not built.** The official service documents free perimeter downloads; the retrieval, conversion and complete historical coverage have not been tested. Zone boundaries were revised, including a 2024 revision; retain vintage and never treat zones as stable municipal subdivisions. |
| `italy-omi-transactions-municipality-annual.json` | Agenzia delle Entrate OMI; NTN residential/non-residential transaction volumes. | Municipal; annual. | **Access-gated.** Official documentation describes data from 2011, with exceptions in provinces using the tavolare system. Transaction counts are distinct from prices and quotations. |
| `europe-house-sales-country-annual.json` | Eurostat HPI house-sales families, including `prc_hpi_hsna` (number) and `prc_hpi_hsva` (value). | Countries; annual. | **Candidate.** A narrow Italy query for `prc_hpi_hsva` returned observations; the exact published measure, units, index/value selections, and full coverage still need validation. Complements HPI; not a €/m² measure. |

The EU-SILC extracts contain country-level values but do not establish
regional availability; no regional EU-SILC values should be inferred from
NUTS code lists. A rent-affordability project should prefer the source's
direct housing-cost burden indicators where suitable, or combine a monetary
housing-cost series with a definition-compatible household income series only
after measuring overlap. HICP rent indices cannot be converted into rent
amounts.

### Education, work, health and digital access

| File | Official source / native content | Geography and period | Status; useful analyses |
|---|---|---|---|
| `europe-education-attainment-nuts2.json` | Eurostat `edat_lfse_04`; population in private households by educational attainment and NUTS 2 region. | NUTS 2; annual. | **Implemented.** Ages 25–64 and total sex; categories overlap. See measured coverage above. |
| `europe-employment-rate-nuts2.json` | Eurostat `lfst_r_lfe2emprt`; employment rate, ages 15–64. | NUTS 2; annual. | **Implemented.** Exact selection and coverage above; separate from national seasonally adjusted labor-rate data. |
| `europe-unemployment-rate-nuts2.json` | Eurostat `lfst_r_lfu3rt`; unemployment rate, ages 15–74. | NUTS 2; annual. | **Implemented.** Exact selection and coverage above; do not call it a 15–64 rate. |
| `europe-life-expectancy-nuts2.json` | Eurostat `demo_r_mlifexp`; life expectancy at birth. | NUTS 2; annual. | **Implemented.** Total-sex selection; coverage above. A population statistic, not individual prognosis. |
| `europe-healthy-life-years-country.json` | Eurostat `hlth_hlye`; healthy life years at birth. | Countries; annual. | **Implemented.** National values only; coverage above. |
| `europe-household-internet-access-nuts2.json` | Eurostat `isoc_r_iacc_h`; households with internet access at home. | NUTS 2; annual. | **Implemented.** Household denominator; coverage above. |

### Environment, safety, cities and local deprivation

| File | Official source / native content | Geography and period | Status; useful analyses |
|---|---|---|---|
| `europe-air-pollutant-emissions-country.json` | Eurostat `env_air_emis`; selected national total emissions by pollutant. | Countries; annual. | **Implemented.** National emissions, not local ambient exposure or personal health risk; coverage above. |
| `europe-city-demography.json` | Eurostat City Statistics family; population and demographic indicators (for example `urb_cpop1`). | Cities and Functional Urban Areas (FUA); indicator-specific. | **Candidate.** The official City Statistics metadata identifies the family, but broad API requests returned HTTP 413; a narrowed, value-bearing extraction is still needed. |
| `europe-city-housing-living-conditions.json` | Eurostat City Statistics family (including `urb_clivcon` catalogue entries). | Cities/FUA; indicator-specific. | **Candidate.** Confirm live dataset codes, city coverage and definitions before extraction. Housing conditions, local poverty and living conditions. |
| `europe-city-environment.json` | Eurostat City Statistics family (including `urb_cenv`). | Cities/FUA; indicator-specific. | **Candidate.** No normalized observations retrieved. Do not treat emissions as ambient exposure or infer city values from national data. |
| `europe-city-mobility.json` | Eurostat City Statistics family (including `urb_ctran`). | Cities/FUA; indicator-specific. | **Candidate.** No normalized observations retrieved. Access, mobility and transport use cases. |
| `europe-city-education-culture.json` | Eurostat City Statistics family (including `urb_ceduc` and `urb_cecfi`). | Cities/FUA; indicator-specific. | **Candidate.** Verify each code and definition independently. Education, cultural facilities and local services. |
| `europe-city-perceived-quality-of-life.json` | Eurostat City Statistics/quality-of-life material (catalogued as `urb_percep`). | Cities; survey/reference-year specific. | **Candidate.** The test query did not validate a usable code/geo selection. Keep subjective survey results separate from objective indicator series. |
| `italy-idise-submunicipal-2023.json` | ISTAT IDISE; sub-municipal socio-economic deprivation indicators. | Selected neighbourhoods in eligible large municipalities; reference year 2023. | **Source verified, file not built.** ISTAT publishes regional ZIP packages for eligible cities. Composite values are comparable only between areas of the same city and year; not a national ranking or uniform regional panel. |
| `italy-permanent-census-commuting.json` | ISTAT Permanent Population and Housing Census; commuting matrices and population/housing tables. | Municipal and other table-specific geographies; census edition. | **Candidate.** Official releases exist, but the exact input files, table schemas, edition consistency and repeatable download have not been selected for this catalog. Mobility and settlement patterns. |

Eurostat City Statistics reports a broad set of city/FUA indicators, but the
source warns that definitions and source methods can vary. Do not collapse
indicators into one comparable city score without indicator-level metadata and
coverage validation. The EU quality-of-life framework is a useful use-case
taxonomy, not itself a ready-to-load normalized dataset.

## Use cases and minimum evidence

| Project idea | Minimum useful inputs | Main comparability gate |
|---|---|---|
| Housing affordability across countries | EU-SILC housing-cost overburden or burden, income/poverty context, tenure and household composition. | Use matching household/person scope, poverty threshold, period and income/cost definitions; do not interpret a rent HICP index as rent paid. |
| Rent and purchase-price trends | National HICP actual rents, national HPI; optionally OMI zone ranges for Italy. | HICP/HPI are indices, OMI is an interval in €/m²; they are not one monetary series. |
| Local Italian housing market | OMI quotations, OMI zone boundaries, OMI municipal transaction volumes, population and household context. | OMI zones and municipal boundaries/vintages differ; quotations are broad estimates, NTN counts are transactions, and service access is gated. |
| Demographic pressure and housing demand | Population by age/sex, density, migration and household/tenure indicators. | Align geography editions and periods; migration flow counts are not rates and net balances require compatible inflow/outflow series. |
| Regional opportunity and human capital | Employment/unemployment, education, income and population. | Preserve source frequency, age/sex definitions, seasonal adjustment and actual territorial coverage. |
| Healthy and sustainable places | Life expectancy/healthy life years, housing energy deprivation, environment indicators and city data. | National emissions are not ambient exposure; national health indicators are not regional observations; city sources can differ methodologically. |
| Digital, mobility and service access | Household internet access, education/culture and City Statistics transport/service indicators. | Validate denominators, city/FUA definitions and non-uniform availability; no silent interpolation across cities. |
| Neighbourhood inequality in Italy | IDISE sub-municipal releases plus city-specific socioeconomic context. | Restrict direct comparisons to same municipality, year and indicator definition; do not rank cities with raw IDISE values. |

## Recommended next ingestion work

1. **Reuse existing Eurostat snapshots** and build project-specific views only
   from their documented source concepts; do not duplicate identical source
   extracts under new names.
2. **Normalize the public IDISE 2023 archives** as a separate Italy
   sub-municipal dataset, preserving municipality, area type, source codes,
   indicator definitions and within-city comparability limits.
3. **Narrow City Statistics requests** to specific indicators and geographies
   that fit the API response limit, then validate actual coverage.
4. **Prototype OMI retrieval with the authorized service** and document its
   access prerequisites, file format, license, zones and revisions before
   writing a refresh script. Do not scrape the consultation UI as a substitute
   for an authorized bulk route.
5. **Expand demographic detail or regional housing-price data** only when
   narrower live queries return verified observations. Keep counts, rates,
   densities and indices as distinct measures.

For each new file, document its source identifier and exact selection,
measurement unit/denominator, native period, territorial classification,
release/vintage, retrieval procedure, missingness, actual coverage, known
breaks, and intended consumers. Keep transformation logic in `scripts/` and
serve only versioned normalized static JSON from `public/data/`; React must
not call upstream providers.

## Primary sources

- [Eurostat API data access](https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-detailed-guidelines/api-statistics) and [Statistics Database](https://ec.europa.eu/eurostat/web/main/data/database)
- [Eurostat City Statistics metadata](https://ec.europa.eu/eurostat/cache/metadata/en/urb_esms.htm)
- [Eurostat quality-of-life indicators](https://ec.europa.eu/eurostat/web/quality-of-life)
- [Eurostat HPI metadata](https://ec.europa.eu/eurostat/cache/metadata/en/prc_hpi_esms.htm)
- [Eurostat HICP metadata](https://ec.europa.eu/eurostat/cache/metadata/en/prc_hicp_esms.htm)
- [Eurostat income and living conditions database](https://ec.europa.eu/eurostat/web/income-and-living-conditions/database)
- [Agenzia delle Entrate OMI overview](https://www.agenziaentrate.gov.it/portale/web/guest/aree-tematiche/osservatorio-del-mercato-immobiliare-omi)
- [OMI residential quotations](https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/omi/banche-dati/quotazioni-immobiliari)
- [OMI data supplies and access conditions](https://www.agenziaentrate.gov.it/portale/web/guest/schede/fabbricatiterreni/omi/forniture-dati-omi)
- [ISTAT IDISE 2023 release](https://www.istat.it/comunicato-stampa/dati-disagio-socio-economico-livello-sub-comunale-idise/)
- [ISTAT Permanent Census](https://www.istat.it/statistiche-per-temi/censimenti/popolazione-e-abitazioni/)

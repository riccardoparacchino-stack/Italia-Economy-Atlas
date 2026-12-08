import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  buildEurostatUrl,
  comparableSnapshot,
  normalizeEurostatResponse,
} from "./eurostat-catalog-lib.mjs";

const euCountries = [
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "EL", "ES", "FI", "FR",
  "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO",
  "SE", "SI", "SK",
];
const regionalCountries = euCountries;
const countryScope = {
  kind: "eu-countries",
  codes: euCountries,
  territoryLevel: "country",
};
const nuts2Scope = {
  kind: "eu-nuts2",
  countries: regionalCountries,
  territoryLevel: "region",
};
const nuts3Scope = {
  kind: "eu-nuts3",
  countries: regionalCountries,
  territoryLevel: "region",
};
const annual = "annual";
const quarterly = "quarterly";

const datasets = [
  {
    code: "demo_r_d2jan",
    expectedLabel: "Population on 1 January by age, sex and NUTS 2 region",
    dimensions: ["freq", "unit", "sex", "age", "geo", "time"],
    filters: { freq: "A", unit: "NR", sex: "T", age: "TOTAL" },
    geography: nuts2Scope,
    frequency: annual,
    output: "public/data/europe-population-nuts2.json",
    indicator: {
      id: "population-nuts2-eurostat",
      name: "Population on 1 January by NUTS 2 region",
      description:
        "Total population on 1 January; this extract selects total age and total sex.",
      unit: "persons",
    },
    notes: [
      "Selected age=TOTAL and sex=T. A broader age-detail request exceeded the API response limit, so no age-group observations are claimed by this file.",
      "Regional codes are restricted to EU country prefixes and NUTS 2 code length; no historical geographic crosswalk is applied.",
    ],
  },
  {
    code: "demo_r_pjangrp3",
    expectedLabel: "Population on 1 January by age group, sex and NUTS 3 region",
    dimensions: ["freq", "sex", "unit", "age", "geo", "time"],
    filters: { freq: "A", sex: "T", unit: "NR", age: "TOTAL" },
    geography: nuts3Scope,
    frequency: annual,
    output: "public/data/europe-population-nuts3.json",
    indicator: {
      id: "population-nuts3-eurostat",
      name: "Population on 1 January by NUTS 3 region",
      description:
        "Total population on 1 January; this extract selects total age and total sex.",
      unit: "persons",
    },
    notes: [
      "Selected age=TOTAL and sex=T; age-group detail is not included in this extract.",
      "Regional codes are restricted to EU country prefixes and NUTS 3 code length; no historical geographic crosswalk is applied.",
    ],
  },
  {
    code: "demo_r_d3dens",
    expectedLabel: "Population density by NUTS 3 region",
    dimensions: ["freq", "unit", "geo", "time"],
    filters: { freq: "A", unit: "PER_KM2" },
    geography: nuts3Scope,
    frequency: annual,
    output: "public/data/europe-population-density-nuts3.json",
    indicator: {
      id: "population-density-nuts3-eurostat",
      name: "Population density by NUTS 3 region",
      description: "Population per square kilometre.",
      unit: "persons per square kilometre",
    },
    notes: [
      "Regional codes are restricted to EU country prefixes and NUTS 3 code length; no historical geographic crosswalk is applied.",
    ],
  },
  {
    code: "demo_gind",
    expectedLabel: "Population change - Demographic balance and crude rates at national level",
    dimensions: ["freq", "indic_de", "geo", "time"],
    filters: {
      freq: "A",
      indic_de: ["JAN", "LBIRTH", "DEATH", "NATGROW", "GROW", "CNMIGRAT"],
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-demographic-balance-counts-country.json",
    indicator: {
      id: "demographic-balance-counts-eurostat",
      name: "Demographic balance counts",
      description: "Annual national population and demographic event counts.",
      unit: "persons",
    },
    notes: [
      "The `indic_de` dimension distinguishes population, births, deaths, natural change, total change and net migration counts.",
      "National observations are selected for the 27 EU Member States only.",
    ],
  },
  {
    code: "demo_gind",
    expectedLabel: "Population change - Demographic balance and crude rates at national level",
    dimensions: ["freq", "indic_de", "geo", "time"],
    filters: {
      freq: "A",
      indic_de: ["NATGROWRT", "GROWRT", "CNMIGRATRT"],
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-demographic-balance-rates-country.json",
    indicator: {
      id: "demographic-balance-rates-eurostat",
      name: "Crude demographic rates",
      description:
        "Annual national crude rates; `indic_de` identifies the demographic rate.",
      unit: "per 1,000 inhabitants",
    },
    notes: [
      "The `indic_de` dimension distinguishes crude rates of natural change, total population change, and net migration.",
      "National observations are selected for the 27 EU Member States only.",
    ],
  },
  {
    code: "migr_imm8",
    expectedLabel: "Immigration by age and sex",
    dimensions: ["freq", "agedef", "age", "unit", "sex", "geo", "time"],
    filters: { freq: "A", agedef: "COMPLET", unit: "NR", sex: "T" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-migration-inflows-country.json",
    indicator: {
      id: "immigration-by-age-eurostat",
      name: "Immigration by age",
      description:
        "Annual immigration counts by age; total sex, age in completed years.",
      unit: "persons",
    },
    notes: [
      "The age dimension includes the source total and single-year age categories. Do not sum the total with its age components.",
      "Counts are flows, not rates; do not subtract from emigration unless definitions and coverage align.",
    ],
  },
  {
    code: "migr_emi2",
    expectedLabel: "Emigration by age and sex",
    dimensions: ["freq", "age", "agedef", "unit", "sex", "geo", "time"],
    filters: { freq: "A", agedef: "COMPLET", unit: "NR", sex: "T" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-migration-outflows-country.json",
    indicator: {
      id: "emigration-by-age-eurostat",
      name: "Emigration by age",
      description:
        "Annual emigration counts by age; total sex, age in completed years.",
      unit: "persons",
    },
    notes: [
      "The age dimension includes the source total and single-year age categories. Do not sum the total with its age components.",
      "Counts are flows, not rates; do not subtract from immigration unless definitions and coverage align.",
    ],
  },
  {
    code: "ilc_di03",
    expectedLabel: "Mean and median income by age and sex",
    dimensions: ["freq", "age", "sex", "statinfo", "unit", "geo", "time"],
    filters: {
      freq: "A",
      age: "TOTAL",
      sex: "T",
      statinfo: ["MEAN_EI", "MED_EI"],
      unit: "PPS",
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-income-distribution-country.json",
    indicator: {
      id: "equivalised-income-distribution-eurostat",
      name: "Mean and median equivalised income",
      description:
        "Mean and median equivalised income in purchasing power standards.",
      unit: "PPS",
    },
    notes: [
      "The `statinfo` dimension distinguishes mean and median. This is not the same measure as national-accounts household income per inhabitant.",
      "Age and sex are selected to total; income is expressed in PPS for cross-country purchasing-power comparisons.",
    ],
  },
  {
    code: "ilc_di12",
    expectedLabel: "Gini coefficient of equivalised disposable income by age",
    dimensions: ["freq", "age", "statinfo", "geo", "time"],
    filters: { freq: "A", age: "TOTAL", statinfo: "GINI_HND" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-income-inequality-country.json",
    indicator: {
      id: "gini-equivalised-income-eurostat",
      name: "Gini coefficient of equivalised disposable income",
      description:
        "Gini coefficient on Eurostat's 0–100 scale; total population.",
      unit: "index (0–100)",
    },
    notes: ["Age is selected to total; source values use a 0–100 scale."],
  },
  {
    code: "ilc_li02",
    expectedLabel: "At-risk-of-poverty rate by poverty threshold, age and sex - EU-SILC and ECHP surveys",
    dimensions: ["freq", "statinfo", "unit", "rskpovth", "sex", "age", "geo", "time"],
    filters: {
      freq: "A",
      statinfo: "MEAN_EI",
      unit: "PC",
      rskpovth: "B_60",
      sex: "T",
      age: "TOTAL",
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-at-risk-of-poverty-country.json",
    indicator: {
      id: "at-risk-of-poverty-rate-eurostat",
      name: "At-risk-of-poverty rate",
      description:
        "Share of the total population below the 60% equivalised-income threshold.",
      unit: "percent",
    },
    notes: [
      "Selected the total population and the 60% threshold (`B_60`). The source also contains counts and other thresholds, which are not included.",
    ],
  },
  {
    code: "ilc_lvho07a",
    expectedLabel: "Housing cost overburden rate by age, sex and poverty status",
    dimensions: ["freq", "unit", "rskpovth", "age", "sex", "geo", "time"],
    filters: { freq: "A", unit: "PC", rskpovth: "TOTAL", age: "TOTAL", sex: "T" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-housing-cost-overburden-country.json",
    indicator: {
      id: "housing-cost-overburden-rate-eurostat",
      name: "Housing cost overburden rate",
      description: "Housing cost overburden rate for the total population.",
      unit: "percent",
    },
    notes: [
      "This is a direct EU-SILC housing-cost outcome, not a rent-price index or rent amount.",
      "Only national country series are extracted; regional EU-SILC coverage is not assumed.",
    ],
  },
  {
    code: "ilc_lvho08a",
    expectedLabel: "Median of the housing cost burden distribution by age, sex and poverty status",
    dimensions: ["freq", "unit", "rskpovth", "age", "sex", "geo", "time"],
    filters: { freq: "A", unit: "PC", rskpovth: "TOTAL", age: "TOTAL", sex: "T" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-housing-cost-burden-median-country.json",
    indicator: {
      id: "median-housing-cost-burden-eurostat",
      name: "Median of the housing cost burden distribution",
      description: "Median housing cost burden for the total population.",
      unit: "percent",
    },
    notes: [
      "This is a source-defined distribution statistic, not a rent price or euro amount.",
      "Only national country series are extracted; regional EU-SILC coverage is not assumed.",
    ],
  },
  {
    code: "ilc_lvho02",
    expectedLabel: "Distribution of population by tenure status, type of household and income group",
    dimensions: ["freq", "rskpovth", "hhcomp", "tenure", "unit", "geo", "time"],
    filters: {
      freq: "A",
      rskpovth: "TOTAL",
      hhcomp: "TOTAL",
      tenure: ["TOTAL", "OWN", "OWN_L", "OWN_NL", "RENT", "RENT_MKT", "RENT_FR"],
      unit: "PC",
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-housing-tenure-country.json",
    indicator: {
      id: "housing-tenure-distribution-eurostat",
      name: "Population distribution by housing tenure",
      description:
        "Population by tenure status; `tenure` distinguishes total, owner and tenant categories.",
      unit: "percent",
    },
    notes: [
      "Tenure categories are source-defined and may be nested; do not add total and component shares.",
      "Only national country series are extracted; regional EU-SILC coverage is not assumed.",
    ],
  },
  {
    code: "ilc_lvho05a",
    expectedLabel: "Overcrowding rate by age, sex and poverty status - total population",
    dimensions: ["freq", "unit", "rskpovth", "age", "sex", "geo", "time"],
    filters: { freq: "A", unit: "PC", rskpovth: "TOTAL", age: "TOTAL", sex: "T" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-overcrowding-country.json",
    indicator: {
      id: "housing-overcrowding-rate-eurostat",
      name: "Overcrowding rate",
      description: "Overcrowding rate for the total population.",
      unit: "percent",
    },
    notes: ["Only national country series are extracted; regional EU-SILC coverage is not assumed."],
  },
  {
    code: "ilc_mdho06a",
    expectedLabel: "Severe housing deprivation rate by age, sex and poverty status",
    dimensions: ["freq", "unit", "rskpovth", "sex", "age", "geo", "time"],
    filters: { freq: "A", unit: "PC", rskpovth: "TOTAL", sex: "T", age: "TOTAL" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-housing-deprivation-country.json",
    indicator: {
      id: "severe-housing-deprivation-rate-eurostat",
      name: "Severe housing deprivation rate",
      description: "Severe housing deprivation rate for the total population.",
      unit: "percent",
    },
    notes: ["Only national country series are extracted; regional EU-SILC coverage is not assumed."],
  },
  {
    code: "ilc_mdes01",
    expectedLabel: "Inability to keep home adequately warm",
    dimensions: ["freq", "hhcomp", "rskpovth", "unit", "geo", "time"],
    filters: { freq: "A", hhcomp: "TOTAL", rskpovth: "TOTAL", unit: "PC" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-energy-poverty-country.json",
    indicator: {
      id: "inability-to-keep-home-warm-eurostat",
      name: "Inability to keep home adequately warm",
      description: "Share of the population unable to keep the home adequately warm.",
      unit: "percent",
    },
    notes: ["Only national country series are extracted; regional EU-SILC coverage is not assumed."],
  },
  {
    code: "prc_hpi_a",
    expectedLabel: "House price index - annual data",
    dimensions: ["freq", "purchase", "unit", "geo", "time"],
    filters: {
      freq: "A",
      purchase: ["TOTAL", "DW_NEW", "DW_EXST"],
      unit: "I25_A_AVG",
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-house-price-index-country-annual.json",
    indicator: {
      id: "house-price-index-annual-eurostat",
      name: "Annual house price index",
      description:
        "Annual average index of residential property prices, purchases total.",
      unit: "index (2025=100)",
    },
    notes: [
      "HPI measures changes in prices of transacted dwellings; it is not a euro-per-square-metre level.",
      "Selected annual-average index base 2025=100 and total purchases.",
      "The purchase dimension includes total, newly built and existing dwellings; the total overlaps its components.",
    ],
  },
  {
    code: "prc_hpi_q",
    expectedLabel: "House price index - quarterly data",
    dimensions: ["freq", "purchase", "unit", "geo", "time"],
    filters: {
      freq: "Q",
      purchase: ["TOTAL", "DW_NEW", "DW_EXST"],
      unit: "I25_Q",
    },
    geography: countryScope,
    frequency: quarterly,
    output: "public/data/europe-house-price-index-country-quarterly.json",
    indicator: {
      id: "house-price-index-quarterly-eurostat",
      name: "Quarterly house price index",
      description: "Quarterly index of residential property prices, purchases total.",
      unit: "index (2025=100)",
    },
    notes: [
      "HPI measures changes in prices of transacted dwellings; it is not a euro-per-square-metre level.",
      "Selected quarterly index base 2025=100 and total purchases.",
      "The purchase dimension includes total, newly built and existing dwellings; the total overlaps its components.",
    ],
  },
  {
    code: "edat_lfse_04",
    expectedLabel: "Population in private households by educational attainment level and NUTS 2 region",
    dimensions: ["freq", "sex", "isced11", "age", "unit", "geo", "time"],
    filters: {
      freq: "A",
      sex: "T",
      isced11: ["ED0-2", "ED3-8", "ED3_4", "ED34_44", "ED35_45", "ED5-8"],
      age: "Y25-64",
      unit: "PC",
    },
    geography: nuts2Scope,
    frequency: annual,
    output: "public/data/europe-education-attainment-nuts2.json",
    indicator: {
      id: "education-attainment-nuts2-eurostat",
      name: "Educational attainment by NUTS 2 region",
      description:
        "Population aged 25–64 by ISCED attainment category; `isced11` identifies each series.",
      unit: "percent",
    },
    notes: [
      "ISCED categories include broad and overlapping aggregates; do not add their percentages together.",
      "Regional codes are restricted to EU country prefixes and NUTS 2 code length.",
    ],
  },
  {
    code: "lfst_r_lfe2emprt",
    expectedLabel: "Employment rates by NUTS 2 region",
    dimensions: ["freq", "unit", "sex", "age", "geo", "time"],
    filters: { freq: "A", unit: "PC", sex: "T", age: "Y15-64" },
    geography: nuts2Scope,
    frequency: annual,
    output: "public/data/europe-employment-rate-nuts2.json",
    indicator: {
      id: "employment-rate-15-64-nuts2-eurostat",
      name: "Employment rate, ages 15–64, by NUTS 2 region",
      description: "Annual employment rate, total sex, ages 15–64.",
      unit: "percent",
    },
    notes: [
      "Annual regional series, distinct from national seasonally adjusted labor-rate series.",
      "Regional codes are restricted to EU country prefixes and NUTS 2 code length.",
    ],
  },
  {
    code: "lfst_r_lfu3rt",
    expectedLabel: "Unemployment rates by educational attainment level and NUTS 2 region",
    dimensions: ["freq", "isced11", "sex", "age", "unit", "geo", "time"],
    filters: { freq: "A", isced11: "TOTAL", sex: "T", age: "Y15-74", unit: "PC" },
    geography: nuts2Scope,
    frequency: annual,
    output: "public/data/europe-unemployment-rate-nuts2.json",
    indicator: {
      id: "unemployment-rate-15-74-nuts2-eurostat",
      name: "Unemployment rate, ages 15–74, by NUTS 2 region",
      description: "Annual unemployment rate, total sex, ages 15–74.",
      unit: "percent",
    },
    notes: [
      "This extract uses ages 15–74, not the 15–64 rate. It is an annual regional series and is not directly interchangeable with national seasonally adjusted rates.",
      "Regional codes are restricted to EU country prefixes and NUTS 2 code length.",
    ],
  },
  {
    code: "demo_r_mlifexp",
    expectedLabel: "Life expectancy by age, sex and NUTS 2 region",
    dimensions: ["freq", "unit", "sex", "age", "geo", "time"],
    filters: { freq: "A", unit: "YR", sex: "T", age: "Y_LT1" },
    geography: nuts2Scope,
    frequency: annual,
    output: "public/data/europe-life-expectancy-nuts2.json",
    indicator: {
      id: "life-expectancy-at-birth-nuts2-eurostat",
      name: "Life expectancy at birth by NUTS 2 region",
      description: "Life expectancy at birth, total sex.",
      unit: "years",
    },
    notes: [
      "Selected age Y_LT1 (under one year), the source category used for life expectancy at birth.",
      "Regional codes are restricted to EU country prefixes and NUTS 2 code length.",
    ],
  },
  {
    code: "hlth_hlye",
    expectedLabel: "Healthy life years by sex (from 2004 onwards)",
    dimensions: ["freq", "unit", "sex", "hlth_hle", "geo", "time"],
    filters: { freq: "A", unit: "YR", sex: "T", hlth_hle: "HLY_Y0" },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-healthy-life-years-country.json",
    indicator: {
      id: "healthy-life-years-at-birth-eurostat",
      name: "Healthy life years at birth",
      description: "Healthy life years in absolute value at birth, total sex.",
      unit: "years",
    },
    notes: ["Only national country series are extracted; regional coverage is not assumed."],
  },
  {
    code: "isoc_r_iacc_h",
    expectedLabel: "Households with access to the internet at home",
    dimensions: ["freq", "unit", "geo", "time"],
    filters: { freq: "A", unit: "PC_HH" },
    geography: nuts2Scope,
    frequency: annual,
    output: "public/data/europe-household-internet-access-nuts2.json",
    indicator: {
      id: "household-internet-access-nuts2-eurostat",
      name: "Households with access to the internet at home",
      description: "Share of households with internet access at home.",
      unit: "percent of households",
    },
    notes: [
      "The denominator is households, not persons.",
      "Regional codes are restricted to EU country prefixes and NUTS 2 code length.",
    ],
  },
  {
    code: "env_air_emis",
    expectedLabel: "Air pollutants by source sector",
    dimensions: ["freq", "unit", "airpol", "src_nfr", "geo", "time"],
    filters: {
      freq: "A",
      unit: "T",
      airpol: ["PM2_5", "PM10", "NOX", "SOX", "NH3", "NMVOC", "CO"],
      src_nfr: "NFR_TOT_NAT",
    },
    geography: countryScope,
    frequency: annual,
    output: "public/data/europe-air-pollutant-emissions-country.json",
    indicator: {
      id: "air-pollutant-emissions-eurostat",
      name: "Air pollutant emissions",
      description:
        "Annual national emissions by pollutant; `airpol` identifies the series.",
      unit: "tonnes",
    },
    notes: [
      "Selected national total for the entire territory based on fuel sold. Emissions are not ambient concentrations or local exposure.",
      "Pollutants are separate series; do not sum across `airpol`.",
    ],
  },
];

const retrievedAt = new Date().toISOString();
const extracted = [];
for (const config of datasets) {
  const sourceUrl = buildEurostatUrl(config.code, config.filters);
  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) {
    throw new Error(`${config.code} request failed: HTTP ${response.status}`);
  }
  const jsonStat = await response.json();
  const dataset = normalizeEurostatResponse(jsonStat, config, {
    retrievedAt,
    sourceUrl: sourceUrl.toString(),
  });
  extracted.push({ config, dataset });
  console.log(
    `${config.code}: ${dataset.observations.length} observations across ${dataset.territories.length} territories.`,
  );
}

for (const { config, dataset } of extracted) {
  await writeDatasetIfChanged(config.output, dataset);
}

async function writeDatasetIfChanged(outputPath, dataset) {
  const path = resolve(outputPath);
  let previous;
  try {
    previous = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
      throw error;
    }
  }

  if (previous && comparableSnapshot(previous) === comparableSnapshot(dataset)) {
    console.log(`No source/data changes; kept existing snapshot ${outputPath}`);
    return;
  }

  await mkdir(dirname(path), { recursive: true });
  const temporaryPath = `${path}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(dataset, null, 2)}\n`);
  await rename(temporaryPath, path);
}

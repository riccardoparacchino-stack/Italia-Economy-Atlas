/** @typedef {import('../src/data/model').NormalizedDataset} NormalizedDataset */
/** @typedef {import('../src/data/model').TerritoryLevel} TerritoryLevel */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const apiBase =
  'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
const baselineYear = 2015

const euCountries = [
  'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'EL', 'ES', 'FI', 'FR',
  'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO',
  'SE', 'SI', 'SK',
]

// Official EU27 NUTS 1 codes under the NUTS 2024 classification.
const euNuts1 = [
  'AT1', 'AT2', 'AT3', 'BE1', 'BE2', 'BE3', 'BG3', 'BG4', 'CY0', 'CZ0',
  'DE1', 'DE2', 'DE3', 'DE4', 'DE5', 'DE6', 'DE7', 'DE8', 'DE9', 'DEA',
  'DEB', 'DEC', 'DED', 'DEE', 'DEF', 'DEG', 'DK0', 'EE0', 'EL3', 'EL4',
  'EL5', 'EL6', 'ES1', 'ES2', 'ES3', 'ES4', 'ES5', 'ES6', 'ES7', 'FI1',
  'FI2', 'FR1', 'FRB', 'FRC', 'FRD', 'FRE', 'FRF', 'FRG', 'FRH', 'FRI',
  'FRJ', 'FRK', 'FRL', 'FRM', 'FRY', 'HR0', 'HU1', 'HU2', 'HU3', 'IE0',
  'ITC', 'ITF', 'ITG', 'ITH', 'ITI', 'LT0', 'LU0', 'LV0', 'MT0', 'NL1',
  'NL2', 'NL3', 'NL4', 'PL2', 'PL4', 'PL5', 'PL6', 'PL7', 'PL8', 'PL9',
  'PT1', 'PT2', 'PT3', 'RO1', 'RO2', 'RO3', 'RO4', 'SE1', 'SE2', 'SE3',
  'SI0', 'SK0',
]

if (euCountries.length !== 27 || euNuts1.length !== 92) {
  throw new Error('The configured EU27 geography does not match the official scope')
}

const incomeTerritories = [
  ...euCountries.map((id) => ({ id, level: /** @type {TerritoryLevel} */ ('country') })),
  ...euNuts1.map((id) => ({ id, level: /** @type {TerritoryLevel} */ ('macro-area') })),
]

const datasets = [
  {
    code: 'nama_10r_2hhinc',
    expectedLabel: 'Income of households by NUTS 2 region',
    dimensions: ['freq', 'unit', 'direct', 'na_item', 'geo', 'time'],
    filters: {
      freq: 'A',
      unit: 'EUR_HAB',
      direct: 'BAL',
      na_item: 'B6N',
    },
    selectionLabels: {
      freq: 'Annual',
      unit: 'Euro per inhabitant',
      direct: 'Balance',
      na_item: 'Disposable income, net',
    },
    territories: incomeTerritories,
    output: 'public/data/household-disposable-income-per-capita-eurostat-europe.json',
    indicator: {
      id: 'household-disposable-income-per-capita-eurostat-europe',
      name: 'Net disposable household income per inhabitant (Eurostat)',
      description:
        'Annual net disposable income of private households per inhabitant; a household-income benchmark, not an individual wage.',
      unit: 'euro per inhabitant',
    },
    notes: [
      'Geography: the 27 EU Member States and the 92 EU27 NUTS 1 macroregions under NUTS 2024; the country observations are Eurostat national data, not aggregates of macroregions.',
      'The original EUR_HAB values are retained. The chart derives a 2015=100 index from each territory’s 2015 value.',
      'Eurostat revisions are possible; the API does not provide an edition selector or historical snapshot facility.',
    ],
  },
  {
    code: 'prc_hicp_aind',
    expectedLabel:
      'HICP - annual data (average index and rate of change) (1996-2025)',
    dimensions: ['freq', 'unit', 'coicop', 'geo', 'time'],
    filters: {
      freq: 'A',
      unit: 'INX_A_AVG',
      coicop: 'CP041',
    },
    selectionLabels: {
      freq: 'Annual',
      unit: 'Annual average index',
      coicop: 'Actual rentals for housing',
    },
    territories: euCountries.map((id) => ({
      id,
      level: /** @type {TerritoryLevel} */ ('country'),
    })),
    output: 'public/data/rent-hicp-eurostat-eu.json',
    indicator: {
      id: 'rent-hicp-index-eurostat-eu',
      name: 'HICP actual rentals for housing (Eurostat)',
      description:
        'Annual HICP index for actual rentals for housing; this measures price change, not rent amounts in euros.',
      unit: 'index (2015=100)',
    },
    notes: [
      'Selection: annual average index for COICOP CP041, actual rentals for housing. It is an index, not rent in euros.',
      'The current Eurostat API dimension exposes INX_A_AVG rather than the legacy I15 code; the refresh verifies that each country’s 2015 annual index equals 100.',
      'Eurostat revisions are possible; the API does not provide an edition selector or historical snapshot facility.',
    ],
  },
]

const retrievedAt = new Date().toISOString()
const results = await Promise.all(datasets.map(retrieveDataset))
for (const { config, dataset, summary } of results) {
  await writeDatasetIfChanged(config.output, dataset)
  console.log(
    `${config.code}: ${dataset.observations.length} observations; ${summary}`,
  )
}

async function retrieveDataset(config) {
  const sourceUrl = new URL(config.code, apiBase)
  for (const [dimension, value] of Object.entries(config.filters)) {
    sourceUrl.searchParams.append(dimension, value)
  }
  for (const { id } of config.territories) {
    sourceUrl.searchParams.append('geo', id)
  }
  sourceUrl.searchParams.set('lang', 'en')

  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(45_000),
  })
  if (!response.ok) {
    throw new Error(`${config.code} request failed: HTTP ${response.status}`)
  }

  const jsonStat = await response.json()
  const parsed = parseJsonStat(jsonStat, config)
  const territories = config.territories.map(({ id, level }) => ({
    id,
    name: parsed.geoLabels[id],
    level,
  }))
  const dataset = {
    indicator: {
      ...config.indicator,
      source: 'Eurostat',
      nativeFrequency: 'annual',
    },
    territories,
    metadata: {
      source: `Eurostat Statistics API, dataset ${config.code}`,
      sourceUrl: sourceUrl.toString(),
      retrievedAt,
      sourceVersion: jsonStat.updated,
      edition: config.code === 'nama_10r_2hhinc' ? 'NUTS 2024' : 'HICP annual average index',
      methodologicalNotes: [
        `Eurostat dataset ${config.code}; source data updated ${jsonStat.updated}.`,
        `Exact API selections: ${Object.entries(config.filters)
          .map(([dimension, code]) => `${dimension}=${code}`)
          .join(', ')}.`,
        ...config.notes,
        ...parsed.coverageNotes,
        'Only numeric source observations are included. Missing observations remain absent and are never replaced with zero.',
      ],
    },
    observations: parsed.observations,
  }

  validateDataset(dataset, config)
  return {
    config,
    dataset,
    summary: parsed.coverageNotes.join(' '),
  }
}

function parseJsonStat(data, config) {
  if (
    data?.class !== 'dataset' ||
    data.label !== config.expectedLabel ||
    typeof data.updated !== 'string' ||
    Number.isNaN(Date.parse(data.updated)) ||
    !Array.isArray(data.id) ||
    !Array.isArray(data.size) ||
    data.id.length !== config.dimensions.length ||
    config.dimensions.some((id, index) => data.id[index] !== id) ||
    data.size.length !== config.dimensions.length
  ) {
    throw new Error(`${config.code} returned unexpected dataset metadata or dimensions`)
  }

  const indexes = Object.fromEntries(
    config.dimensions.map((id) => [
      id,
      categoryIndexes(data.dimension?.[id], id, config.code),
    ]),
  )
  const labels = Object.fromEntries(
    config.dimensions.map((id) => [
      id,
      categoryLabels(data.dimension?.[id], id, config.code),
    ]),
  )
  for (const [id, code] of Object.entries(config.filters)) {
    if (
      indexes[id].size !== 1 ||
      !indexes[id].has(code) ||
      labels[id][code] !== config.selectionLabels[id]
    ) {
      throw new Error(`${config.code} returned an unexpected ${id} selection`)
    }
  }

  const expectedGeoIds = config.territories.map(({ id }) => id)
  if (!hasExactly(indexes.geo, expectedGeoIds)) {
    throw new Error(`${config.code} returned unexpected territory codes`)
  }
  if (
    data.size.some(
      (size, dimensionIndex) =>
        size !== indexes[data.id[dimensionIndex]].size,
    )
  ) {
    throw new Error(`${config.code} returned inconsistent dimension sizes`)
  }

  const years = [...indexes.time.keys()]
    .map(Number)
    .filter(Number.isInteger)
    .sort((a, b) => a - b)
  if (
    years.length === 0 ||
    years.some((year, index) => index > 0 && year !== years[index - 1] + 1)
  ) {
    throw new Error(`${config.code} returned invalid annual periods`)
  }

  const geoLabels = labels.geo
  if (expectedGeoIds.some((id) => !geoLabels[id])) {
    throw new Error(`${config.code} omitted a territory label`)
  }

  const observations = []
  const valueByKey = new Map()
  for (const { id: territoryId } of config.territories) {
    for (const year of years) {
      const coordinates = config.dimensions.map((dimension) => {
        if (dimension === 'geo') return indexes.geo.get(territoryId)
        if (dimension === 'time') return indexes.time.get(String(year))
        return indexes[dimension].get(config.filters[dimension])
      })
      if (coordinates.some((position) => position === undefined)) {
        throw new Error(`${config.code} has an invalid JSON-stat index`)
      }

      const flatIndex = coordinates.reduce(
        (index, position, dimensionIndex) =>
          index * data.size[dimensionIndex] + position,
        0,
      )
      const value = getValue(data.value, flatIndex)
      const key = `${territoryId}:${year}`
      if (value === null || value === undefined) continue
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        throw new Error(`${config.code} returned an invalid value for ${key}`)
      }
      observations.push({
        indicatorId: config.indicator.id,
        territoryId,
        period: String(year),
        value,
      })
      valueByKey.set(key, value)
    }
  }

  if (
    config.territories.some(
      ({ id }) => !valueByKey.has(`${id}:${baselineYear}`),
    )
  ) {
    throw new Error(`${config.code} has no 2015 baseline for every territory`)
  }
  if (config.code === 'prc_hicp_aind') {
    for (const { id } of config.territories) {
      if (Math.abs(valueByKey.get(`${id}:${baselineYear}`) - 100) > 0.0001) {
        throw new Error(`HICP 2015 index for ${id} is not 100`)
      }
    }
  }
  if (
    config.territories.some(
      ({ id }) => !years.some((year) => valueByKey.has(`${id}:${year}`)),
    )
  ) {
    throw new Error(`${config.code} has a territory without observations`)
  }

  const coverageNotes = config.code === 'nama_10r_2hhinc'
    ? [
        coverageForGroup('Countries', euCountries, years, valueByKey),
        coverageForGroup('NUTS 1 macroregions', euNuts1, years, valueByKey),
        `The latest year complete across all 119 territories is ${latestCommonCompleteYear(expectedGeoIds, years, valueByKey)}.`,
      ]
    : [
        coverageForGroup('EU countries', euCountries, years, valueByKey),
        `The latest complete year is ${latestCommonCompleteYear(expectedGeoIds, years, valueByKey)}.`,
      ]

  return {
    observations,
    geoLabels,
    coverageNotes,
  }
}

function coverageForGroup(label, territoryIds, years, valueByKey) {
  const firstYear = Math.min(
    ...territoryIds.flatMap((id) =>
      years.filter((year) => valueByKey.has(`${id}:${year}`)),
    ),
  )
  const lastYear = Math.max(
    ...territoryIds.flatMap((id) =>
      years.filter((year) => valueByKey.has(`${id}:${year}`)),
    ),
  )
  const latestCount = territoryIds.filter((id) =>
    valueByKey.has(`${id}:${lastYear}`),
  ).length
  const latestComplete = latestCommonCompleteYear(territoryIds, years, valueByKey)
  return `${label}: ${territoryIds.length} territories, observations ${firstYear}–${lastYear}; ${latestCount}/${territoryIds.length} in ${lastYear}; latest common-complete year ${latestComplete}.`
}

function latestCommonCompleteYear(territoryIds, years, valueByKey) {
  const completeYears = years.filter((year) =>
    territoryIds.every((id) => valueByKey.has(`${id}:${year}`)),
  )
  if (completeYears.length === 0) {
    throw new Error(`No complete year for ${territoryIds.length} territories`)
  }
  return Math.max(...completeYears)
}

function categoryIndexes(dimension, id, datasetCode) {
  const rawIndex = dimension?.category?.index
  const entries = Array.isArray(rawIndex)
    ? rawIndex.map((code, index) => [code, index])
    : rawIndex && typeof rawIndex === 'object'
      ? Object.entries(rawIndex).map(([code, index]) => [code, Number(index)])
      : []
  const indexes = new Map(entries)
  if (
    indexes.size === 0 ||
    [...indexes.values()].some(
      (position) => !Number.isInteger(position) || position < 0 || position >= indexes.size,
    ) ||
    new Set(indexes.values()).size !== indexes.size
  ) {
    throw new Error(`${datasetCode} has invalid ${id} categories`)
  }
  return indexes
}

function categoryLabels(dimension, id, datasetCode) {
  const labels = dimension?.category?.label
  if (
    !labels ||
    typeof labels !== 'object' ||
    Object.values(labels).some((label) => typeof label !== 'string')
  ) {
    throw new Error(`${datasetCode} is missing ${id} labels`)
  }
  return labels
}

function getValue(values, index) {
  if (Array.isArray(values)) return values[index]
  return values?.[String(index)]
}

function hasExactly(actual, expected) {
  return actual.size === expected.length && expected.every((id) => actual.has(id))
}

function validateDataset(dataset, config) {
  const keys = new Set()
  const territoryIds = new Set(dataset.territories.map(({ id }) => id))
  if (
    dataset.indicator.id !== config.indicator.id ||
    dataset.indicator.source !== 'Eurostat' ||
    dataset.indicator.nativeFrequency !== 'annual' ||
    dataset.metadata.edition.length === 0 ||
    territoryIds.size !== config.territories.length ||
    dataset.observations.length === 0
  ) {
    throw new Error(`${config.code} output failed normalized validation`)
  }
  for (const observation of dataset.observations) {
    const key = `${observation.territoryId}:${observation.period}`
    if (
      !territoryIds.has(observation.territoryId) ||
      !/^\d{4}$/.test(observation.period) ||
      !Number.isFinite(observation.value) ||
      observation.value <= 0 ||
      keys.has(key)
    ) {
      throw new Error(`${config.code} has an invalid or duplicate observation ${key}`)
    }
    keys.add(key)
  }
}

async function writeDatasetIfChanged(outputPath, dataset) {
  const path = resolve(outputPath)
  let previous
  try {
    previous = JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
      throw error
    }
  }

  if (previous && comparableSnapshot(previous) === comparableSnapshot(dataset)) {
    console.log(`No source/data changes; kept existing snapshot ${outputPath}`)
    return
  }

  await mkdir(dirname(path), { recursive: true })
  const temporaryPath = `${path}.tmp`
  await writeFile(temporaryPath, `${JSON.stringify(dataset, null, 2)}\n`)
  await rename(temporaryPath, path)
}

function comparableSnapshot(value) {
  const metadata = { ...value.metadata }
  delete metadata.retrievedAt
  return JSON.stringify({ ...value, metadata })
}

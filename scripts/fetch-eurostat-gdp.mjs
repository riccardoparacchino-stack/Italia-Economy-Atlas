/** @typedef {import('../src/data/model').NormalizedDataset} NormalizedDataset */
/** @typedef {import('../src/data/model').TerritoryLevel} TerritoryLevel */
/** @typedef {import('../src/data/model').ReferencePeriod} ReferencePeriod */
/**
 * @typedef {{
 *   category: {
 *     index: string[] | Record<string, number>,
 *     label?: Record<string, string>
 *   }
 * }} JsonStatDimension
 */
/**
 * @typedef {{
 *   class: string,
 *   label: string,
 *   updated: string,
 *   id: string[],
 *   size: number[],
 *   dimension: Record<string, JsonStatDimension>,
 *   value: Array<number | null> | Record<string, number | null>
 * }} JsonStatDataset
 */

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const datasetCode = 'nama_10r_2gdp'
const firstYear = 2000
const lastYear = 2024
const sourceUrl = new URL(
  `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/${datasetCode}`,
)
const outputPath = resolve('public/data/gdp-per-capita-eurostat.json')

/** @type {Array<{id: string, level: TerritoryLevel}>} */
const sourceTerritories = [
  { id: 'ITC1', level: 'region' },
  { id: 'ITC2', level: 'region' },
  { id: 'ITC3', level: 'region' },
  { id: 'ITC4', level: 'region' },
  { id: 'ITH1', level: 'autonomous-province' },
  { id: 'ITH2', level: 'autonomous-province' },
  { id: 'ITH3', level: 'region' },
  { id: 'ITH4', level: 'region' },
  { id: 'ITH5', level: 'region' },
  { id: 'ITI1', level: 'region' },
  { id: 'ITI2', level: 'region' },
  { id: 'ITI3', level: 'region' },
  { id: 'ITI4', level: 'region' },
  { id: 'ITF1', level: 'region' },
  { id: 'ITF2', level: 'region' },
  { id: 'ITF3', level: 'region' },
  { id: 'ITF4', level: 'region' },
  { id: 'ITF5', level: 'region' },
  { id: 'ITF6', level: 'region' },
  { id: 'ITG1', level: 'region' },
  { id: 'ITG2', level: 'region' },
]
/** @type {Array<{id: string, level: TerritoryLevel}>} */
const expectedTerritories = [
  { id: 'IT', level: 'country' },
  ...sourceTerritories,
]
/** @type {ReferencePeriod[]} */
const expectedPeriods = Array.from(
  { length: lastYear - firstYear + 1 },
  (_, index) => /** @type {ReferencePeriod} */ (String(firstYear + index)),
)

sourceUrl.searchParams.append('freq', 'A')
sourceUrl.searchParams.append('unit', 'EUR_HAB')
sourceUrl.searchParams.append('lang', 'en')
for (const { id } of expectedTerritories) {
  sourceUrl.searchParams.append('geo', id)
}
sourceUrl.searchParams.append('sinceTimePeriod', String(firstYear))
sourceUrl.searchParams.append('untilTimePeriod', String(lastYear))

const response = await fetch(sourceUrl, {
  signal: AbortSignal.timeout(45_000),
})
if (!response.ok) {
  throw new Error(`Eurostat API request failed: HTTP ${response.status}`)
}

const jsonStat = /** @type {JsonStatDataset} */ (await response.json())
const observations = parseObservations(jsonStat)
const territories = expectedTerritories.map(({ id, level }) => ({
  id,
  name: getCategoryLabels(jsonStat.dimension.geo, 'geo')[id],
  level,
}))

/** @type {NormalizedDataset} */
const dataset = {
  indicator: {
    id: 'gdp-per-capita-eurostat',
    name: 'GDP per capita (Eurostat, current market prices)',
    description:
      'Gross domestic product per inhabitant at current market prices; annual regional estimates.',
    unit: 'euro per inhabitant',
    source: 'Eurostat',
    nativeFrequency: 'annual',
  },
  territories,
  metadata: {
    source: `Eurostat Statistics API, dataset ${datasetCode}`,
    sourceUrl: sourceUrl.toString(),
    retrievedAt: new Date().toISOString(),
    sourceVersion: datasetCode,
    methodologicalNotes: [
      'This Eurostat dataset is separate from the ISTAT workbook dataset; do not merge their observations.',
      'The API returns EUR_HAB values in increments of 100 euros per inhabitant in the retrieved dataset.',
      `The dataset-level update timestamp was ${jsonStat.updated}; this endpoint has no edition selector or historical snapshot facility.`,
      'Eurostat regional estimates use harmonized methodology and may be revised across the full time series. The API response has no distinct edition metadata.',
      'Eurostat NUTS territorial codes are retained as returned. ITH1 and ITH2 are separate autonomous provinces; no territorial aggregation or crosswalk is applied.',
    ],
  },
  observations,
}

validateNormalizedDataset(dataset)
await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(dataset, null, 2)}\n`)

console.log(
  `Wrote ${observations.length} Eurostat observations for ${sourceTerritories.length} NUTS 2 units and Italy (${firstYear}–${lastYear}) to ${outputPath}`,
)

/**
 * @param {JsonStatDataset} data
 * @returns {NormalizedDataset['observations']}
 */
function parseObservations(data) {
  if (
    data.class !== 'dataset' ||
    !data.label?.includes('Gross domestic product (GDP)') ||
    !data.label?.includes('current market prices') ||
    typeof data.updated !== 'string' ||
    Number.isNaN(Date.parse(data.updated))
  ) {
    throw new Error(
      'Eurostat response metadata does not match the expected GDP dataset',
    )
  }

  const dimensionIds = ['freq', 'unit', 'geo', 'time']
  if (
    !Array.isArray(data.id) ||
    data.id.length !== dimensionIds.length ||
    dimensionIds.some((id, index) => data.id[index] !== id) ||
    !Array.isArray(data.size) ||
    data.size.length !== dimensionIds.length
  ) {
    throw new Error('Unexpected Eurostat JSON-stat dimensions')
  }

  /** @type {Record<string, JsonStatDimension>} */
  const dimensions = Object.fromEntries(
    dimensionIds.map((id) => [id, data.dimension?.[id]]),
  )
  /** @type {Record<string, Map<string, number>>} */
  const categoryIndexes = Object.fromEntries(
    dimensionIds.map((id) => [id, getCategoryIndexes(dimensions[id], id)]),
  )
  const unitLabel = getCategoryLabels(dimensions.unit, 'unit').EUR_HAB
  if (
    categoryIndexes.freq.size !== 1 ||
    !categoryIndexes.freq.has('A') ||
    categoryIndexes.unit.size !== 1 ||
    !categoryIndexes.unit.has('EUR_HAB') ||
    unitLabel !== 'Euro per inhabitant' ||
    !hasExactly(categoryIndexes.geo, expectedTerritories.map(({ id }) => id)) ||
    !hasExactly(categoryIndexes.time, expectedPeriods)
  ) {
    throw new Error(
      'Eurostat response dimensions or coverage differ from the expected query',
    )
  }

  const expectedSizes = dimensionIds.map((id) => categoryIndexes[id].size)
  if (expectedSizes.some((size, index) => data.size[index] !== size)) {
    throw new Error('Eurostat JSON-stat dimension sizes do not match its categories')
  }

  const geoDimensionIndex = data.id.indexOf('geo')
  const timeDimensionIndex = data.id.indexOf('time')
  const observations = []

  for (const { id: territoryId } of expectedTerritories) {
    const geoIndex = categoryIndexes.geo.get(territoryId)
    if (geoIndex === undefined) {
      throw new Error(`Eurostat response is missing territory ${territoryId}`)
    }
    for (const period of expectedPeriods) {
      const timeIndex = categoryIndexes.time.get(period)
      if (timeIndex === undefined) {
        throw new Error(`Eurostat response is missing period ${period}`)
      }
      const coordinates = data.size.map(() => 0)
      coordinates[geoDimensionIndex] = geoIndex
      coordinates[timeDimensionIndex] = timeIndex
      const flatIndex = coordinates.reduce(
        (index, coordinate, dimensionIndex) =>
          index * data.size[dimensionIndex] + coordinate,
        0,
      )
      const value = getValue(data.value, flatIndex)

      if (
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        value <= 0 ||
        value % 100 !== 0
      ) {
        throw new Error(
          `Missing or invalid Eurostat value for ${territoryId}, ${period}`,
        )
      }

      observations.push({
        indicatorId: 'gdp-per-capita-eurostat',
        territoryId,
        period,
        value,
      })
    }
  }

  const expectedObservationCount =
    expectedTerritories.length * expectedPeriods.length
  if (observations.length !== expectedObservationCount) {
    throw new Error(
      `Expected ${expectedObservationCount} Eurostat observations, received ${observations.length}`,
    )
  }

  return observations
}

/**
 * @param {JsonStatDimension | undefined} dimension
 * @param {string} dimensionId
 * @returns {Map<string, number>}
 */
function getCategoryIndexes(dimension, dimensionId) {
  const index = dimension?.category?.index
  /** @type {Map<string, number> | undefined} */
  let indexes
  if (Array.isArray(index)) {
    indexes = new Map(index.map((code, position) => [code, position]))
  } else if (index && !Array.isArray(index)) {
    indexes = new Map(Object.entries(index))
  }

  const positions = indexes ? [...indexes.values()] : []
  if (
    !indexes ||
    positions.length === 0 ||
    positions.some(
      (position) =>
        !Number.isInteger(position) ||
        position < 0 ||
        position >= indexes.size,
    ) ||
    new Set(positions).size !== indexes.size
  ) {
    throw new Error(`Eurostat response has invalid ${dimensionId} categories`)
  }
  return indexes
}

/**
 * @param {JsonStatDimension | undefined} dimension
 * @param {string} dimensionId
 * @returns {Record<string, string>}
 */
function getCategoryLabels(dimension, dimensionId) {
  const labels = dimension?.category?.label
  if (!isStringRecord(labels)) {
    throw new Error(`Eurostat response is missing ${dimensionId} labels`)
  }
  return labels
}

/**
 * @param {JsonStatDataset['value']} values
 * @param {number} index
 * @returns {number | null | undefined}
 */
function getValue(values, index) {
  if (Array.isArray(values)) {
    return values[index]
  }
  const value = isRecord(values) ? values[String(index)] : undefined
  return typeof value === 'number' || value === null ? value : undefined
}

/**
 * @param {Map<string, number>} actual
 * @param {string[]} expected
 */
function hasExactly(actual, expected) {
  return (
    actual.size === expected.length &&
    expected.every((value) => actual.has(value))
  )
}

/** @param {NormalizedDataset} value */
function validateNormalizedDataset(value) {
  const territoryIds = new Set(value.territories.map(({ id }) => id))
  const observationKeys = new Set()
  if (
    !value.indicator.id ||
    !value.indicator.name ||
    !value.indicator.description ||
    value.indicator.source !== 'Eurostat' ||
    value.indicator.nativeFrequency !== 'annual' ||
    value.indicator.unit !== 'euro per inhabitant' ||
    value.metadata.source !==
      `Eurostat Statistics API, dataset ${datasetCode}` ||
    value.metadata.sourceVersion !== datasetCode ||
    value.metadata.sourceUrl !== sourceUrl.toString() ||
    !value.metadata.retrievedAt ||
    Number.isNaN(Date.parse(value.metadata.retrievedAt)) ||
    !value.metadata.methodologicalNotes.length ||
    territoryIds.size !== expectedTerritories.length ||
    value.observations.length !==
      expectedTerritories.length * expectedPeriods.length
  ) {
    throw new Error(
      'Generated Eurostat dataset does not match the normalized model',
    )
  }

  for (const territory of value.territories) {
    if (
      !territory.name ||
      !['country', 'region', 'autonomous-province'].includes(territory.level)
    ) {
      throw new Error(`Invalid normalized territory: ${territory.id}`)
    }
  }

  for (const observation of value.observations) {
    const key = `${observation.territoryId}:${observation.period}`
    if (
      observation.indicatorId !== value.indicator.id ||
      !territoryIds.has(observation.territoryId) ||
      !expectedPeriods.includes(observation.period) ||
      !Number.isFinite(observation.value) ||
      observation.value <= 0 ||
      observation.value % 100 !== 0 ||
      observationKeys.has(key)
    ) {
      throw new Error(`Invalid or duplicate normalized observation: ${key}`)
    }
    observationKeys.add(key)
  }
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, string>}
 */
function isStringRecord(value) {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === 'string')
  )
}

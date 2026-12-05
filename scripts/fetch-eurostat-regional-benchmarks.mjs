/** @typedef {import('../src/data/model').NormalizedDataset} NormalizedDataset */
/** @typedef {import('../src/data/model').TerritoryLevel} TerritoryLevel */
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
/**
 * @typedef {{
 *   datasetCode: string,
 *   indicatorId: string,
 *   name: string,
 *   description: string,
 *   unit: string,
 *   unitCode: string,
 *   expectedLabel: string,
 *   dimensionIds: string[],
 *   filters: Record<string, string>,
 *   selections: Record<string, {code: string, label: string}>,
 *   territories: Array<{id: string, level: TerritoryLevel}>,
 *   edition: string,
 *   notes: string[],
 *   outputPath: string
 * }} DatasetConfig
 * @typedef {Omit<DatasetConfig, 'territories' | 'edition' | 'outputPath'>} DatasetDefinition
 * @typedef {{id: string, label: string, edition: string, territories: Array<{id: string, level: TerritoryLevel}>, notes: string[], outputPaths: Record<string, string>}} GeographyScope
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const firstYear = 2000
const apiBase =
  'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'

/** @type {Array<{id: string, level: TerritoryLevel}>} */
const italianNuts2Territories = [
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

// Current official NUTS 2024 NUTS 1 codes for the 27 EU Member States.
// The list is checked against Eurostat's geo dimension on each refresh.
const euNuts1Codes = [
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
if (euNuts1Codes.length !== 92 || new Set(euNuts1Codes).size !== 92) {
  throw new Error('The configured EU27 NUTS 1 list must contain 92 unique codes')
}
/** @type {Array<{id: string, level: TerritoryLevel}>} */
const euNuts1Territories = euNuts1Codes.map((id) => ({
  id,
  level: 'macro-area',
}))

/** @type {DatasetDefinition} */
const incomeDataset = {
  datasetCode: 'nama_10r_2hhinc',
  indicatorId: 'household-disposable-income-per-capita-eurostat',
  name: 'Net disposable household income per inhabitant (Eurostat)',
  description:
    'Net disposable income of private households per inhabitant; this is a household-income benchmark, not an individual wage.',
  unit: 'euro per inhabitant',
  unitCode: 'EUR_HAB',
  expectedLabel: 'Income of households by NUTS 2 region',
  dimensionIds: ['freq', 'unit', 'direct', 'na_item', 'geo', 'time'],
  filters: {
    freq: 'A',
    unit: 'EUR_HAB',
    direct: 'BAL',
    na_item: 'B6N',
  },
  selections: {
    freq: { code: 'A', label: 'Annual' },
    unit: { code: 'EUR_HAB', label: 'Euro per inhabitant' },
    direct: { code: 'BAL', label: 'Balance' },
    na_item: { code: 'B6N', label: 'Disposable income, net' },
  },
  notes: [
    'The measure is net disposable income of private households per inhabitant, not individual earnings or salary.',
    'Eurostat can revise the full historical series. The API has no edition selector or historical snapshot facility.',
  ],
}
/** @type {DatasetDefinition} */
const compensationDataset = {
  datasetCode: 'nama_10r_2lp10',
  indicatorId: 'compensation-per-employee-eurostat',
  name: 'Compensation per employee (Eurostat national accounts)',
  description:
    'Annual compensation of employees per employee for all NACE activities; includes employer social contributions and is not take-home pay or an individual gross salary.',
  unit: 'euro per employee',
  unitCode: 'EUR',
  expectedLabel:
    'Compensation per employee and hours worked per employed person by NUTS 2 region and by industry',
  dimensionIds: ['freq', 'nace_r2', 'na_item', 'unit', 'geo', 'time'],
  filters: {
    freq: 'A',
    nace_r2: 'TOTAL',
    na_item: 'D1_SAL_PER',
    unit: 'EUR',
  },
  selections: {
    freq: { code: 'A', label: 'Annual' },
    nace_r2: { code: 'TOTAL', label: 'Total - all NACE activities' },
    na_item: { code: 'D1_SAL_PER', label: 'Compensation per employee' },
    unit: { code: 'EUR', label: 'Euro' },
  },
  notes: [
    'ESA 2010 compensation of employees includes wages and salaries and employer social contributions; it is not an individual gross salary, net pay, or CCNL minimum.',
    'Eurostat can revise the full historical series. The API has no edition selector or historical snapshot facility.',
  ],
}

/** @type {GeographyScope} */
const italyScope = {
  id: 'italy-nuts2',
  label: 'Italy and its 21 NUTS 2 units',
  edition: 'NUTS 2024',
  territories: [
    { id: 'IT', level: 'country' },
    ...italianNuts2Territories,
  ],
  notes: [
    'Includes the Italian national observation and 21 Eurostat NUTS 2 units; Bolzano (ITH1) and Trento (ITH2) remain separate.',
  ],
  outputPaths: {
    nama_10r_2hhinc:
      'public/data/household-disposable-income-per-capita-eurostat.json',
    nama_10r_2lp10: 'public/data/compensation-per-employee-eurostat.json',
  },
}
/** @type {GeographyScope} */
const euNuts1Scope = {
  id: 'eu27-nuts1',
  label: 'the 92 NUTS 1 macroregions of the EU27',
  edition: 'NUTS 2024',
  territories: euNuts1Territories,
  notes: [
    'Uses the 92 official NUTS 1 macroregions of the EU27 under the NUTS 2024 classification; this is a fixed EU scope, not all geographic Europe.',
    'Eurostat series include irregular early historical coverage. Available observations are retained, incomplete years are represented by omissions, and years newer than the latest common-complete year are excluded.',
    'The official code list is based on Eurostat GISCO NUTS_AT_2024.csv; update this list and review code correspondences when moving to a later NUTS edition.',
  ],
  outputPaths: {
    nama_10r_2hhinc:
      'public/data/household-disposable-income-per-capita-eurostat-eu-nuts1.json',
    nama_10r_2lp10:
      'public/data/compensation-per-employee-eurostat-eu-nuts1.json',
  },
}

const datasetPairs = [
  { indicator: incomeDataset, scope: italyScope },
  { indicator: compensationDataset, scope: italyScope },
  { indicator: incomeDataset, scope: euNuts1Scope },
  { indicator: compensationDataset, scope: euNuts1Scope },
]
/** @type {DatasetConfig[]} */
const datasets = datasetPairs.map(({ indicator, scope }) => ({
  ...indicator,
  indicatorId:
    scope.id === 'eu27-nuts1'
      ? `${indicator.indicatorId}-eu-nuts1`
      : indicator.indicatorId,
  name:
    scope.id === 'eu27-nuts1'
      ? `${indicator.name} — EU NUTS 1`
      : indicator.name,
  territories: scope.territories,
  edition: scope.edition,
  notes: [
    `Geographic scope: ${scope.label}.`,
    ...indicator.notes,
    ...scope.notes,
  ],
  outputPath: resolve(scope.outputPaths[indicator.datasetCode]),
}))

const results = await Promise.all(datasets.map(retrieveDataset))
for (const { config, dataset } of results) {
  await writeDatasetIfChanged(config.outputPath, dataset)
  console.log(
    `${config.datasetCode}: ${dataset.observations.length} observations, ${dataset.observations[0]?.period}–${dataset.observations.at(-1)?.period} (${dataset.metadata.sourceVersion}); ${config.outputPath}`,
  )
}

/**
 * @param {DatasetConfig} config
 * @returns {Promise<{config: DatasetConfig, dataset: NormalizedDataset}>}
 */
async function retrieveDataset(config) {
  const sourceUrl = new URL(`${apiBase}${config.datasetCode}`)
  for (const [dimension, value] of Object.entries(config.filters)) {
    sourceUrl.searchParams.append(dimension, value)
  }
  for (const { id } of config.territories) {
    sourceUrl.searchParams.append('geo', id)
  }
  sourceUrl.searchParams.append('sinceTimePeriod', String(firstYear))
  sourceUrl.searchParams.append('lang', 'en')

  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(45_000),
  })
  if (!response.ok) {
    throw new Error(
      `${config.datasetCode} request failed: HTTP ${response.status}`,
    )
  }

  const jsonStat = /** @type {JsonStatDataset} */ (await response.json())
  const parsed = parseObservations(jsonStat, config)
  const territories = config.territories.map(({ id, level }) => ({
    id,
    name: parsed.geoLabels[id],
    level,
  }))

  /** @type {NormalizedDataset} */
  const dataset = {
    indicator: {
      id: config.indicatorId,
      name: config.name,
      description: config.description,
      unit: config.unit,
      source: 'Eurostat',
      nativeFrequency: 'annual',
    },
    territories,
    metadata: {
      source: `Eurostat Statistics API, dataset ${config.datasetCode}`,
      sourceUrl: sourceUrl.toString(),
      retrievedAt: new Date().toISOString(),
      sourceVersion: jsonStat.updated,
      edition: config.edition,
      methodologicalNotes: [
        `Eurostat dataset ${config.datasetCode}; API dataset update timestamp: ${jsonStat.updated}.`,
        `Geographic classification: ${config.edition}.`,
        ...config.notes,
        `Latest common-complete year: ${parsed.latestYear}. ${parsed.coverageSummary}`,
        'Null source observations are omitted; they are not converted to zero. Years newer than the latest common-complete year are excluded.',
      ],
    },
    observations: parsed.observations,
  }

  validateNormalizedDataset(dataset, config, parsed.latestYear)
  return { config, dataset }
}

/**
 * @param {JsonStatDataset} data
 * @param {DatasetConfig} config
 * @returns {{observations: NormalizedDataset['observations'], geoLabels: Record<string, string>, latestYear: number, coverageSummary: string}}
 */
function parseObservations(data, config) {
  if (
    data.class !== 'dataset' ||
    data.label !== config.expectedLabel ||
    typeof data.updated !== 'string' ||
    Number.isNaN(Date.parse(data.updated))
  ) {
    throw new Error(
      `${config.datasetCode} response metadata does not match the expected dataset`,
    )
  }

  if (
    !Array.isArray(data.id) ||
    data.id.length !== config.dimensionIds.length ||
    config.dimensionIds.some((id, index) => data.id[index] !== id) ||
    !Array.isArray(data.size) ||
    data.size.length !== config.dimensionIds.length
  ) {
    throw new Error(`${config.datasetCode} returned unexpected dimensions`)
  }

  /** @type {Record<string, Map<string, number>>} */
  const indexes = Object.fromEntries(
    config.dimensionIds.map((id) => [
      id,
      getCategoryIndexes(data.dimension?.[id], id, config.datasetCode),
    ]),
  )

  for (const [dimensionId, selection] of Object.entries(config.selections)) {
    const labels = getCategoryLabels(
      data.dimension?.[dimensionId],
      dimensionId,
      config.datasetCode,
    )
    if (
      indexes[dimensionId].size !== 1 ||
      !indexes[dimensionId].has(selection.code) ||
      labels[selection.code] !== selection.label
    ) {
      throw new Error(
        `${config.datasetCode} returned an unexpected ${dimensionId} selection`,
      )
    }
  }

  const expectedGeoIds = config.territories.map(({ id }) => id)
  if (
    !hasExactly(indexes.geo, expectedGeoIds) ||
    data.size.some((size, index) => size !== indexes[data.id[index]].size)
  ) {
    throw new Error(
      `${config.datasetCode} territory coverage or dimension sizes changed`,
    )
  }

  const timeLabels = getCategoryLabels(data.dimension.time, 'time', config.datasetCode)
  const timeYears = [...indexes.time.keys()]
    .map(Number)
    .filter((year) => Number.isInteger(year) && year >= firstYear)
    .sort((a, b) => a - b)
  if (
    timeYears.length === 0 ||
    timeYears.some((year) => timeLabels[String(year)] !== String(year))
  ) {
    throw new Error(`${config.datasetCode} has no valid annual periods`)
  }

  const geoLabels = getCategoryLabels(data.dimension.geo, 'geo', config.datasetCode)
  for (const id of expectedGeoIds) {
    if (!geoLabels[id]) {
      throw new Error(`${config.datasetCode} is missing the label for ${id}`)
    }
  }

  const timeDimensionIndex = data.id.indexOf('time')
  const geoDimensionIndex = data.id.indexOf('geo')
  /** @type {Map<string, number | null | undefined>} */
  const values = new Map()
  for (const { id: territoryId } of config.territories) {
    for (const year of timeYears) {
      const coordinates = config.dimensionIds.map((dimensionId) => {
        if (dimensionId === 'geo') return indexes.geo.get(territoryId) ?? -1
        if (dimensionId === 'time') return indexes.time.get(String(year)) ?? -1
        return indexes[dimensionId].get(config.selections[dimensionId].code) ?? -1
      })
      if (coordinates.some((coordinate) => coordinate < 0)) {
        throw new Error(`${config.datasetCode} has an invalid JSON-stat index`)
      }
      const flatIndex = coordinates.reduce(
        (index, coordinate, dimensionIndex) =>
          index * data.size[dimensionIndex] + coordinate,
        0,
      )
      values.set(
        `${territoryId}:${year}`,
        getValue(data.value, flatIndex),
      )
    }
  }

  const completeYears = timeYears.filter((year) =>
    config.territories.every(({ id: geo }) => {
      const value = values.get(`${geo}:${year}`)
      return typeof value === 'number' && Number.isFinite(value) && value > 0
    }),
  )
  const latestYear = Math.max(...completeYears)
  if (!Number.isFinite(latestYear)) {
    throw new Error(`${config.datasetCode} has no complete year of observations`)
  }

  const expectedYears = Array.from(
    { length: latestYear - firstYear + 1 },
    (_, index) => firstYear + index,
  )
  if (expectedYears.some((year) => !timeYears.includes(year))) {
    throw new Error(
      `${config.datasetCode} has a missing time-dimension year before ${latestYear}`,
    )
  }

  const observations = []
  const observationsByYear = new Map(expectedYears.map((year) => [year, 0]))
  const territoriesWithObservations = new Set()
  for (const { id: territoryId } of config.territories) {
    for (const year of expectedYears) {
      const value = values.get(`${territoryId}:${year}`)
      if (value === null || value === undefined) continue
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        throw new Error(`${config.datasetCode} has an invalid value for ${territoryId}, ${year}`)
      }
      observations.push({
        indicatorId: config.indicatorId,
        territoryId,
        period: /** @type {import('../src/data/model').ReferencePeriod} */ (
          String(year)
        ),
        value,
      })
      territoriesWithObservations.add(territoryId)
      observationsByYear.set(year, (observationsByYear.get(year) ?? 0) + 1)
    }
  }

  if (territoriesWithObservations.size !== config.territories.length) {
    throw new Error(`${config.datasetCode} has a territory with no observations`)
  }
  const partialYears = [...observationsByYear.entries()]
    .filter(([, count]) => count !== config.territories.length)
    .map(([year, count]) => `${year}: ${count}/${config.territories.length}`)
  const observationStart = Math.min(
    ...observations.map(({ period }) => Number(period)),
  )
  const coverageSummary = `${observations.length} observations across ${config.territories.length} territories, ${observationStart}–${latestYear}; partial earlier years: ${partialYears.join(', ') || 'none'}.`

  if (timeDimensionIndex < 0 || geoDimensionIndex < 0) {
    throw new Error(`${config.datasetCode} is missing geo or time dimensions`)
  }
  return { observations, geoLabels, latestYear, coverageSummary }
}

/**
 * @param {JsonStatDimension | undefined} dimension
 * @param {string} dimensionId
 * @param {string} datasetCode
 * @returns {Map<string, number>}
 */
function getCategoryIndexes(dimension, dimensionId, datasetCode) {
  const index = dimension?.category?.index
  /** @type {Map<string, number> | undefined} */
  let indexes
  if (Array.isArray(index)) {
    indexes = new Map(index.map((code, position) => [code, position]))
  } else if (index && typeof index === 'object') {
    indexes = new Map(Object.entries(index))
  }
  if (
    !indexes ||
    indexes.size === 0 ||
    [...indexes.values()].some(
      (position) =>
        !Number.isInteger(position) ||
        position < 0 ||
        position >= indexes.size,
    ) ||
    new Set(indexes.values()).size !== indexes.size
  ) {
    throw new Error(`${datasetCode} has invalid ${dimensionId} categories`)
  }
  return indexes
}

/**
 * @param {JsonStatDimension | undefined} dimension
 * @param {string} dimensionId
 * @param {string} datasetCode
 * @returns {Record<string, string>}
 */
function getCategoryLabels(dimension, dimensionId, datasetCode) {
  const labels = dimension?.category?.label
  if (!isStringRecord(labels)) {
    throw new Error(`${datasetCode} is missing ${dimensionId} labels`)
  }
  return labels
}

/**
 * @param {JsonStatDataset['value']} values
 * @param {number} index
 * @returns {number | null | undefined}
 */
function getValue(values, index) {
  if (Array.isArray(values)) return values[index]
  const value = values[String(index)]
  return typeof value === 'number' || value === null ? value : undefined
}

/** @param {Map<string, number>} actual @param {string[]} expected */
function hasExactly(actual, expected) {
  return (
    actual.size === expected.length &&
    expected.every((value) => actual.has(value))
  )
}

/**
 * @param {NormalizedDataset} dataset
 * @param {DatasetConfig} config
 * @param {number} latestYear
 */
function validateNormalizedDataset(dataset, config, latestYear) {
  const territoryIds = new Set(dataset.territories.map(({ id }) => id))
  const keys = new Set()
  if (
    dataset.indicator.id !== config.indicatorId ||
    dataset.indicator.source !== 'Eurostat' ||
    dataset.indicator.nativeFrequency !== 'annual' ||
    dataset.indicator.unit !== config.unit ||
    dataset.metadata.edition !== config.edition ||
    dataset.metadata.sourceVersion === undefined ||
    Number.isNaN(Date.parse(dataset.metadata.sourceVersion)) ||
    Number.isNaN(Date.parse(dataset.metadata.retrievedAt)) ||
    territoryIds.size !== config.territories.length ||
    !hasExactly(
      new Map([...territoryIds].map((id, index) => [id, index])),
      config.territories.map(({ id }) => id),
    ) ||
    dataset.observations.length === 0
  ) {
    throw new Error(`${config.datasetCode} output failed normalized validation`)
  }
  for (const territory of dataset.territories) {
    if (
      !territory.name ||
      ![
        'country',
        'macro-area',
        'region',
        'autonomous-province',
      ].includes(territory.level)
    ) {
      throw new Error(`${config.datasetCode} has an invalid territory`)
    }
  }
  for (const observation of dataset.observations) {
    const key = `${observation.territoryId}:${observation.period}`
    if (
      !territoryIds.has(observation.territoryId) ||
      Number(observation.period) < firstYear ||
      Number(observation.period) > latestYear ||
      !Number.isFinite(observation.value) ||
      observation.value <= 0 ||
      keys.has(key)
    ) {
      throw new Error(`${config.datasetCode} has an invalid observation ${key}`)
    }
    keys.add(key)
  }
}

/**
 * Leave generated files untouched if Eurostat and the normalized observations
 * have not changed. This keeps the scheduled refresh workflow quiet between
 * source releases while preserving the original snapshot retrieval timestamp.
 * @param {string} outputPath
 * @param {NormalizedDataset} dataset
 */
async function writeDatasetIfChanged(outputPath, dataset) {
  let previous
  try {
    previous = JSON.parse(await readFile(outputPath, 'utf8'))
  } catch (error) {
    if (!isNodeError(error) || error.code !== 'ENOENT') throw error
  }

  if (previous && comparableSnapshot(previous) === comparableSnapshot(dataset)) {
    console.log(`No source/data changes; kept existing snapshot ${outputPath}`)
    return
  }

  await mkdir(dirname(outputPath), { recursive: true })
  const temporaryPath = `${outputPath}.tmp`
  await writeFile(temporaryPath, `${JSON.stringify(dataset, null, 2)}\n`)
  await rename(temporaryPath, outputPath)
}

/** @param {unknown} value */
function comparableSnapshot(value) {
  if (!isRecord(value) || !isRecord(value.metadata)) {
    return JSON.stringify(value)
  }
  const { retrievedAt: _retrievedAt, ...metadata } = value.metadata
  return JSON.stringify({ ...value, metadata })
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** @param {unknown} value @returns {value is Record<string, string>} */
function isStringRecord(value) {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === 'string')
  )
}

/** @param {unknown} error @returns {error is NodeJS.ErrnoException} */
function isNodeError(error) {
  return error instanceof Error && 'code' in error
}

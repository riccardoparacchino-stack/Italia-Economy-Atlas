import { isNormalizedDataset } from '@/data/model'
import type {
  BenchmarkDatasets,
  GeographyMode,
  SeriesCoverage,
  TerritorySummary,
  TrendPoint,
} from './types'

export const baselineYear = 2015

const incomeDatasetId = 'household-disposable-income-per-capita-eurostat-europe'
const rentsDatasetId = 'rent-hicp-index-eurostat-eu'
const countryDisplayNames = new Intl.DisplayNames(['it'], { type: 'region' })

function dataUrl(filename: string) {
  return new URL(`data/${filename}`, document.baseURI).toString()
}

async function loadDataset(
  filename: string,
  expectedIndicatorId: string,
  signal: AbortSignal,
) {
  const response = await fetch(dataUrl(filename), { signal })
  if (!response.ok) {
    throw new Error(`Caricamento di ${filename} non riuscito (HTTP ${response.status}).`)
  }

  const payload: unknown = await response.json()
  if (!isNormalizedDataset(payload) || payload.indicator.id !== expectedIndicatorId) {
    throw new Error(`Il file ${filename} non corrisponde al dataset atteso.`)
  }
  return payload
}

export async function loadBenchmarkDatasets(
  signal: AbortSignal,
): Promise<BenchmarkDatasets> {
  const [income, rents] = await Promise.all([
    loadDataset(
      'household-disposable-income-per-capita-eurostat-europe.json',
      incomeDatasetId,
      signal,
    ),
    loadDataset('rent-hicp-eurostat-eu.json', rentsDatasetId, signal),
  ])
  return { income, rents }
}

function valuesByTerritoryAndYear(dataset: BenchmarkDatasets['income']) {
  const values = new Map<string, Map<number, number>>()
  for (const observation of dataset.observations) {
    const year = Number(observation.period)
    const territoryValues = values.get(observation.territoryId) ?? new Map()
    territoryValues.set(year, observation.value)
    values.set(observation.territoryId, territoryValues)
  }
  return values
}

function territoryIds(datasets: BenchmarkDatasets, mode: GeographyMode) {
  return datasets.income.territories
    .filter((territory) =>
      mode === 'countries'
        ? territory.level === 'country'
        : territory.level === 'macro-area',
    )
    .map(({ id }) => id)
}

function seriesForMode(datasets: BenchmarkDatasets, mode: GeographyMode) {
  const ids = territoryIds(datasets, mode)
  const income = valuesByTerritoryAndYear(datasets.income)
  const rents = mode === 'countries' ? valuesByTerritoryAndYear(datasets.rents) : null
  return { ids, income, rents }
}

function commonCompleteYears(
  datasets: BenchmarkDatasets,
  mode: GeographyMode,
) {
  const { ids, income, rents } = seriesForMode(datasets, mode)
  const years = new Set<number>()
  for (const observation of datasets.income.observations) {
    const year = Number(observation.period)
    if (ids.includes(observation.territoryId)) years.add(year)
  }
  return [...years]
    .filter((year) => {
      const incomeComplete = ids.every((id) => income.get(id)?.has(year))
      const rentsComplete =
        mode === 'macroregions' ||
        ids.every((id) => rents?.get(id)?.has(year))
      return incomeComplete && rentsComplete
    })
    .sort((a, b) => a - b)
}

export function getReferenceYear(
  datasets: BenchmarkDatasets,
  mode: GeographyMode,
) {
  return commonCompleteYears(datasets, mode).at(-1)
}

export function getAvailableYears(
  datasets: BenchmarkDatasets,
  mode: GeographyMode,
) {
  const ids = new Set(territoryIds(datasets, mode))
  const firstIncomeYear = Math.min(
    ...datasets.income.observations
      .filter((observation) => ids.has(observation.territoryId))
      .map((observation) => Number(observation.period)),
  )
  const years = new Set<number>()
  for (const dataset of [
    datasets.income,
    ...(mode === 'countries' ? [datasets.rents] : []),
  ]) {
    for (const observation of dataset.observations) {
      if (ids.has(observation.territoryId)) years.add(Number(observation.period))
    }
  }
  return [...years]
    .filter((year) => year >= firstIncomeYear)
    .sort((a, b) => a - b)
}

export function getDefaultYearRange(
  datasets: BenchmarkDatasets,
  mode: GeographyMode,
) {
  const ids = new Set(territoryIds(datasets, mode))
  const incomeYears = datasets.income.observations
    .filter((observation) => ids.has(observation.territoryId))
    .map((observation) => Number(observation.period))
  const to = getReferenceYear(datasets, mode)
  if (to === undefined || incomeYears.length === 0) {
    return { from: baselineYear, to: baselineYear }
  }
  return { from: Math.min(...incomeYears), to }
}

function indexValue(
  values: Map<string, Map<number, number>>,
  territoryId: string,
  year: number,
) {
  const baseline = values.get(territoryId)?.get(baselineYear)
  const value = values.get(territoryId)?.get(year)
  return baseline === undefined || value === undefined
    ? undefined
    : (value / baseline) * 100
}

function displayTerritoryName(
  territory: BenchmarkDatasets['income']['territories'][number],
  mode: GeographyMode,
) {
  if (mode === 'macroregions') return territory.name
  const displayName = countryDisplayNames.of(territory.id === 'EL' ? 'GR' : territory.id)
  return displayName && displayName !== territory.id ? displayName : territory.name
}

export function getTerritorySummaries(
  datasets: BenchmarkDatasets,
  mode: GeographyMode,
  referenceYear: number,
): TerritorySummary[] {
  const { ids, income, rents } = seriesForMode(datasets, mode)
  return datasets.income.territories
    .filter((territory) => ids.includes(territory.id))
    .map((territory) => ({
      id: territory.id,
      name: displayTerritoryName(territory, mode),
      householdIncome: indexValue(income, territory.id, referenceYear),
      rentIndex:
        mode === 'countries' && rents
          ? indexValue(rents, territory.id, referenceYear)
          : undefined,
      referenceYear,
    }))
    .filter(
      (territory) =>
        territory.householdIncome !== undefined &&
        (mode === 'macroregions' || territory.rentIndex !== undefined),
    )
}

export function sortTerritories(
  territories: TerritorySummary[],
  sortBy: 'householdIncome' | 'rentIndex' | 'name',
) {
  return [...territories].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name, 'it')
    const aValue = a[sortBy]
    const bValue = b[sortBy]
    if (aValue === undefined && bValue !== undefined) return 1
    if (bValue === undefined && aValue !== undefined) return -1
    if (aValue !== undefined && bValue !== undefined && aValue !== bValue) {
      return bValue - aValue
    }
    return a.name.localeCompare(b.name)
  })
}

export function getTrendPoints(
  datasets: BenchmarkDatasets,
  mode: GeographyMode,
  territoryId: string,
  fromYear: number,
  toYear: number,
): TrendPoint[] {
  const income = valuesByTerritoryAndYear(datasets.income)
  const rents =
    mode === 'countries' ? valuesByTerritoryAndYear(datasets.rents) : null
  const points: TrendPoint[] = []
  for (let year = fromYear; year <= toYear; year += 1) {
    points.push({
      year,
      householdIncome: indexValue(income, territoryId, year) ?? null,
      rentIndex:
        rents === null ? null : indexValue(rents, territoryId, year) ?? null,
    })
  }
  return points
}

export function getSeriesCoverage(
  dataset: BenchmarkDatasets['income'],
  mode: GeographyMode,
): SeriesCoverage {
  const ids = new Set(
    dataset.territories
      .filter((territory) =>
        mode === 'countries'
          ? territory.level === 'country'
          : territory.level === 'macro-area',
      )
      .map(({ id }) => id),
  )
  const byYear = new Map<number, Set<string>>()
  const observedYears: number[] = []
  for (const observation of dataset.observations) {
    if (!ids.has(observation.territoryId)) continue
    const year = Number(observation.period)
    observedYears.push(year)
    const territories = byYear.get(year) ?? new Set<string>()
    territories.add(observation.territoryId)
    byYear.set(year, territories)
  }
  if (observedYears.length === 0) {
    return {
      territoryCount: ids.size,
      firstYear: undefined,
      lastYear: undefined,
      lastYearCount: 0,
    }
  }
  const lastYear = Math.max(...observedYears)
  return {
    territoryCount: ids.size,
    firstYear: Math.min(...observedYears),
    lastYear,
    lastYearCount: byYear.get(lastYear)?.size ?? 0,
  }
}

export function getCoverageText(
  coverage: SeriesCoverage,
  territoryLabel: string,
) {
  if (
    coverage.firstYear === undefined ||
    coverage.lastYear === undefined ||
    coverage.territoryCount === 0
  ) {
    return `${territoryLabel}: copertura non disponibile.`
  }
  return `${territoryLabel}: ${coverage.territoryCount} territori, ${coverage.firstYear}–${coverage.lastYear}; ${coverage.lastYearCount}/${coverage.territoryCount} nell’ultimo anno.`
}

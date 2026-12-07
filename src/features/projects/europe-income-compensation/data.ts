import {
  isNormalizedDataset,
  type NormalizedDataset,
} from '@/data/model'
import type {
  BenchmarkIndicator,
  MacroregionSummary,
  TrendPoint,
} from './types'

const incomeDatasetId = 'household-disposable-income-per-capita-eurostat-eu-nuts1'
const compensationDatasetId = 'compensation-per-employee-eurostat-eu-nuts1'

export type BenchmarkDatasets = {
  income: NormalizedDataset
  compensation: NormalizedDataset
}

function dataUrl(filename: string) {
  return new URL(`data/${filename}`, document.baseURI).toString()
}

async function loadDataset(
  filename: string,
  expectedIndicatorId: string,
  signal: AbortSignal,
): Promise<NormalizedDataset> {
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
  const [income, compensation] = await Promise.all([
    loadDataset(
      'household-disposable-income-per-capita-eurostat-eu-nuts1.json',
      incomeDatasetId,
      signal,
    ),
    loadDataset(
      'compensation-per-employee-eurostat-eu-nuts1.json',
      compensationDatasetId,
      signal,
    ),
  ])

  return { income, compensation }
}

function observationsByTerritoryAndYear(dataset: NormalizedDataset) {
  const values = new Map<string, Map<number, number>>()
  for (const observation of dataset.observations) {
    const year = Number(observation.period)
    const territoryValues = values.get(observation.territoryId) ?? new Map()
    territoryValues.set(year, observation.value)
    values.set(observation.territoryId, territoryValues)
  }
  return values
}

export function getAvailableYears(datasets: BenchmarkDatasets) {
  const years = new Set<number>()
  for (const dataset of [datasets.income, datasets.compensation]) {
    for (const observation of dataset.observations) {
      years.add(Number(observation.period))
    }
  }
  return [...years].sort((a, b) => a - b)
}

export function getMacroregionSummaries(
  datasets: BenchmarkDatasets,
  referenceYear: number,
): MacroregionSummary[] {
  const incomeValues = observationsByTerritoryAndYear(datasets.income)
  const compensationValues = observationsByTerritoryAndYear(datasets.compensation)

  return datasets.income.territories
    .filter((territory) => territory.level === 'macro-area')
    .map((territory) => ({
      id: territory.id,
      name: territory.name,
      householdIncome: incomeValues.get(territory.id)?.get(referenceYear),
      employeeCompensation: compensationValues
        .get(territory.id)
        ?.get(referenceYear),
      referenceYear,
    }))
}

export function sortMacroregions(
  territories: MacroregionSummary[],
  indicator: BenchmarkIndicator,
) {
  const key =
    indicator === 'householdIncome'
      ? 'householdIncome'
      : 'employeeCompensation'

  return [...territories].sort((a, b) => {
    const aValue = a[key]
    const bValue = b[key]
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
  territoryId: string,
  fromYear: number,
  toYear: number,
): TrendPoint[] {
  const incomeValues = observationsByTerritoryAndYear(datasets.income).get(territoryId)
  const compensationValues = observationsByTerritoryAndYear(
    datasets.compensation,
  ).get(territoryId)
  const points: TrendPoint[] = []
  for (let year = fromYear; year <= toYear; year += 1) {
    points.push({
      year,
      householdIncome: incomeValues?.get(year) ?? null,
      employeeCompensation: compensationValues?.get(year) ?? null,
    })
  }
  return points
}

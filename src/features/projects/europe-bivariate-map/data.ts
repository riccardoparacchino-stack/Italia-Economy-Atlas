import { loadNormalizedDataset } from '@/data/loader'
import type { NormalizedDataset } from '@/data/model'
import type {
  BinIndex,
  BivariateAnalysis,
  BivariateDatasets,
  BivariateRow,
  ClassificationMethod,
} from './types'

export const mapName = 'eu27-nuts1-2024'

export function resolveMapUrl() {
  return new URL('maps/eu27-nuts1-2024.geojson', document.baseURI).toString()
}

export async function loadBivariateAssets(
  signal: AbortSignal,
): Promise<{ datasets: BivariateDatasets; mapGeoJson: string }> {
  const [income, compensation, mapResponse] = await Promise.all([
    loadNormalizedDataset(
      'household-disposable-income-per-capita-eurostat-eu-nuts1.json',
      'household-disposable-income-per-capita-eurostat-eu-nuts1',
      signal,
    ),
    loadNormalizedDataset(
      'compensation-per-employee-eurostat-eu-nuts1.json',
      'compensation-per-employee-eurostat-eu-nuts1',
      signal,
    ),
    fetch(resolveMapUrl(), { signal }),
  ])

  if (!mapResponse.ok) {
    throw new Error(
      `Caricamento mappa NUTS 1 non riuscito (HTTP ${mapResponse.status}).`,
    )
  }

  const mapGeoJson = await mapResponse.text()
  return { datasets: { income, compensation }, mapGeoJson }
}

export function getCommonAvailableYears(datasets: BivariateDatasets): number[] {
  const incomeYears = new Set(
    datasets.income.observations.map((observation) => Number(observation.period)),
  )
  const compYears = new Set(
    datasets.compensation.observations.map((observation) =>
      Number(observation.period),
    ),
  )

  return [...incomeYears]
    .filter((year) => compYears.has(year))
    .sort((a, b) => a - b)
}

function getObservationMap(dataset: NormalizedDataset, year: number) {
  const map = new Map<string, number>()
  const period = String(year)
  for (const observation of dataset.observations) {
    if (observation.period === period) {
      map.set(observation.territoryId, observation.value)
    }
  }
  return map
}

function computeCutoffs(
  values: number[],
  method: ClassificationMethod,
): [number, number] {
  const sorted = [...values].sort((a, b) => a - b)
  const min = sorted[0]
  const max = sorted[sorted.length - 1]

  if (method === 'equal-interval') {
    const span = (max - min) / 3
    return [min + span, min + span * 2]
  }

  const q1Index = Math.floor((sorted.length - 1) / 3)
  const q2Index = Math.floor(((sorted.length - 1) * 2) / 3)
  return [sorted[q1Index], sorted[q2Index]]
}

function classifyValue(value: number, cutoffs: [number, number]): BinIndex {
  if (value <= cutoffs[0]) return 0
  if (value <= cutoffs[1]) return 1
  return 2
}

export function getCellIndex(xBin: BinIndex, yBin: BinIndex) {
  return yBin * 3 + xBin
}

export function analyzeBivariateYear(
  datasets: BivariateDatasets,
  year: number,
  method: ClassificationMethod,
): BivariateAnalysis {
  const incomeValues = getObservationMap(datasets.income, year)
  const compensationValues = getObservationMap(datasets.compensation, year)
  const territories = datasets.income.territories

  const paired: Array<{ income: number; compensation: number }> = []
  for (const territory of territories) {
    const inc = incomeValues.get(territory.id)
    const comp = compensationValues.get(territory.id)
    if (inc !== undefined && comp !== undefined) {
      paired.push({ income: inc, compensation: comp })
    }
  }

  if (paired.length === 0) {
    return {
      rows: territories.map((territory) => ({
        territory,
        income: incomeValues.get(territory.id),
        compensation: compensationValues.get(territory.id),
        xBin: undefined,
        yBin: undefined,
        cellIndex: undefined,
      })),
      thresholds: null,
      completeCount: 0,
      totalCount: territories.length,
      cellCounts: Array(9).fill(0) as number[],
    }
  }

  const xAll = paired.map((item) => item.income)
  const yAll = paired.map((item) => item.compensation)
  const xCutoffs = computeCutoffs(xAll, method)
  const yCutoffs = computeCutoffs(yAll, method)
  const cellCounts = Array(9).fill(0) as number[]

  const rows: BivariateRow[] = territories.map((territory) => {
    const inc = incomeValues.get(territory.id)
    const comp = compensationValues.get(territory.id)
    if (inc === undefined || comp === undefined) {
      return {
        territory,
        income: inc,
        compensation: comp,
        xBin: undefined,
        yBin: undefined,
        cellIndex: undefined,
      }
    }
    const xBin = classifyValue(inc, xCutoffs)
    const yBin = classifyValue(comp, yCutoffs)
    const cellIndex = getCellIndex(xBin, yBin)
    cellCounts[cellIndex] += 1
    return {
      territory,
      income: inc,
      compensation: comp,
      xBin,
      yBin,
      cellIndex,
    }
  })

  return {
    rows,
    thresholds: {
      xCutoffs,
      yCutoffs,
      xMin: Math.min(...xAll),
      xMax: Math.max(...xAll),
      yMin: Math.min(...yAll),
      yMax: Math.max(...yAll),
    },
    completeCount: paired.length,
    totalCount: territories.length,
    cellCounts,
  }
}

export const binLabels = ['Basso', 'Medio', 'Alto'] as const

export function getBivariatePalette(isDark: boolean): readonly string[] {
  // Indici 0..8 dove cellIndex = yBin * 3 + xBin
  // xBin (colonne): Reddito disponibile -> Basso, Medio, Alto
  // yBin (righe): Retribuzione/dipendente -> Basso, Medio, Alto
  return [
    isDark ? '#64748b' : '#cbd5e1', // (0,0) Basso Reddito · Bassa Retribuzione
    '#67e8f9', // (1,0) Medio Reddito · Bassa Retribuzione
    '#06b6d4', // (2,0) Alto Reddito · Bassa Retribuzione
    '#f9a8d4', // (0,1) Basso Reddito · Media Retribuzione
    '#a78bfa', // (1,1) Medio Reddito · Media Retribuzione
    '#3b82f6', // (2,1) Alto Reddito · Media Retribuzione
    '#ec4899', // (0,2) Basso Reddito · Alta Retribuzione
    '#a855f7', // (1,2) Medio Reddito · Alta Retribuzione
    '#4f46e5', // (2,2) Alto Reddito · Alta Retribuzione
  ]
}

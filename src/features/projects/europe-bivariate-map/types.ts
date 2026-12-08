import type { NormalizedDataset, Territory } from '@/data/model'

export type BivariateDatasets = {
  income: NormalizedDataset
  compensation: NormalizedDataset
}

export type ClassificationMethod = 'quantiles' | 'equal-interval'

export type BinIndex = 0 | 1 | 2

export type BivariateRow = {
  territory: Territory
  income: number | undefined
  compensation: number | undefined
  xBin: BinIndex | undefined
  yBin: BinIndex | undefined
  cellIndex: number | undefined
}

export type BivariateThresholds = {
  xCutoffs: [number, number]
  yCutoffs: [number, number]
  xMin: number
  xMax: number
  yMin: number
  yMax: number
}

export type BivariateAnalysis = {
  rows: BivariateRow[]
  thresholds: BivariateThresholds | null
  completeCount: number
  totalCount: number
  cellCounts: number[]
}

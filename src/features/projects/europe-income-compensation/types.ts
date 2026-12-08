import type { NormalizedDataset } from '@/data/model'

export type GeographyMode = 'countries' | 'macroregions'
export type BenchmarkIndicator = 'householdIncome' | 'rentIndex' | 'name'

export type YearRange = {
  from: number
  to: number
}

export type TerritorySummary = {
  id: string
  name: string
  householdIncome: number | undefined
  rentIndex: number | undefined
  referenceYear: number
}

export type TrendPoint = {
  year: number
  householdIncome: number | null
  rentIndex: number | null
}

export type BenchmarkDatasets = {
  income: NormalizedDataset
  rents: NormalizedDataset
}

export type SeriesCoverage = {
  territoryCount: number
  firstYear: number | undefined
  lastYear: number | undefined
  lastYearCount: number
}

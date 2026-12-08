import type { NormalizedDataset } from '@/data/model'

export type RegionalOpportunityDatasets = {
  employment: NormalizedDataset
  unemployment: NormalizedDataset
  education: NormalizedDataset
  population: NormalizedDataset
  lifeExpectancy: NormalizedDataset
  internetAccess: NormalizedDataset
}

export type SortBy =
  | 'employmentRate'
  | 'unemploymentRate'
  | 'tertiaryEducation'
  | 'internetAccess'
  | 'lifeExpectancy'
  | 'population'
  | 'name'

export type ChartTab =
  | 'labor-digital'
  | 'education-levels'
  | 'population-health'

export type YearRange = {
  from: number
  to: number
}

export type CountryOption = {
  code: string
  name: string
}

export type RegionSummary = {
  id: string
  name: string
  countryCode: string
  countryName: string
  laborYear: number
  lifeExpectancyYear: number
  employmentRate: number | undefined
  unemploymentRate: number | undefined
  tertiaryEducation: number | undefined
  internetAccess: number | undefined
  lifeExpectancy: number | undefined
  population: number | undefined
}

export type LaborDigitalPoint = {
  year: number
  employmentRate: number | null
  unemploymentRate: number | null
  tertiaryEducation: number | null
  internetAccess: number | null
}

export type EducationLevelPoint = {
  year: number
  ed0_2: number | null
  ed3_4: number | null
  ed5_8: number | null
}

export type PopulationHealthPoint = {
  year: number
  lifeExpectancy: number | null
  population: number | null
}

export type SeriesCoverage = {
  label: string
  territories: number
  minYear: number
  maxYear: number
  observations: number
  latestYear: number
  latestCount: number
}

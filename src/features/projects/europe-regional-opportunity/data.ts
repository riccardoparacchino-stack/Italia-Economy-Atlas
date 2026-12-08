import { loadNormalizedDataset } from '@/data/loader'
import type { NormalizedDataset } from '@/data/model'
import type {
  CountryOption,
  EducationLevelPoint,
  LaborDigitalPoint,
  PopulationHealthPoint,
  RegionalOpportunityDatasets,
  RegionSummary,
  SeriesCoverage,
  SortBy,
  YearRange,
} from './types'

const countryDisplayNames = new Intl.DisplayNames(['it'], { type: 'region' })

function toIsoCountryCode(eurostatCountryCode: string) {
  return eurostatCountryCode === 'EL' ? 'GR' : eurostatCountryCode
}

export function getCountryName(eurostatCountryCode: string) {
  return (
    countryDisplayNames.of(toIsoCountryCode(eurostatCountryCode)) ??
    eurostatCountryCode
  )
}

export async function loadRegionalOpportunityDatasets(
  signal: AbortSignal,
): Promise<RegionalOpportunityDatasets> {
  const [
    employment,
    unemployment,
    education,
    population,
    lifeExpectancy,
    internetAccess,
  ] = await Promise.all([
    loadNormalizedDataset(
      'europe-employment-rate-nuts2.json',
      'employment-rate-15-64-nuts2-eurostat',
      signal,
    ),
    loadNormalizedDataset(
      'europe-unemployment-rate-nuts2.json',
      'unemployment-rate-15-74-nuts2-eurostat',
      signal,
    ),
    loadNormalizedDataset(
      'europe-education-attainment-nuts2.json',
      'education-attainment-nuts2-eurostat',
      signal,
    ),
    loadNormalizedDataset(
      'europe-population-nuts2.json',
      'population-nuts2-eurostat',
      signal,
    ),
    loadNormalizedDataset(
      'europe-life-expectancy-nuts2.json',
      'life-expectancy-at-birth-nuts2-eurostat',
      signal,
    ),
    loadNormalizedDataset(
      'europe-household-internet-access-nuts2.json',
      'household-internet-access-nuts2-eurostat',
      signal,
    ),
  ])

  return {
    employment,
    unemployment,
    education,
    population,
    lifeExpectancy,
    internetAccess,
  }
}

type TerritoryYearMap = Map<string, Map<number, number>>

export type RegionalIndex = {
  employment: TerritoryYearMap
  unemployment: TerritoryYearMap
  ed0_2: TerritoryYearMap
  ed3_4: TerritoryYearMap
  ed5_8: TerritoryYearMap
  population: TerritoryYearMap
  lifeExpectancy: TerritoryYearMap
  internetAccess: TerritoryYearMap
  laborYear: number
  lifeExpectancyYear: number
}

function mapSimpleObservations(dataset: NormalizedDataset): TerritoryYearMap {
  const map: TerritoryYearMap = new Map()
  for (const observation of dataset.observations) {
    const year = Number(observation.period)
    const territoryValues = map.get(observation.territoryId) ?? new Map<number, number>()
    territoryValues.set(year, observation.value)
    map.set(observation.territoryId, territoryValues)
  }
  return map
}

function mapEducationLevels(dataset: NormalizedDataset) {
  const ed0_2: TerritoryYearMap = new Map()
  const ed3_4: TerritoryYearMap = new Map()
  const ed5_8: TerritoryYearMap = new Map()

  const targets: Record<string, TerritoryYearMap> = {
    'ED0-2': ed0_2,
    'ED3_4': ed3_4,
    'ED5-8': ed5_8,
  }

  for (const observation of dataset.observations) {
    const code = observation.dimensions?.isced11
    if (!code) continue
    const target = targets[code]
    if (!target) continue
    const year = Number(observation.period)
    const territoryValues = target.get(observation.territoryId) ?? new Map<number, number>()
    territoryValues.set(year, observation.value)
    target.set(observation.territoryId, territoryValues)
  }

  return { ed0_2, ed3_4, ed5_8 }
}

function getLatestYear(dataset: NormalizedDataset) {
  let maxYear = 0
  for (const observation of dataset.observations) {
    const year = Number(observation.period)
    if (year > maxYear) maxYear = year
  }
  return maxYear
}

export function buildRegionalIndex(
  datasets: RegionalOpportunityDatasets,
): RegionalIndex {
  const educationLevels = mapEducationLevels(datasets.education)
  return {
    employment: mapSimpleObservations(datasets.employment),
    unemployment: mapSimpleObservations(datasets.unemployment),
    ed0_2: educationLevels.ed0_2,
    ed3_4: educationLevels.ed3_4,
    ed5_8: educationLevels.ed5_8,
    population: mapSimpleObservations(datasets.population),
    lifeExpectancy: mapSimpleObservations(datasets.lifeExpectancy),
    internetAccess: mapSimpleObservations(datasets.internetAccess),
    laborYear: getLatestYear(datasets.employment),
    lifeExpectancyYear: getLatestYear(datasets.lifeExpectancy),
  }
}

export function getAvailableYears(datasets: RegionalOpportunityDatasets) {
  const years = new Set<number>()
  for (const dataset of Object.values(datasets)) {
    for (const observation of dataset.observations) {
      years.add(Number(observation.period))
    }
  }
  return [...years].sort((a, b) => a - b)
}

export function getDefaultYearRange(
  datasets: RegionalOpportunityDatasets,
): YearRange {
  const years = getAvailableYears(datasets)
  const latestYear = years[years.length - 1] ?? 2025
  const minYear = years.includes(2000) ? 2000 : (years[0] ?? 2000)
  return { from: minYear, to: latestYear }
}

export function getCountryOptions(
  datasets: RegionalOpportunityDatasets,
): CountryOption[] {
  const codes = new Set<string>()
  for (const territory of datasets.employment.territories) {
    codes.add(territory.id.slice(0, 2))
  }
  return [...codes]
    .map((code) => ({ code, name: getCountryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'it'))
}

export function getRegionSummaries(
  datasets: RegionalOpportunityDatasets,
  index: RegionalIndex,
): RegionSummary[] {
  const { laborYear, lifeExpectancyYear } = index

  return datasets.employment.territories.map((territory) => {
    const countryCode = territory.id.slice(0, 2)
    return {
      id: territory.id,
      name: territory.name,
      countryCode,
      countryName: getCountryName(countryCode),
      laborYear,
      lifeExpectancyYear,
      employmentRate: index.employment.get(territory.id)?.get(laborYear),
      unemploymentRate: index.unemployment.get(territory.id)?.get(laborYear),
      tertiaryEducation: index.ed5_8.get(territory.id)?.get(laborYear),
      internetAccess: index.internetAccess.get(territory.id)?.get(laborYear),
      lifeExpectancy: index.lifeExpectancy
        .get(territory.id)
        ?.get(lifeExpectancyYear),
      population: index.population.get(territory.id)?.get(laborYear),
    }
  })
}

export function sortRegions(
  regions: RegionSummary[],
  sortBy: SortBy,
): RegionSummary[] {
  if (sortBy === 'name') {
    return [...regions].sort((a, b) => a.name.localeCompare(b.name, 'it'))
  }

  return [...regions].sort((a, b) => {
    const aValue = a[sortBy]
    const bValue = b[sortBy]
    if (aValue === undefined && bValue === undefined) {
      return a.name.localeCompare(b.name, 'it')
    }
    if (aValue === undefined) return 1
    if (bValue === undefined) return -1
    if (aValue !== bValue) return bValue - aValue
    return a.name.localeCompare(b.name, 'it')
  })
}

export function getLaborDigitalPoints(
  index: RegionalIndex,
  territoryId: string,
  fromYear: number,
  toYear: number,
): LaborDigitalPoint[] {
  const employment = index.employment.get(territoryId)
  const unemployment = index.unemployment.get(territoryId)
  const tertiary = index.ed5_8.get(territoryId)
  const internet = index.internetAccess.get(territoryId)

  const points: LaborDigitalPoint[] = []
  for (let year = fromYear; year <= toYear; year += 1) {
    points.push({
      year,
      employmentRate: employment?.get(year) ?? null,
      unemploymentRate: unemployment?.get(year) ?? null,
      tertiaryEducation: tertiary?.get(year) ?? null,
      internetAccess: internet?.get(year) ?? null,
    })
  }
  return points
}

export function getEducationLevelPoints(
  index: RegionalIndex,
  territoryId: string,
  fromYear: number,
  toYear: number,
): EducationLevelPoint[] {
  const ed0_2 = index.ed0_2.get(territoryId)
  const ed3_4 = index.ed3_4.get(territoryId)
  const ed5_8 = index.ed5_8.get(territoryId)

  const points: EducationLevelPoint[] = []
  for (let year = fromYear; year <= toYear; year += 1) {
    points.push({
      year,
      ed0_2: ed0_2?.get(year) ?? null,
      ed3_4: ed3_4?.get(year) ?? null,
      ed5_8: ed5_8?.get(year) ?? null,
    })
  }
  return points
}

export function getPopulationHealthPoints(
  index: RegionalIndex,
  territoryId: string,
  fromYear: number,
  toYear: number,
): PopulationHealthPoint[] {
  const lifeExpectancy = index.lifeExpectancy.get(territoryId)
  const population = index.population.get(territoryId)

  const points: PopulationHealthPoint[] = []
  for (let year = fromYear; year <= toYear; year += 1) {
    points.push({
      year,
      lifeExpectancy: lifeExpectancy?.get(year) ?? null,
      population: population?.get(year) ?? null,
    })
  }
  return points
}

export function getDatasetCoverage(
  dataset: NormalizedDataset,
  label: string,
): SeriesCoverage {
  const territories = new Set<string>()
  const years = new Set<number>()
  let latestYear = 0

  for (const observation of dataset.observations) {
    territories.add(observation.territoryId)
    const year = Number(observation.period)
    years.add(year)
    if (year > latestYear) latestYear = year
  }

  const latestTerritories = new Set<string>()
  for (const observation of dataset.observations) {
    if (Number(observation.period) === latestYear) {
      latestTerritories.add(observation.territoryId)
    }
  }

  const sortedYears = [...years].sort((a, b) => a - b)
  return {
    label,
    territories: territories.size,
    minYear: sortedYears[0] ?? 0,
    maxYear: sortedYears[sortedYears.length - 1] ?? 0,
    observations: dataset.observations.length,
    latestYear,
    latestCount: latestTerritories.size,
  }
}

export function formatCoverageSummary(coverage: SeriesCoverage) {
  return `${coverage.label}: ${coverage.territories} regioni NUTS 2 · ${coverage.minYear}–${coverage.maxYear} (${coverage.latestCount} regioni osservate nel ${coverage.latestYear})`
}

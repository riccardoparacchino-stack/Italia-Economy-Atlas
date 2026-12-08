import {
  TerritoryPickerList,
  type TerritoryPickerItem,
  type TerritoryPickerMetric,
} from '@/components/TerritoryPickerList'
import type { RegionSummary, SortBy } from './types'

type RegionalOpportunityListProps = {
  regions: RegionSummary[]
  selectedTerritoryId: string | null
  onSelectTerritory: (territoryId: string) => void
  sortBy: SortBy
  searchQuery: string
}

const percentFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const populationFormat = new Intl.NumberFormat('it-IT', {
  notation: 'compact',
  maximumFractionDigits: 2,
})

function formatPercent(value: number | undefined) {
  return value === undefined ? '—' : `${percentFormat.format(value)}%`
}

function formatYears(value: number | undefined) {
  return value === undefined ? '—' : `${percentFormat.format(value)} anni`
}

function formatPopulation(value: number | undefined) {
  return value === undefined ? '—' : populationFormat.format(value)
}

function getSecondaryMetric(
  region: RegionSummary,
  sortBy: SortBy,
): TerritoryPickerMetric {
  switch (sortBy) {
    case 'tertiaryEducation':
      return {
        label: `Terziaria 25–64 · ${region.laborYear}`,
        value: formatPercent(region.tertiaryEducation),
      }
    case 'internetAccess':
      return {
        label: `Internet famiglie · ${region.laborYear}`,
        value: formatPercent(region.internetAccess),
      }
    case 'lifeExpectancy':
      return {
        label: `Speranza di vita · ${region.lifeExpectancyYear}`,
        value: formatYears(region.lifeExpectancy),
      }
    case 'population':
      return {
        label: `Popolazione · ${region.laborYear}`,
        value: formatPopulation(region.population),
      }
    default:
      return {
        label: `Disoccupazione 15–74 · ${region.laborYear}`,
        value: formatPercent(region.unemploymentRate),
      }
  }
}

export function RegionalOpportunityList({
  regions,
  selectedTerritoryId,
  onSelectTerritory,
  sortBy,
  searchQuery,
}: RegionalOpportunityListProps) {
  const items: TerritoryPickerItem[] = regions.map((region) => ({
    id: region.id,
    name: region.name,
    subtitle: `${region.id} · ${region.countryName}`,
    metrics: [
      {
        label: `Occupazione 15–64 · ${region.laborYear}`,
        value: formatPercent(region.employmentRate),
      },
      getSecondaryMetric(region, sortBy),
    ],
  }))

  return (
    <TerritoryPickerList
      ariaLabel="Seleziona una regione NUTS 2"
      emptyMessage={
        searchQuery.trim()
          ? 'Nessuna regione corrisponde alla ricerca.'
          : 'Nessuna regione disponibile per i filtri selezionati.'
      }
      idPrefix="nuts2-region"
      items={items}
      onSelect={onSelectTerritory}
      selectedId={selectedTerritoryId}
      subtitle="Seleziona una regione NUTS 2 per esplorarne lavoro, istruzione, digitale, popolazione e salute."
      title={`Regioni NUTS 2 (${regions.length})`}
    />
  )
}

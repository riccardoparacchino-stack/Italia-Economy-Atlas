import {
  TerritoryPickerList,
  type TerritoryPickerItem,
} from '@/components/TerritoryPickerList'
import type { GeographyMode, TerritorySummary } from './types'

type MacroregionListProps = {
  mode: GeographyMode
  searchQuery: string
  territories: TerritorySummary[]
  selectedTerritoryId: string | null
  onSelectTerritory: (territoryId: string) => void
}

const indexFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function formatIndex(value: number | undefined) {
  return value === undefined ? '—' : indexFormat.format(value)
}

export function MacroregionList({
  mode,
  searchQuery,
  territories,
  selectedTerritoryId,
  onSelectTerritory,
}: MacroregionListProps) {
  const isCountryMode = mode === 'countries'

  const items: TerritoryPickerItem[] = territories.map((territory) => ({
    id: territory.id,
    name: territory.name,
    metrics: [
      {
        label: `Reddito · ${territory.referenceYear}`,
        value: formatIndex(territory.householdIncome),
        srOnlyNote: 'Indice, 2015 uguale 100',
      },
      ...(isCountryMode
        ? [
            {
              label: `Affitti · ${territory.referenceYear}`,
              value: formatIndex(territory.rentIndex),
              srOnlyNote: 'Indice HICP dei canoni, 2015 uguale 100',
            },
          ]
        : []),
    ],
  }))

  return (
    <TerritoryPickerList
      ariaLabel={
        isCountryMode ? 'Seleziona una nazione' : 'Seleziona una macroregione'
      }
      emptyMessage={
        searchQuery.trim()
          ? 'Nessun territorio corrisponde alla ricerca.'
          : 'Non ci sono territori con dati per il periodo di riferimento.'
      }
      idPrefix="territory"
      items={items}
      onSelect={onSelectTerritory}
      selectedId={selectedTerritoryId}
      subtitle="Indici per il 2015 uguale 100. Seleziona un territorio per esplorare la serie storica."
      title={isCountryMode ? 'Nazioni' : 'Macroregioni NUTS 1'}
    />
  )
}

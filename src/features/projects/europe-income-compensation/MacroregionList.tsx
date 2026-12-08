import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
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

function TerritoryListItem({
  territory,
  mode,
  selected,
}: {
  territory: TerritorySummary
  mode: GeographyMode
  selected: boolean
}) {
  return (
    <div
      className={`w-full min-w-0 max-w-full rounded-xl border transition-colors ${
        selected ? 'border-primary/50 bg-muted/50' : 'border-border bg-card hover:bg-muted/30'
      }`}
    >
      <label
        className="flex w-full min-w-0 cursor-pointer items-start justify-between gap-3 p-4"
        htmlFor={`territory-${territory.id}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{territory.name}</span>
          <span
            className={`mt-3 grid min-w-0 gap-2 sm:gap-3 ${
              mode === 'countries' ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <span className="min-w-0 overflow-hidden">
              <span className="block break-words text-xs text-muted-foreground">
                Reddito · {territory.referenceYear}
              </span>
              <span className="mt-1 block whitespace-nowrap text-sm font-semibold tabular-nums">
                {formatIndex(territory.householdIncome)}
              </span>
              <span className="sr-only">Indice, 2015 uguale 100</span>
            </span>
            {mode === 'countries' ? (
              <span className="min-w-0 overflow-hidden">
                <span className="block break-words text-xs text-muted-foreground">
                  Affitti · {territory.referenceYear}
                </span>
                <span className="mt-1 block whitespace-nowrap text-sm font-semibold tabular-nums">
                  {formatIndex(territory.rentIndex)}
                </span>
                <span className="sr-only">Indice HICP dei canoni, 2015 uguale 100</span>
              </span>
            ) : null}
          </span>
        </span>
        <RadioGroupItem
          aria-label={`Seleziona ${territory.name}`}
          id={`territory-${territory.id}`}
          value={territory.id}
        />
      </label>
    </div>
  )
}

export function MacroregionList({
  mode,
  searchQuery,
  territories,
  selectedTerritoryId,
  onSelectTerritory,
}: MacroregionListProps) {
  const isCountryMode = mode === 'countries'
  return (
    <section
      aria-labelledby="territory-list-title"
      className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
      <header className="pb-3">
        <h2 className="font-heading text-base font-medium" id="territory-list-title">
          {isCountryMode ? 'Nazioni' : 'Macroregioni NUTS 1'}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Indici per il 2015 uguale 100. Seleziona un territorio per esplorare la serie storica.
        </p>
      </header>
      <div className="min-h-0 min-w-0 flex-1">
        {territories.length ? (
          <RadioGroup
            aria-label={isCountryMode ? 'Seleziona una nazione' : 'Seleziona una macroregione'}
            className="min-h-0 min-w-0 flex-1 grid-rows-[minmax(0,1fr)]"
            onValueChange={(value) => {
              if (value) onSelectTerritory(value)
            }}
            value={selectedTerritoryId ?? ''}
          >
            <ScrollArea className="h-[min(34rem,55vh)] w-full min-w-0 max-w-full pr-3 lg:h-auto lg:min-h-0 lg:flex-1">
              <div className="w-full min-w-0 space-y-3 overflow-hidden pb-1 pr-1">
                {territories.map((territory) => (
                  <TerritoryListItem
                    key={territory.id}
                    mode={mode}
                    selected={territory.id === selectedTerritoryId}
                    territory={territory}
                  />
                ))}
              </div>
            </ScrollArea>
          </RadioGroup>
        ) : (
          <p className="text-sm text-muted-foreground">
            {searchQuery.trim()
              ? 'Nessun territorio corrisponde alla ricerca.'
              : 'Non ci sono territori con dati per il periodo di riferimento.'}
          </p>
        )}
      </div>
    </section>
  )
}

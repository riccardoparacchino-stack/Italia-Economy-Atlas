import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { MacroregionSummary } from './types'

type MacroregionListProps = {
  territories: MacroregionSummary[]
  selectedTerritoryId: string | null
  onSelectTerritory: (territoryId: string) => void
}

const euroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

function formatEuro(value: number | undefined) {
  return value === undefined ? '—' : euroFormat.format(value)
}

function MacroregionListItem({
  territory,
  selected,
}: {
  territory: MacroregionSummary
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
        htmlFor={`macroregion-${territory.id}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{territory.name}</span>
          <span className="mt-3 grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:gap-3">
            <span className="min-w-0 overflow-hidden">
              <span className="block break-words text-xs text-muted-foreground">
                Reddito / abitante · {territory.referenceYear}
              </span>
              <span className="mt-1 block whitespace-nowrap text-sm font-semibold tabular-nums">
                {formatEuro(territory.householdIncome)}
              </span>
              <span className="sr-only">euro per abitante</span>
            </span>
            <span className="min-w-0 overflow-hidden">
              <span className="block break-words text-xs text-muted-foreground">
                Compenso / dipendente · {territory.referenceYear}
              </span>
              <span className="mt-1 block whitespace-nowrap text-sm font-semibold tabular-nums">
                {formatEuro(territory.employeeCompensation)}
              </span>
              <span className="sr-only">euro per dipendente</span>
            </span>
          </span>
        </span>
        <RadioGroupItem
          aria-label={`Seleziona ${territory.name}`}
          id={`macroregion-${territory.id}`}
          value={territory.id}
        />
      </label>
    </div>
  )
}

export function MacroregionList({
  territories,
  selectedTerritoryId,
  onSelectTerritory,
}: MacroregionListProps) {
  return (
    <section aria-labelledby="macroregion-list-title" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="pb-3">
        <h2 className="font-heading text-base font-medium" id="macroregion-list-title">
          Macroregioni
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Valori per il 2023. Seleziona un territorio per esplorare la serie storica.
        </p>
      </header>
      <div className="min-h-0 min-w-0 flex-1">
        {territories.length ? (
          <RadioGroup
            aria-label="Seleziona una macroregione"
            className="min-h-0 min-w-0 flex-1 grid-rows-[minmax(0,1fr)]"
            onValueChange={(value) => {
              if (value) onSelectTerritory(value)
            }}
            value={selectedTerritoryId ?? ''}
          >
            <ScrollArea className="h-[min(34rem,55vh)] w-full min-w-0 max-w-full pr-3 lg:h-auto lg:min-h-0 lg:flex-1">
              <div className="w-full min-w-0 space-y-3 overflow-hidden pb-1 pr-1">
                {territories.map((territory) => (
                  <MacroregionListItem
                    key={territory.id}
                    selected={territory.id === selectedTerritoryId}
                    territory={territory}
                  />
                ))}
              </div>
            </ScrollArea>
          </RadioGroup>
        ) : (
          <p className="text-sm text-muted-foreground">
            Non ci sono macroregioni con dati per il periodo selezionato.
          </p>
        )}
      </div>
    </section>
  )
}

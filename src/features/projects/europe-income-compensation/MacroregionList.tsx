import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
      className={`rounded-xl border transition-colors ${
        selected ? 'border-primary/50 bg-muted/50' : 'border-border bg-card hover:bg-muted/30'
      }`}
    >
      <label
        className="flex cursor-pointer items-start justify-between gap-3 p-4"
        htmlFor={`macroregion-${territory.id}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{territory.name}</span>
          <span className="mt-3 grid grid-cols-2 gap-3">
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">
                Reddito · {territory.referenceYear}
              </span>
              <span className="mt-1 block truncate text-sm font-semibold tabular-nums">
                {formatEuro(territory.householdIncome)}
              </span>
              <span className="sr-only">euro per abitante</span>
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">
                Compenso · {territory.referenceYear}
              </span>
              <span className="mt-1 block truncate text-sm font-semibold tabular-nums">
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
    <Card className="min-h-0">
      <CardHeader>
        <CardTitle>Macroregioni</CardTitle>
        <CardDescription>
          Valori per il 2023. Seleziona un territorio per esplorare la serie storica.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        {territories.length ? (
          <RadioGroup
            aria-label="Seleziona una macroregione"
            className="min-h-0"
            onValueChange={(value) => {
              if (value) onSelectTerritory(value)
            }}
            value={selectedTerritoryId ?? ''}
          >
            <ScrollArea className="h-[min(34rem,55vh)] pr-3">
              <div className="space-y-3 pb-1">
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
      </CardContent>
    </Card>
  )
}

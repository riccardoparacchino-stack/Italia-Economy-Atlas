import { MagnifyingGlass } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type {
  BenchmarkIndicator,
  GeographyMode,
  YearRange,
} from './types'

type MacroregionProjectFiltersProps = {
  mode: GeographyMode
  onModeChange: (mode: GeographyMode) => void
  searchQuery: string
  onSearchQueryChange: (query: string) => void
  sortBy: BenchmarkIndicator
  onSortByChange: (indicator: BenchmarkIndicator) => void
  yearRange: YearRange
  availableYears: number[]
  onYearRangeChange: (range: YearRange) => void
}

export function MacroregionProjectFilters({
  mode,
  onModeChange,
  searchQuery,
  onSearchQueryChange,
  sortBy,
  onSortByChange,
  yearRange,
  availableYears,
  onYearRangeChange,
}: MacroregionProjectFiltersProps) {
  const years = availableYears.length ? availableYears : [2000, 2023]

  return (
    <section aria-label="Filtri" className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Ambito geografico</legend>
        <div aria-label="Ambito geografico" className="flex gap-2" role="group">
          <Button
            aria-pressed={mode === 'countries'}
            onClick={() => onModeChange('countries')}
            type="button"
            variant={mode === 'countries' ? 'default' : 'outline'}
          >
            Nazioni
          </Button>
          <Button
            aria-pressed={mode === 'macroregions'}
            onClick={() => onModeChange('macroregions')}
            type="button"
            variant={mode === 'macroregions' ? 'default' : 'outline'}
          >
            Macroregioni
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {mode === 'countries'
            ? '27 nazioni dell’Unione europea'
            : '92 macroregioni NUTS 1 · UE-27'}
        </p>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="territory-search">Cerca territorio</Label>
        <div className="relative">
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoComplete="off"
            className="pl-9"
            id="territory-search"
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder={mode === 'countries' ? 'Es. Italia' : 'Es. Île-de-France'}
            type="search"
            value={searchQuery}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="territory-sort">Ordina per</Label>
        <Select
          value={sortBy}
          onValueChange={(value) => {
            if (
              value === 'householdIncome' ||
              value === 'rentIndex' ||
              value === 'name'
            ) {
              onSortByChange(value)
            }
          }}
        >
          <SelectTrigger className="w-full" id="territory-sort">
            <SelectValue>
              {(value) =>
                value === 'name'
                  ? 'Ordine alfabetico'
                  : value === 'rentIndex'
                    ? 'Affitti · indice più alto'
                    : 'Reddito · indice più alto'
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="householdIncome">Reddito · indice più alto</SelectItem>
            {mode === 'countries' ? (
              <SelectItem value="rentIndex">Affitti · indice più alto</SelectItem>
            ) : null}
            <SelectItem value="name">Ordine alfabetico</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Periodo del grafico</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="territory-year-from">Da</Label>
            <Select
              value={String(yearRange.from)}
              onValueChange={(value) => {
                const from = Number(value)
                if (!Number.isFinite(from)) return
                onYearRangeChange({ from, to: Math.max(from, yearRange.to) })
              }}
            >
              <SelectTrigger className="min-w-0 flex-1" id="territory-year-from">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years
                  .filter((year) => year <= yearRange.to)
                  .map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="territory-year-to">A</Label>
            <Select
              value={String(yearRange.to)}
              onValueChange={(value) => {
                const to = Number(value)
                if (!Number.isFinite(to)) return
                onYearRangeChange({
                  from: Math.min(yearRange.from, to),
                  to,
                })
              }}
            >
              <SelectTrigger className="min-w-0 flex-1" id="territory-year-to">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years
                  .filter((year) => year >= yearRange.from)
                  .map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Gli anni con dati mancanti restano vuoti; il grafico non interpola le lacune.
        </p>
      </fieldset>
    </section>
  )
}

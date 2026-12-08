import { MagnifyingGlass } from '@phosphor-icons/react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { CountryOption, SortBy, YearRange } from './types'

type RegionalOpportunityFiltersProps = {
  countries: CountryOption[]
  selectedCountry: string
  onCountryChange: (countryCode: string) => void
  searchQuery: string
  onSearchQueryChange: (query: string) => void
  sortBy: SortBy
  onSortByChange: (sortBy: SortBy) => void
  yearRange: YearRange
  availableYears: number[]
  onYearRangeChange: (range: YearRange) => void
}

const sortLabels: Record<SortBy, string> = {
  employmentRate: 'Occupazione 15–64 · più alta',
  unemploymentRate: 'Disoccupazione 15–74 · più alta',
  tertiaryEducation: 'Istruzione terziaria 25–64 · più alta',
  internetAccess: 'Accesso internet famiglie · più alto',
  lifeExpectancy: 'Speranza di vita · più alta',
  population: 'Popolazione · più alta',
  name: 'Ordine alfabetico',
}

export function RegionalOpportunityFilters({
  countries,
  selectedCountry,
  onCountryChange,
  searchQuery,
  onSearchQueryChange,
  sortBy,
  onSortByChange,
  yearRange,
  availableYears,
  onYearRangeChange,
}: RegionalOpportunityFiltersProps) {
  const years = availableYears.length ? availableYears : [2000, 2025]

  return (
    <section aria-label="Filtri" className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nuts2-country-filter">Paese</Label>
        <Select
          value={selectedCountry}
          onValueChange={(value) => {
            if (value) onCountryChange(value)
          }}
        >
          <SelectTrigger className="w-full" id="nuts2-country-filter">
            <SelectValue>
              {(value) =>
                value === 'ALL'
                  ? 'Tutti i paesi (UE-27)'
                  : (countries.find((country) => country.code === value)?.name ??
                    value)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tutti i paesi (UE-27)</SelectItem>
            {countries.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="nuts2-region-search">Cerca regione NUTS 2</Label>
        <div className="relative">
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoComplete="off"
            className="pl-9"
            id="nuts2-region-search"
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Es. Lombardia o ITC4"
            type="search"
            value={searchQuery}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="nuts2-region-sort">Ordina per</Label>
        <Select
          value={sortBy}
          onValueChange={(value) => {
            if (value && value in sortLabels) {
              onSortByChange(value as SortBy)
            }
          }}
        >
          <SelectTrigger className="w-full" id="nuts2-region-sort">
            <SelectValue>
              {(value) =>
                value && value in sortLabels
                  ? sortLabels[value as SortBy]
                  : sortLabels.employmentRate
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(sortLabels) as Array<[SortBy, string]>).map(
              ([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ),
            )}
          </SelectContent>
        </Select>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Periodo del grafico</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="nuts2-year-from">Da</Label>
            <Select
              value={String(yearRange.from)}
              onValueChange={(value) => {
                const from = Number(value)
                if (!Number.isFinite(from)) return
                onYearRangeChange({ from, to: Math.max(from, yearRange.to) })
              }}
            >
              <SelectTrigger className="min-w-0 flex-1" id="nuts2-year-from">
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
            <Label htmlFor="nuts2-year-to">A</Label>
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
              <SelectTrigger className="min-w-0 flex-1" id="nuts2-year-to">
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
          I dati mancanti restano vuoti; nessuna interpolazione tra anni o regioni.
        </p>
      </fieldset>
    </section>
  )
}

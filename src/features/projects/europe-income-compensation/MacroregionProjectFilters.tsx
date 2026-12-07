import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { BenchmarkIndicator, YearRange } from './types'

type MacroregionProjectFiltersProps = {
  sortBy: BenchmarkIndicator
  onSortByChange: (indicator: BenchmarkIndicator) => void
  yearRange: YearRange
  availableYears: number[]
  onYearRangeChange: (range: YearRange) => void
}

function indicatorLabel(indicator: BenchmarkIndicator) {
  return indicator === 'householdIncome' ? 'Reddito per abitante' : 'Compenso per dipendente'
}

export function MacroregionProjectFilters({
  sortBy,
  onSortByChange,
  yearRange,
  availableYears,
  onYearRangeChange,
}: MacroregionProjectFiltersProps) {
  const years = availableYears.length ? availableYears : [2000, 2023]

  return (
    <section aria-label="Filtri" className="space-y-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        92 macroregioni NUTS 1 · UE-27
      </p>

      <div className="space-y-2">
        <Label htmlFor="macroregion-sort">Ordina per</Label>
        <Select
          value={sortBy}
          onValueChange={(value) => {
            if (value === 'householdIncome' || value === 'employeeCompensation') {
              onSortByChange(value)
            }
          }}
        >
          <SelectTrigger className="w-full" id="macroregion-sort">
          <SelectValue>
            {(value) =>
              value === 'employeeCompensation'
                ? 'Compenso più alto'
                : 'Reddito più alto'
            }
          </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="householdIncome">Reddito più alto</SelectItem>
            <SelectItem value="employeeCompensation">Compenso più alto</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Periodo del grafico</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="macroregion-year-from">Da</Label>
            <Select
              value={String(yearRange.from)}
              onValueChange={(value) => {
                const from = Number(value)
                if (!Number.isFinite(from)) return
                onYearRangeChange({
                  from,
                  to: Math.max(from, yearRange.to),
                })
              }}
            >
              <SelectTrigger className="w-full" id="macroregion-year-from">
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
          <div className="space-y-1.5">
            <Label htmlFor="macroregion-year-to">A</Label>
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
              <SelectTrigger className="w-full" id="macroregion-year-to">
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
          Le serie sono annuali; gli anni senza osservazione restano vuoti.
        </p>
      </fieldset>
    </section>
  )
}

export { indicatorLabel }

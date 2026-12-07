import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { BenchmarkIndicator, TrendPoint, YearRange } from './types'
import { ChartFloatingToolbar } from './ChartFloatingToolbar'

type MacroregionTrendChartProps = {
  territoryName: string | null
  indicator: BenchmarkIndicator
  onIndicatorChange: (indicator: BenchmarkIndicator) => void
  points: TrendPoint[]
  yearRange: YearRange
}

const euroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const compactEuroFormat = new Intl.NumberFormat('it-IT', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const zoomStep = 25
const maximumZoom = 400

function indicatorDetails(indicator: BenchmarkIndicator) {
  return indicator === 'householdIncome'
    ? {
        label: 'Reddito disponibile netto delle famiglie per abitante',
        shortLabel: 'Reddito per abitante',
        unit: 'euro per abitante',
      }
    : {
        label: 'Compenso per dipendente',
        shortLabel: 'Compenso per dipendente',
        unit: 'euro per dipendente',
      }
}

export function MacroregionTrendChart({
  territoryName,
  indicator,
  onIndicatorChange,
  points,
  yearRange,
}: MacroregionTrendChartProps) {
  const [zoomPercent, setZoomPercent] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const fullscreenRef = useRef<HTMLDivElement>(null)
  const details = indicatorDetails(indicator)
  const chartConfig: ChartConfig = {
    value: {
      label: details.shortLabel,
      color: 'var(--chart-1)',
    },
  }
  const hasTerritory = territoryName !== null
  const hasObservations = points.some((point) => point.value !== null)
  const rangeLength = Math.max(1, yearRange.to - yearRange.from + 1)
  const canZoom = rangeLength > 1

  const visibleDomain = useMemo<[number, number]>(() => {
    if (zoomPercent <= 100 || rangeLength <= 1) {
      return [yearRange.from, yearRange.to]
    }
    const visibleLength = Math.max(1, Math.ceil(rangeLength * 100 / zoomPercent))
    const center = (yearRange.from + yearRange.to) / 2
    let from = Math.round(center - (visibleLength - 1) / 2)
    let to = from + visibleLength - 1
    if (from < yearRange.from) {
      to += yearRange.from - from
      from = yearRange.from
    }
    if (to > yearRange.to) {
      from -= to - yearRange.to
      to = yearRange.to
    }
    return [Math.max(yearRange.from, from), Math.min(yearRange.to, to)]
  }, [rangeLength, yearRange.from, yearRange.to, zoomPercent])

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === fullscreenRef.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    setZoomPercent(100)
  }, [indicator, territoryName, yearRange.from, yearRange.to])

  async function toggleFullscreen() {
    const element = fullscreenRef.current
    if (!element) return
    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen()
      } else if (element.requestFullscreen) {
        await element.requestFullscreen()
      } else {
        toast.error('Lo schermo intero non è supportato da questo browser.')
      }
    } catch {
      toast.error('Impossibile modificare la modalità schermo intero.')
    }
  }

  async function sharePage() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API non disponibile')
      }
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link del progetto copiato negli appunti.')
    } catch {
      toast.error('Non è stato possibile copiare il link.')
    }
  }

  return (
    <div
      className={`relative flex min-h-[36rem] min-w-0 flex-col overflow-auto rounded-xl border border-border bg-card p-4 md:p-6 ${
        isFullscreen ? 'h-screen w-screen rounded-none' : 'h-full'
      }`}
      ref={fullscreenRef}
    >
      <div className="absolute right-3 top-3 z-10 max-w-[calc(100%-1.5rem)] md:right-5 md:top-5">
        <ChartFloatingToolbar
          canZoomIn={canZoom && zoomPercent < maximumZoom}
          canZoomOut={canZoom && zoomPercent > 100}
          isFullscreen={isFullscreen}
          onCenterView={() => setZoomPercent(100)}
          onShare={() => void sharePage()}
          onToggleFullscreen={() => void toggleFullscreen()}
          onZoomIn={() => setZoomPercent((value) => Math.min(maximumZoom, value + zoomStep))}
          onZoomOut={() => setZoomPercent((value) => Math.max(100, value - zoomStep))}
          zoomPercent={zoomPercent}
        />
      </div>

      <CardHeader className="px-0 pb-5 pt-20">
        <CardTitle className="text-xl">
          {hasTerritory ? territoryName : 'Seleziona una macroregione'}
        </CardTitle>
        <CardDescription>
          {hasTerritory
          ? `${details.label} · ${details.unit} · ${yearRange.from}–${yearRange.to}`
            : 'Scegli una macroregione dall’elenco per visualizzarne l’andamento.'}
        </CardDescription>
        <div className="pt-3">
          <ToggleGroup
            aria-label="Indicatore da mostrare nel grafico"
            className="flex flex-wrap"
            onValueChange={(values) => {
              const value = values[0]
              if (value === 'householdIncome' || value === 'employeeCompensation') {
                onIndicatorChange(value)
              }
            }}
            value={[indicator]}
            variant="outline"
          >
            <ToggleGroupItem value="householdIncome">
              Reddito per abitante
            </ToggleGroupItem>
            <ToggleGroupItem value="employeeCompensation">
              Compenso per dipendente
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardHeader>

      <CardContent className="min-h-0 flex-1 px-0 pb-0">
        {!hasTerritory ? (
          <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
            Seleziona una macroregione dalla lista.
          </div>
        ) : !hasObservations ? (
          <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
            Nessuna osservazione disponibile per questa macroregione nel periodo selezionato.
          </div>
        ) : (
          <>
            <ChartContainer
              aria-label={`${details.label} per ${territoryName}, dal ${yearRange.from} al ${yearRange.to}`}
              className="h-[min(62vh,36rem)] min-h-72 w-full aspect-auto"
              config={chartConfig}
              role="group"
            >
              <LineChart
                accessibilityLayer
                data={points}
                margin={{ top: 12, right: 12, bottom: 8, left: 8 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis
                  allowDecimals={false}
                  dataKey="year"
                  domain={visibleDomain}
                  tickLine={false}
                  tickMargin={10}
                  type="number"
                  tickFormatter={(value: number) => String(value)}
                />
                <YAxis
                  axisLine={false}
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(value: number) => `€${compactEuroFormat.format(value)}`}
                  tickLine={false}
                  tickMargin={8}
                  width={72}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) =>
                        typeof value === 'number' ? euroFormat.format(value) : '—'
                      }
                      labelFormatter={(label) => `Anno ${label}`}
                    />
                  }
                />
                <Line
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                  dataKey="value"
                  dot={false}
                  name={details.shortLabel}
                  stroke="var(--color-value)"
                  strokeWidth={2.5}
                  type="linear"
                />
              </LineChart>
            </ChartContainer>

            <details className="mt-4 rounded-lg border border-border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Mostra i valori annuali in tabella
              </summary>
              <div className="mt-3 max-h-64 overflow-auto">
                <table className="w-full text-left">
                  <caption className="sr-only">
                    {details.label} per {territoryName}
                  </caption>
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Anno</th>
                      <th className="py-2 text-right font-medium">{details.unit}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {points.map((point) => (
                      <tr className="border-b border-border/60 last:border-0" key={point.year}>
                        <th className="py-2 pr-4 font-normal">{point.year}</th>
                        <td className="py-2 text-right tabular-nums">
                          {point.value === null ? '—' : euroFormat.format(point.value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <p className="mt-3 text-xs text-muted-foreground">
              Importi nominali in euro; il compenso include i contributi sociali a carico del datore di lavoro.
            </p>
          </>
        )}
      </CardContent>
    </div>
  )
}

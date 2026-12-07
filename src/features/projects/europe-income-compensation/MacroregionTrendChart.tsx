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
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { TrendPoint, YearRange } from './types'
import { ChartFloatingToolbar } from './ChartFloatingToolbar'

type MacroregionTrendChartProps = {
  territoryName: string | null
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

const chartConfig: ChartConfig = {
  householdIncome: {
    label: 'Reddito disponibile / abitante',
    color: 'var(--chart-1)',
  },
  employeeCompensation: {
    label: 'Compenso / dipendente',
    color: 'var(--chart-2)',
  },
}

export function MacroregionTrendChart({
  territoryName,
  points,
  yearRange,
}: MacroregionTrendChartProps) {
  const [zoomPercent, setZoomPercent] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const fullscreenRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const hasTerritory = territoryName !== null
  const hasObservations = points.some(
    (point) => point.householdIncome !== null || point.employeeCompensation !== null,
  )
  const rangeLength = Math.max(1, yearRange.to - yearRange.from + 1)
  const canZoom = rangeLength > 1
  const chartSize = `${zoomPercent}%`

  const tableRows = useMemo(() => points, [points])

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === fullscreenRef.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    setZoomPercent(100)
  }, [territoryName, yearRange.from, yearRange.to])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    if (zoomPercent === 100) {
      viewport.scrollTo({ left: 0, top: 0 })
      return
    }
    requestAnimationFrame(() => {
      viewport.scrollTo({
        left: Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2),
        top: Math.max(0, (viewport.scrollHeight - viewport.clientHeight) / 2),
        behavior: 'smooth',
      })
    })
  }, [zoomPercent])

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

  function centerView() {
    setZoomPercent(100)
    viewportRef.current?.scrollTo({ left: 0, top: 0, behavior: 'smooth' })
  }

  return (
    <div
      className={`relative flex min-h-[36rem] min-w-0 flex-col overflow-auto rounded-xl bg-transparent p-0 ${
        isFullscreen ? 'h-screen w-screen bg-background p-4 md:p-6' : 'h-full'
      }`}
      ref={fullscreenRef}
    >
      <div className="absolute right-0 top-0 z-10 max-w-full">
        <ChartFloatingToolbar
          canZoomIn={canZoom && zoomPercent < maximumZoom}
          canZoomOut={canZoom && zoomPercent > 100}
          isFullscreen={isFullscreen}
          onCenterView={centerView}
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
            ? `Serie annuali in euro · ${yearRange.from}–${yearRange.to}`
            : 'Scegli una macroregione dall’elenco per visualizzarne l’andamento.'}
        </CardDescription>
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
            <div
              aria-label="Grafico scorribile orizzontalmente e verticalmente; usa i controlli zoom per ingrandire"
              className={`w-full overflow-auto overscroll-contain rounded-lg focus-visible:outline-2 focus-visible:outline-ring ${
                isFullscreen ? 'h-[70vh]' : 'h-[min(62vh,36rem)]'
              } min-h-72`}
              ref={viewportRef}
              role="region"
              tabIndex={0}
            >
              <ChartContainer
                aria-label={`Reddito disponibile delle famiglie per abitante e compenso per dipendente in ${territoryName}, dal ${yearRange.from} al ${yearRange.to}`}
                className="aspect-auto min-h-full min-w-full"
                config={chartConfig}
                role="group"
                style={{ width: chartSize, height: chartSize }}
              >
                <LineChart
                  accessibilityLayer
                  data={points}
                  margin={{ top: 12, right: 24, bottom: 8, left: 8 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="4 4" />
                  <XAxis
                    allowDecimals={false}
                    dataKey="year"
                    tickLine={false}
                    tickMargin={10}
                    type="number"
                    domain={[yearRange.from, yearRange.to]}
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
                        formatter={(value, name) => {
                          const unit =
                            name === 'householdIncome' ? '€/abitante' : '€/dipendente'
                          return typeof value === 'number'
                            ? `${euroFormat.format(value)} ${unit}`
                            : '—'
                        }}
                        labelFormatter={(label) => `Anno ${label}`}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Line
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    dataKey="householdIncome"
                    dot={false}
                    name="householdIncome"
                    stroke="var(--color-householdIncome)"
                    strokeWidth={2.5}
                    type="linear"
                  />
                  <Line
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    dataKey="employeeCompensation"
                    dot={false}
                    name="employeeCompensation"
                    stroke="var(--color-employeeCompensation)"
                    strokeWidth={2.5}
                    type="linear"
                  />
                </LineChart>
              </ChartContainer>
            </div>

            <details className="mt-4 rounded-lg border border-border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Mostra i valori annuali in tabella
              </summary>
              <div className="mt-3 max-h-64 overflow-auto">
                <table className="w-full text-left">
                  <caption className="sr-only">
                    Reddito disponibile e compenso per {territoryName}
                  </caption>
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Anno</th>
                      <th className="px-2 py-2 text-right font-medium">Reddito / abitante</th>
                      <th className="py-2 pl-2 text-right font-medium">Compenso / dipendente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((point) => (
                      <tr className="border-b border-border/60 last:border-0" key={point.year}>
                        <th className="py-2 pr-4 font-normal">{point.year}</th>
                        <td className="px-2 py-2 text-right tabular-nums">
                          {point.householdIncome === null
                            ? '—'
                            : euroFormat.format(point.householdIncome)}
                        </td>
                        <td className="py-2 pl-2 text-right tabular-nums">
                          {point.employeeCompensation === null
                            ? '—'
                            : euroFormat.format(point.employeeCompensation)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <p className="mt-3 text-xs text-muted-foreground">
              Valori in euro con denominatori diversi: il reddito è per abitante, il compenso per dipendente e include i contributi sociali a carico del datore di lavoro.
            </p>
          </>
        )}
      </CardContent>
    </div>
  )
}

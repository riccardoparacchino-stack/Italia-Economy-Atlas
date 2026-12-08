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
import type { GeographyMode, TrendPoint, YearRange } from './types'
import { ChartFloatingToolbar } from './ChartFloatingToolbar'

type MacroregionTrendChartProps = {
  mode: GeographyMode
  territoryName: string | null
  points: TrendPoint[]
  yearRange: YearRange
}

const indexFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const zoomStep = 25
const maximumZoom = 400

const chartConfig: ChartConfig = {
  householdIncome: {
    label: 'Reddito disponibile / abitante',
    color: 'var(--chart-1)',
  },
  rentIndex: {
    label: 'Affitti · HICP CP041',
    color: 'var(--chart-2)',
  },
}

export function MacroregionTrendChart({
  mode,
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
    (point) =>
      point.householdIncome !== null ||
      (mode === 'countries' && point.rentIndex !== null),
  )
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
  }, [mode, territoryName, yearRange.from, yearRange.to])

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
          canZoomIn={points.length > 1 && zoomPercent < maximumZoom}
          canZoomOut={points.length > 1 && zoomPercent > 100}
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
          {hasTerritory
            ? `${mode === 'countries' ? 'Reddito e affitti' : 'Reddito disponibile'} · ${territoryName}`
            : 'Seleziona un territorio'}
        </CardTitle>
        <CardDescription>
          {hasTerritory
            ? `Indici annuali con base 2015=100 · ${yearRange.from}–${yearRange.to}`
            : 'Scegli un territorio dall’elenco per visualizzarne l’andamento.'}
        </CardDescription>
      </CardHeader>

      <CardContent className="min-h-0 flex-1 px-0 pb-0">
        {!hasTerritory ? (
          <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
            Seleziona un territorio dall’elenco.
          </div>
        ) : !hasObservations ? (
          <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
            Nessuna osservazione disponibile per questo territorio nel periodo selezionato.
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
                aria-label={`Indice del reddito disponibile per abitante${
                  mode === 'countries' ? ' e dei canoni di affitto' : ''
                } in ${territoryName}, dal ${yearRange.from} al ${yearRange.to}, base 2015 uguale 100`}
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
                    domain={[yearRange.from, yearRange.to]}
                    tickLine={false}
                    tickMargin={10}
                    type="number"
                    tickFormatter={(value: number) => String(value)}
                  />
                  <YAxis
                    axisLine={false}
                    domain={['auto', 'auto']}
                    tickFormatter={(value: number) => indexFormat.format(value)}
                    tickLine={false}
                    tickMargin={8}
                    width={56}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value: unknown) =>
                          typeof value === 'number'
                            ? `${indexFormat.format(value)} (2015=100)`
                            : '—'
                        }
                        labelFormatter={(label: unknown) => `Anno ${String(label)}`}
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
                  {mode === 'countries' ? (
                    <Line
                      activeDot={{ r: 5 }}
                      connectNulls={false}
                      dataKey="rentIndex"
                      dot={false}
                      name="rentIndex"
                      stroke="var(--color-rentIndex)"
                      strokeWidth={2.5}
                      type="linear"
                    />
                  ) : null}
                </LineChart>
              </ChartContainer>
            </div>

            <details className="mt-4 rounded-lg border border-border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Mostra gli indici annuali in tabella
              </summary>
              <div className="mt-3 max-h-64 overflow-auto">
                <table className="w-full text-left">
                  <caption className="sr-only">
                    Indice del reddito disponibile
                    {mode === 'countries' ? ' e dei canoni di affitto' : ''} per{' '}
                    {territoryName}, base 2015 uguale 100
                  </caption>
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Anno</th>
                      <th className="px-2 py-2 text-right font-medium">
                        Reddito · 2015=100
                      </th>
                      {mode === 'countries' ? (
                        <th className="py-2 pl-2 text-right font-medium">
                          Affitti HICP · 2015=100
                        </th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((point) => (
                      <tr className="border-b border-border/60 last:border-0" key={point.year}>
                        <th className="py-2 pr-4 font-normal">{point.year}</th>
                        <td className="px-2 py-2 text-right tabular-nums">
                          {point.householdIncome === null
                            ? '—'
                            : indexFormat.format(point.householdIncome)}
                        </td>
                        {mode === 'countries' ? (
                          <td className="py-2 pl-2 text-right tabular-nums">
                            {point.rentIndex === null
                              ? '—'
                              : indexFormat.format(point.rentIndex)}
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            <p className="mt-3 text-xs text-muted-foreground">
              {mode === 'countries'
                ? 'Il reddito è reddito disponibile netto delle famiglie per abitante. L’indice HICP CP041 misura la variazione dei prezzi degli affitti effettivi: non è un canone in euro.'
                : 'La serie mostra solo il reddito disponibile netto per abitante. Non è stata verificata una copertura Eurostat dei canoni a livello NUTS 1; nessuna serie regionale di affitti è mostrata o stimata.'}
            </p>
          </>
        )}
      </CardContent>
    </div>
  )
}

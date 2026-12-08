import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { ZoomableChartPanel } from '@/components/ZoomableChartPanel'
import type { GeographyMode, TrendPoint, YearRange } from './types'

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
  const hasTerritory = territoryName !== null
  const hasObservations = points.some(
    (point) =>
      point.householdIncome !== null ||
      (mode === 'countries' && point.rentIndex !== null),
  )
  const tableRows = useMemo(() => points, [points])

  return (
    <ZoomableChartPanel
      canZoom={points.length > 1}
      description={
        hasTerritory
          ? `Indici annuali con base 2015=100 · ${yearRange.from}–${yearRange.to}`
          : 'Scegli un territorio dall’elenco per visualizzarne l’andamento.'
      }
      footer={
        <>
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
                    <tr
                      className="border-b border-border/60 last:border-0"
                      key={point.year}
                    >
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
      }
      hasObservations={hasObservations}
      hasSelection={hasTerritory}
      resetZoomKey={`${mode}-${territoryName ?? ''}-${yearRange.from}-${yearRange.to}`}
      title={
        hasTerritory
          ? `${mode === 'countries' ? 'Reddito e affitti' : 'Reddito disponibile'} · ${territoryName}`
          : 'Seleziona un territorio'
      }
    >
      {(chartSize) => (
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
              tickFormatter={(value: number) => String(value)}
              tickLine={false}
              tickMargin={10}
              type="number"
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
      )}
    </ZoomableChartPanel>
  )
}

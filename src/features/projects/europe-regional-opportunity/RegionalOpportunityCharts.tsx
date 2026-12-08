import {
  Bar,
  BarChart,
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ZoomableChartPanel } from '@/components/ZoomableChartPanel'
import type {
  ChartTab,
  EducationLevelPoint,
  LaborDigitalPoint,
  PopulationHealthPoint,
  RegionSummary,
  YearRange,
} from './types'

type RegionalOpportunityChartsProps = {
  activeTab: ChartTab
  onTabChange: (tab: ChartTab) => void
  region: RegionSummary | null
  yearRange: YearRange
  laborDigitalPoints: LaborDigitalPoint[]
  educationLevelPoints: EducationLevelPoint[]
  populationHealthPoints: PopulationHealthPoint[]
}

const percentFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const populationFormat = new Intl.NumberFormat('it-IT', {
  maximumFractionDigits: 0,
})

const compactPopulationFormat = new Intl.NumberFormat('it-IT', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const laborDigitalConfig: ChartConfig = {
  employmentRate: {
    label: 'Occupazione 15–64 (%)',
    color: 'var(--chart-1)',
  },
  unemploymentRate: {
    label: 'Disoccupazione 15–74 (%)',
    color: 'var(--chart-7)',
  },
  tertiaryEducation: {
    label: 'Istruzione terziaria 25–64 (%)',
    color: 'var(--chart-3)',
  },
  internetAccess: {
    label: 'Internet famiglie (% famiglie)',
    color: 'var(--chart-2)',
  },
}

const educationLevelsConfig: ChartConfig = {
  ed0_2: {
    label: 'Fino a secondaria I grado (ED0-2)',
    color: 'var(--chart-5)',
  },
  ed3_4: {
    label: 'Secondaria II grado / post-sec. (ED3_4)',
    color: 'var(--chart-2)',
  },
  ed5_8: {
    label: 'Terziaria (ED5-8)',
    color: 'var(--chart-3)',
  },
}

const lifeExpectancyConfig: ChartConfig = {
  lifeExpectancy: {
    label: 'Speranza di vita alla nascita (anni)',
    color: 'var(--chart-6)',
  },
}

const populationConfig: ChartConfig = {
  population: {
    label: 'Popolazione al 1° gennaio (abitanti)',
    color: 'var(--chart-1)',
  },
}

function formatPercent(value: number | null) {
  return value === null ? '—' : `${percentFormat.format(value)}%`
}

function formatYears(value: number | null) {
  return value === null ? '—' : `${percentFormat.format(value)} anni`
}

function formatPopulation(value: number | null) {
  return value === null ? '—' : populationFormat.format(value)
}

export function RegionalOpportunityCharts({
  activeTab,
  onTabChange,
  region,
  yearRange,
  laborDigitalPoints,
  educationLevelPoints,
  populationHealthPoints,
}: RegionalOpportunityChartsProps) {
  const hasSelection = region !== null

  const hasObservations =
    activeTab === 'labor-digital'
      ? laborDigitalPoints.some(
          (point) =>
            point.employmentRate !== null ||
            point.unemploymentRate !== null ||
            point.tertiaryEducation !== null ||
            point.internetAccess !== null,
        )
      : activeTab === 'education-levels'
        ? educationLevelPoints.some(
            (point) =>
              point.ed0_2 !== null ||
              point.ed3_4 !== null ||
              point.ed5_8 !== null,
          )
        : populationHealthPoints.some(
            (point) =>
              point.lifeExpectancy !== null || point.population !== null,
          )

  const title = region
    ? `${region.name} (${region.id}) · ${region.countryName}`
    : 'Seleziona una regione NUTS 2'

  const description = !region
    ? 'Scegli una regione dall’elenco per esplorare lavoro, istruzione, digitale, popolazione e salute.'
    : activeTab === 'labor-digital'
      ? `Tassi percentuali annuali · ${yearRange.from}–${yearRange.to}`
      : activeTab === 'education-levels'
        ? `Composizione titoli di studio 25–64 anni (ISCED 2011, %) · ${yearRange.from}–${yearRange.to}`
        : `Speranza di vita (anni) e popolazione residente (persone) · ${yearRange.from}–${yearRange.to}`

  const headerExtra = (
    <Tabs
      onValueChange={(value) => {
        if (
          value === 'labor-digital' ||
          value === 'education-levels' ||
          value === 'population-health'
        ) {
          onTabChange(value)
        }
      }}
      value={activeTab}
    >
      <TabsList className="flex-wrap">
        <TabsTrigger value="labor-digital">Lavoro e digitale</TabsTrigger>
        <TabsTrigger value="education-levels">Livelli di istruzione</TabsTrigger>
        <TabsTrigger value="population-health">
          Popolazione e longevità
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )

  const footer = (
    <>
      <details className="mt-4 rounded-lg border border-border px-3 py-2 text-sm">
        <summary className="cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Mostra i valori annuali in tabella
        </summary>
        <div className="mt-3 max-h-64 overflow-auto">
          {activeTab === 'labor-digital' ? (
            <table className="w-full text-left">
              <caption className="sr-only">
                Lavoro, istruzione terziaria e accesso a internet per{' '}
                {region?.name}
              </caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Anno</th>
                  <th className="px-2 py-2 text-right font-medium">
                    Occup. 15–64
                  </th>
                  <th className="px-2 py-2 text-right font-medium">
                    Disocc. 15–74
                  </th>
                  <th className="px-2 py-2 text-right font-medium">
                    Terziaria 25–64
                  </th>
                  <th className="py-2 pl-2 text-right font-medium">
                    Internet famiglie
                  </th>
                </tr>
              </thead>
              <tbody>
                {laborDigitalPoints.map((point) => (
                  <tr
                    className="border-b border-border/60 last:border-0"
                    key={point.year}
                  >
                    <th className="py-2 pr-4 font-normal">{point.year}</th>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatPercent(point.employmentRate)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatPercent(point.unemploymentRate)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatPercent(point.tertiaryEducation)}
                    </td>
                    <td className="py-2 pl-2 text-right tabular-nums">
                      {formatPercent(point.internetAccess)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTab === 'education-levels' ? (
            <table className="w-full text-left">
              <caption className="sr-only">
                Livelli di istruzione 25–64 anni per {region?.name}
              </caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Anno</th>
                  <th className="px-2 py-2 text-right font-medium">ED0-2</th>
                  <th className="px-2 py-2 text-right font-medium">ED3_4</th>
                  <th className="py-2 pl-2 text-right font-medium">ED5-8</th>
                </tr>
              </thead>
              <tbody>
                {educationLevelPoints.map((point) => (
                  <tr
                    className="border-b border-border/60 last:border-0"
                    key={point.year}
                  >
                    <th className="py-2 pr-4 font-normal">{point.year}</th>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatPercent(point.ed0_2)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatPercent(point.ed3_4)}
                    </td>
                    <td className="py-2 pl-2 text-right tabular-nums">
                      {formatPercent(point.ed5_8)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left">
              <caption className="sr-only">
                Speranza di vita e popolazione residente per {region?.name}
              </caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Anno</th>
                  <th className="px-2 py-2 text-right font-medium">
                    Speranza di vita
                  </th>
                  <th className="py-2 pl-2 text-right font-medium">
                    Popolazione (1° gen)
                  </th>
                </tr>
              </thead>
              <tbody>
                {populationHealthPoints.map((point) => (
                  <tr
                    className="border-b border-border/60 last:border-0"
                    key={point.year}
                  >
                    <th className="py-2 pr-4 font-normal">{point.year}</th>
                    <td className="px-2 py-2 text-right tabular-nums">
                      {formatYears(point.lifeExpectancy)}
                    </td>
                    <td className="py-2 pl-2 text-right tabular-nums">
                      {formatPopulation(point.population)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </details>
      <p className="mt-3 text-xs text-muted-foreground">
        {activeTab === 'labor-digital'
          ? 'Il tasso di occupazione copre la fascia 15–64 anni, la disoccupazione copre 15–74 anni (non confrontabile direttamente come serie 15–64), l’istruzione terziaria copre 25–64 anni e l’accesso a internet ha come denominatore le famiglie.'
          : activeTab === 'education-levels'
            ? 'Sono mostrati i soli tre livelli ISCED 2011 non sovrapposti (ED0-2, ED3_4, ED5-8) sulla popolazione 25–64 anni. Gli aggregati o sottocategorie sovrapposti (ED3-8, ED34_44, ED35_45) sono esclusi per evitare doppi conteggi.'
            : 'Speranza di vita alla nascita (anni, disponibile fino al 2024) e popolazione totale al 1° gennaio (persone, fino al 2025) usano unità distinte e assi separati.'}
      </p>
    </>
  )

  return (
    <ZoomableChartPanel
      canZoom={
        activeTab === 'labor-digital'
          ? laborDigitalPoints.length > 1
          : activeTab === 'education-levels'
            ? educationLevelPoints.length > 1
            : populationHealthPoints.length > 1
      }
      description={description}
      footer={footer}
      hasObservations={hasObservations}
      hasSelection={hasSelection}
      headerExtra={headerExtra}
      resetZoomKey={`${activeTab}-${region?.id ?? ''}-${yearRange.from}-${yearRange.to}`}
      title={title}
    >
      {(chartSize) =>
        activeTab === 'labor-digital' ? (
          <ChartContainer
            aria-label={`Andamento di occupazione, disoccupazione, istruzione terziaria e internet in ${region?.name}, ${yearRange.from}–${yearRange.to}`}
            className="aspect-auto min-h-full min-w-full"
            config={laborDigitalConfig}
            role="group"
            style={{ width: chartSize, height: chartSize }}
          >
            <LineChart
              accessibilityLayer
              data={laborDigitalPoints}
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
                domain={[0, 100]}
                tickFormatter={(value: number) => `${value}%`}
                tickLine={false}
                tickMargin={8}
                width={48}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value: unknown) =>
                      typeof value === 'number'
                        ? `${percentFormat.format(value)}%`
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
                dataKey="employmentRate"
                dot={false}
                name="employmentRate"
                stroke="var(--color-employmentRate)"
                strokeWidth={2.5}
                type="linear"
              />
              <Line
                activeDot={{ r: 5 }}
                connectNulls={false}
                dataKey="unemploymentRate"
                dot={false}
                name="unemploymentRate"
                stroke="var(--color-unemploymentRate)"
                strokeWidth={2.5}
                type="linear"
              />
              <Line
                activeDot={{ r: 5 }}
                connectNulls={false}
                dataKey="tertiaryEducation"
                dot={false}
                name="tertiaryEducation"
                stroke="var(--color-tertiaryEducation)"
                strokeWidth={2.5}
                type="linear"
              />
              <Line
                activeDot={{ r: 5 }}
                connectNulls={false}
                dataKey="internetAccess"
                dot={false}
                name="internetAccess"
                stroke="var(--color-internetAccess)"
                strokeWidth={2.5}
                type="linear"
              />
            </LineChart>
          </ChartContainer>
        ) : activeTab === 'education-levels' ? (
          <ChartContainer
            aria-label={`Distribuzione dei livelli di istruzione 25–64 anni in ${region?.name}, ${yearRange.from}–${yearRange.to}`}
            className="aspect-auto min-h-full min-w-full"
            config={educationLevelsConfig}
            role="group"
            style={{ width: chartSize, height: chartSize }}
          >
            <BarChart
              accessibilityLayer
              data={educationLevelPoints}
              margin={{ top: 12, right: 24, bottom: 8, left: 8 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis
                dataKey="year"
                tickLine={false}
                tickMargin={10}
              />
              <YAxis
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(value: number) => `${value}%`}
                tickLine={false}
                tickMargin={8}
                width={48}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value: unknown) =>
                      typeof value === 'number'
                        ? `${percentFormat.format(value)}%`
                        : '—'
                    }
                    labelFormatter={(label: unknown) => `Anno ${String(label)}`}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="ed0_2"
                fill="var(--color-ed0_2)"
                name="ed0_2"
                stackId="isced"
              />
              <Bar
                dataKey="ed3_4"
                fill="var(--color-ed3_4)"
                name="ed3_4"
                stackId="isced"
              />
              <Bar
                dataKey="ed5_8"
                fill="var(--color-ed5_8)"
                name="ed5_8"
                radius={[4, 4, 0, 0]}
                stackId="isced"
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div
            className="flex min-h-full min-w-full flex-col gap-4"
            style={{ width: chartSize, height: chartSize }}
          >
            <ChartContainer
              aria-label={`Speranza di vita alla nascita in ${region?.name}, ${yearRange.from}–${yearRange.to}`}
              className="aspect-auto min-h-44 flex-1"
              config={lifeExpectancyConfig}
              role="group"
            >
              <LineChart
                accessibilityLayer
                data={populationHealthPoints}
                margin={{ top: 8, right: 24, bottom: 4, left: 8 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis
                  allowDecimals={false}
                  dataKey="year"
                  domain={[yearRange.from, yearRange.to]}
                  tickFormatter={(value: number) => String(value)}
                  tickLine={false}
                  tickMargin={8}
                  type="number"
                />
                <YAxis
                  axisLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(value: number) =>
                    `${percentFormat.format(value)}`
                  }
                  tickLine={false}
                  tickMargin={8}
                  width={48}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value: unknown) =>
                        typeof value === 'number'
                          ? `${percentFormat.format(value)} anni`
                          : '—'
                      }
                      labelFormatter={(label: unknown) =>
                        `Anno ${String(label)}`
                      }
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                  dataKey="lifeExpectancy"
                  dot={false}
                  name="lifeExpectancy"
                  stroke="var(--color-lifeExpectancy)"
                  strokeWidth={2.5}
                  type="linear"
                />
              </LineChart>
            </ChartContainer>

            <ChartContainer
              aria-label={`Popolazione residente in ${region?.name}, ${yearRange.from}–${yearRange.to}`}
              className="aspect-auto min-h-44 flex-1"
              config={populationConfig}
              role="group"
            >
              <LineChart
                accessibilityLayer
                data={populationHealthPoints}
                margin={{ top: 8, right: 24, bottom: 4, left: 8 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis
                  allowDecimals={false}
                  dataKey="year"
                  domain={[yearRange.from, yearRange.to]}
                  tickFormatter={(value: number) => String(value)}
                  tickLine={false}
                  tickMargin={8}
                  type="number"
                />
                <YAxis
                  axisLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(value: number) =>
                    compactPopulationFormat.format(value)
                  }
                  tickLine={false}
                  tickMargin={8}
                  width={56}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value: unknown) =>
                        typeof value === 'number'
                          ? `${populationFormat.format(value)} ab.`
                          : '—'
                      }
                      labelFormatter={(label: unknown) =>
                        `Anno ${String(label)}`
                      }
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                  dataKey="population"
                  dot={false}
                  name="population"
                  stroke="var(--color-population)"
                  strokeWidth={2.5}
                  type="linear"
                />
              </LineChart>
            </ChartContainer>
          </div>
        )
      }
    </ZoomableChartPanel>
  )
}

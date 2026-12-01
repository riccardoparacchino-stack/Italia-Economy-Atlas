import { useEffect, useLayoutEffect, useState } from 'react'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'
import type { EChartsOption } from 'echarts'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import { CanvasRenderer } from 'echarts/renderers'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  isNormalizedDataset,
  type Indicator,
  type NormalizedDataset,
} from '../../data/model'

echarts.use([
  LineChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
])

type IndicatorId = 'gdp' | 'employment' | 'unemployment'
type Theme = 'light' | 'dark'

interface DashboardIndicator {
  label: string
  indicator: Indicator
  regionalNote: string
}

const indicators: Record<IndicatorId, DashboardIndicator> = {
  gdp: {
    label: 'GDP per capita (Eurostat)',
    indicator: {
      id: 'gdp-per-capita-eurostat',
      name: 'GDP per capita (Eurostat, current market prices)',
      description:
        'Gross domestic product per inhabitant at current market prices; annual NUTS 2 estimates.',
      unit: 'euro per inhabitant',
      source: 'Eurostat',
      nativeFrequency: 'annual',
    },
    regionalNote:
      'Eurostat reports Italy and 21 NUTS 2 units. Trentino-Alto Adige is represented by ITH1 and ITH2 as separate units; no aggregation is applied.',
  },
  employment: {
    label: 'Employment rate',
    indicator: {
      id: 'employment-rate-15-64',
      name: 'Employment rate, ages 15–64',
      description:
        'Employment rate for the population aged 15–64; the selected national series is seasonally adjusted.',
      unit: 'percent',
      source: 'ISTAT',
      nativeFrequency: 'quarterly',
    },
    regionalNote:
      'No regional observations are shown. An official regional 15–64 rate has not been verified; values will not be inferred from counts.',
  },
  unemployment: {
    label: 'Unemployment rate',
    indicator: {
      id: 'unemployment-rate-15-64',
      name: 'Unemployment rate, ages 15–64',
      description:
        'Unemployment rate for the population aged 15–64; national and regional source series are distinct.',
      unit: 'percent',
      source: 'ISTAT',
      nativeFrequency: 'quarterly',
    },
    regionalNote:
      'No observations are loaded. The national series is seasonally adjusted and the regional series is not; they are not combined.',
  },
}

function isIndicatorId(value: string | null): value is IndicatorId {
  return value === 'gdp' || value === 'employment' || value === 'unemployment'
}

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem('italia-economy-atlas-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function DashboardPage() {
  const [selectedIndicatorId, setSelectedIndicatorId] =
    useState<IndicatorId>('gdp')
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [gdpDataset, setGdpDataset] = useState<NormalizedDataset | null>(null)
  const [gdpLoadError, setGdpLoadError] = useState<string | null>(null)
  const selectedIndicator = indicators[selectedIndicatorId]
  const isGdpPoc = selectedIndicatorId === 'gdp'
  const frequency =
    selectedIndicator.indicator.nativeFrequency === 'annual'
      ? 'Annual'
      : 'Quarterly'

  useEffect(() => {
    const controller = new AbortController()

    async function loadGdpDataset() {
      try {
        const response = await fetch('/data/gdp-per-capita-eurostat.json', {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`Dataset request failed: HTTP ${response.status}`)
        }

        const dataset: unknown = await response.json()
        if (
          !isNormalizedDataset(dataset) ||
          dataset.indicator.id !== indicators.gdp.indicator.id
        ) {
          throw new Error('The GDP dataset does not match the normalized model')
        }
        setGdpDataset(dataset)
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }
        setGdpLoadError(
          error instanceof Error ? error.message : 'Unknown dataset error',
        )
      }
    }

    void loadGdpDataset()
    return () => controller.abort()
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    window.localStorage.setItem('italia-economy-atlas-theme', theme)
  }, [theme])

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:py-12">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Official data · transparent limitations
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Italia Economy Atlas
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Explore Italian economic indicators with their source, frequency,
            and coverage clearly stated.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            aria-pressed={theme === 'dark'}
            onClick={() =>
              setTheme((currentTheme) =>
                currentTheme === 'dark' ? 'light' : 'dark',
              )
            }
            variant="outline"
          >
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </Button>
          <Badge
            className="w-fit"
            variant={isGdpPoc && gdpDataset ? 'secondary' : 'destructive'}
          >
            {isGdpPoc
              ? gdpDataset
                ? 'Eurostat GDP loaded'
                : gdpLoadError
                  ? 'Eurostat GDP unavailable'
                  : 'Loading Eurostat GDP'
              : 'Indicator data unavailable'}
          </Badge>
        </div>
      </header>

      <section
        aria-labelledby="indicator-selector-heading"
        className="space-y-3"
      >
        <div>
          <h2
            className="text-lg font-semibold tracking-tight"
            id="indicator-selector-heading"
          >
            Select an indicator
          </h2>
          <p className="text-sm text-muted-foreground">
            {selectedIndicator.indicator.description}
          </p>
        </div>
        <Tabs
          value={selectedIndicatorId}
          onValueChange={(value) => {
            if (isIndicatorId(value)) {
              setSelectedIndicatorId(value)
            }
          }}
        >
          <TabsList
            aria-label="Economic indicator"
            className="grid h-auto w-full grid-cols-3 sm:inline-grid sm:w-auto"
          >
            <TabsTrigger className="px-3 py-2" value="gdp">
              GDP
            </TabsTrigger>
            <TabsTrigger className="px-3 py-2" value="employment">
              Employment
            </TabsTrigger>
            <TabsTrigger className="px-3 py-2" value="unemployment">
              Unemployment
            </TabsTrigger>
          </TabsList>
          <TabsContent className="pt-6" value={selectedIndicatorId}>
            <DashboardSections
              frequency={frequency}
              gdpDataset={isGdpPoc ? gdpDataset : null}
              gdpLoadError={isGdpPoc ? gdpLoadError : null}
              isGdpPoc={isGdpPoc}
              selectedIndicator={selectedIndicator}
              theme={theme}
            />
          </TabsContent>
        </Tabs>
      </section>
    </main>
  )
}

function DashboardSections({
  frequency,
  gdpDataset,
  gdpLoadError,
  isGdpPoc,
  selectedIndicator,
  theme,
}: {
  frequency: string
  gdpDataset: NormalizedDataset | null
  gdpLoadError: string | null
  isGdpPoc: boolean
  selectedIndicator: DashboardIndicator
  theme: Theme
}) {
  const nationalObservations =
    gdpDataset?.observations
      .filter((observation) => observation.territoryId === 'IT')
      .sort((a, b) => b.period.localeCompare(a.period)) ?? []
  const nationalLatest = nationalObservations[0]
  const nationalPrevious = nationalObservations[1]
  const earliestPeriod = gdpDataset
    ? [...new Set(gdpDataset.observations.map((observation) => observation.period))]
        .sort()[0]
    : null
  const latestChange =
    nationalLatest && nationalPrevious
      ? ((nationalLatest.value / nationalPrevious.value - 1) * 100).toFixed(1)
      : null
  const kpis = [
    {
      label: 'Latest value',
      value:
        isGdpPoc && nationalLatest
          ? formatNumber(nationalLatest.value)
          : isGdpPoc && !gdpLoadError
            ? 'Loading'
            : '—',
      detail: isGdpPoc
        ? `Italy · ${selectedIndicator.indicator.unit}`
        : `Unit: ${selectedIndicator.indicator.unit}`,
    },
    {
      label: 'Latest period',
      value: isGdpPoc && nationalLatest ? nationalLatest.period : 'Unavailable',
      detail: isGdpPoc
        ? 'Latest period available in the Eurostat dataset.'
        : `Expected frequency: ${frequency.toLowerCase()}`,
    },
    {
      label: 'Change from prior period',
      value: isGdpPoc && latestChange ? `${latestChange}%` : '—',
      detail: isGdpPoc
        ? `Nominal change from ${nationalPrevious?.period ?? 'the prior period'}; not volume-adjusted.`
        : 'Not calculated without verified observations.',
    },
  ]
  const chartOption = gdpDataset
    ? createGdpChartOption(gdpDataset, theme)
    : null

  return (
    <div className="space-y-8">
      <section aria-labelledby="kpi-heading" className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight" id="kpi-heading">
            Key indicators
          </h2>
          <p className="text-sm text-muted-foreground">
            {isGdpPoc
              ? gdpDataset
                ? 'Eurostat observations are loaded for Italy and 21 NUTS 2 units.'
                : gdpLoadError
                  ? `The normalized Eurostat dataset could not be loaded: ${gdpLoadError}`
                  : 'Loading the normalized Eurostat GDP dataset.'
              : 'ISTAT data is not loaded for this indicator. No observations or production values are displayed.'}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kpis.map((kpi) => (
            <Card key={kpi.label}>
              <CardHeader>
                <CardTitle>
                  <h3 className="text-sm font-medium">{kpi.label}</h3>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-2xl font-semibold tracking-tight">
                  {kpi.value}
                </p>
                <p className="text-sm text-muted-foreground">{kpi.detail}</p>
                <Badge variant="secondary">
                  {isGdpPoc && gdpDataset ? 'Verified source' : 'Unavailable'}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="regional-heading" className="space-y-4">
          <div>
            <h2
              className="text-xl font-semibold tracking-tight"
              id="regional-heading"
            >
              Regional comparison
            </h2>
            <p className="text-sm text-muted-foreground">
              {isGdpPoc && gdpDataset
                ? 'Select territories in the chart legend to compare their historical series.'
                : 'Territory-level values are withheld until verified observations are available.'}
            </p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>
                <h3 className="text-base font-medium">
                  {isGdpPoc ? 'Territorial coverage' : 'No regional data'}
                </h3>
              </CardTitle>
              <CardDescription>
                {selectedIndicator.regionalNote}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">
                {isGdpPoc && gdpDataset
                  ? `${gdpDataset.territories.filter((territory) => territory.level !== 'country').length} territories`
                  : 'No observations'}
              </Badge>
            </CardContent>
          </Card>
        </section>

        <section aria-labelledby="trend-heading" className="space-y-4">
          <div>
            <h2
              className="text-xl font-semibold tracking-tight"
              id="trend-heading"
            >
              Historical trend
            </h2>
            <p className="text-sm text-muted-foreground">
              {isGdpPoc && gdpDataset
                ? `Annual observations from ${earliestPeriod ?? 'the earliest available period'} to ${nationalLatest?.period ?? 'the latest available period'}`
                : 'A chart will appear only after verified historical data is loaded.'}
            </p>
          </div>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>
                <h3 className="text-base font-medium">
                  {isGdpPoc && gdpDataset
                    ? 'Regional GDP per inhabitant'
                    : 'Trend unavailable'}
                </h3>
              </CardTitle>
              <CardDescription>
                {isGdpPoc && gdpDataset
                  ? 'Current-market-price estimates, euro per inhabitant. Use the legend to compare territories.'
                  : gdpLoadError && isGdpPoc
                    ? gdpLoadError
                    : `No verified time series is available for ${selectedIndicator.indicator.name.toLowerCase()}.`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chartOption ? (
                <ReactEChartsCore
                  aria-label={`Regional GDP per inhabitant from ${earliestPeriod ?? 'the earliest available period'} to ${nationalLatest?.period ?? 'the latest available period'}`}
                  echarts={echarts}
                  option={chartOption}
                  style={{ height: 420, width: '100%' }}
                />
              ) : (
                <Badge variant="secondary">
                  {gdpLoadError && isGdpPoc ? 'Dataset unavailable' : 'No observations'}
                </Badge>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      <section aria-labelledby="source-heading" className="space-y-4">
        <div>
          <h2
            className="text-xl font-semibold tracking-tight"
            id="source-heading"
          >
            Source and update
          </h2>
          <p className="text-sm text-muted-foreground">
            {gdpDataset
              ? 'Source, publication edition, retrieval date, and limitations.'
              : 'No dataset has been retrieved for this indicator.'}
          </p>
        </div>
        <Card>
          <CardContent className="space-y-4 pt-5">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetadataItem
                label="Source"
                value={
                  gdpDataset?.metadata.source ??
                  selectedIndicator.indicator.source
                }
              />
              <MetadataItem
                label="Indicator"
                value={selectedIndicator.indicator.name}
              />
              <MetadataItem
                label={gdpDataset ? 'Source edition' : 'Last successful update'}
                value={gdpDataset?.metadata.edition ?? 'Not available'}
              />
              <div className="space-y-1">
                <dt className="text-sm text-muted-foreground">
                  {gdpDataset ? 'Retrieved' : 'Latest source check'}
                </dt>
                <dd className="font-medium">
                  {gdpDataset ? (
                    <time dateTime={gdpDataset.metadata.retrievedAt}>
                      {gdpDataset.metadata.retrievedAt}
                    </time>
                  ) : (
                    'Not available'
                  )}
                </dd>
              </div>
            </dl>
            {gdpDataset ? (
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  <a
                    className="underline underline-offset-4"
                    href={gdpDataset.metadata.sourceUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open the Eurostat Statistics API query
                  </a>
                  {' · '}
                  <a
                    className="underline underline-offset-4"
                    href="https://ec.europa.eu/eurostat/databrowser/view/nama_10r_2gdp/default/table"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Eurostat dataset documentation
                  </a>
                </p>
                {gdpDataset.metadata.methodologicalNotes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No dataset has been retrieved for this indicator.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function createGdpChartOption(
  dataset: NormalizedDataset,
  theme: Theme,
): EChartsOption {
  const territories = dataset.territories.filter(
    (territory) => territory.level !== 'country',
  )
  const periods = [
    ...new Set(dataset.observations.map((observation) => observation.period)),
  ].sort()
  const values = new Map(
    dataset.observations.map((observation) => [
      `${observation.territoryId}:${observation.period}`,
      observation.value,
    ]),
  )
  const selected = Object.fromEntries(
    territories.map((territory) => [
      territory.name,
      territory.id === 'ITC1' || territory.id === 'ITC4',
    ]),
  )

  return {
    textStyle: {
      color: theme === 'dark' ? '#e5e7eb' : '#374151',
    },
    tooltip: { trigger: 'axis' },
    legend: {
      type: 'scroll',
      top: 0,
      selected,
    },
    grid: { left: 64, right: 24, top: 56, bottom: 40 },
    xAxis: {
      type: 'category',
      name: 'Year',
      data: periods,
    },
    yAxis: {
      type: 'value',
      name: 'Euro / inhabitant',
    },
    series: territories.map((territory) => ({
      name: territory.name,
      type: 'line',
      data: periods.map(
        (period) => values.get(`${territory.id}:${period}`) ?? null,
      ),
      showSymbol: true,
    })),
  }
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-GB', {
    maximumFractionDigits: 2,
  }).format(value)
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

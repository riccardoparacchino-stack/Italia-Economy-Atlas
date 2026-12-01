import { useLayoutEffect, useState } from 'react'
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
import type { Indicator } from '../../data/model'

type IndicatorId = 'gdp' | 'employment' | 'unemployment'
type Theme = 'light' | 'dark'

interface DashboardIndicator {
  label: string
  indicator: Indicator
  regionalNote: string
}

const indicators: Record<IndicatorId, DashboardIndicator> = {
  gdp: {
    label: 'GDP per capita',
    indicator: {
      id: 'gdp-per-capita-real-2020',
      name: 'GDP per capita',
      description: 'Gross domestic product per inhabitant, chain-linked to 2020.',
      unit: 'euro per inhabitant',
      source: 'ISTAT',
      nativeFrequency: 'annual',
    },
    regionalNote:
      'No observations are loaded. The recorded source has 21 territorial units, including Bolzano and Trento separately; current source coverage has not been reverified.',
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
  const selectedIndicator = indicators[selectedIndicatorId]
  const frequency =
    selectedIndicator.indicator.nativeFrequency === 'annual'
      ? 'Annual'
      : 'Quarterly'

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
          <Badge className="w-fit" variant="destructive">
            ISTAT unavailable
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
              selectedIndicator={selectedIndicator}
            />
          </TabsContent>
        </Tabs>
      </section>
    </main>
  )
}

function DashboardSections({
  frequency,
  selectedIndicator,
}: {
  frequency: string
  selectedIndicator: DashboardIndicator
}) {
  const kpis = [
    {
      label: 'Latest value',
      value: '—',
      detail: `Unit: ${selectedIndicator.indicator.unit}`,
    },
    {
      label: 'Latest period',
      value: 'Unavailable',
      detail: `Expected frequency: ${frequency.toLowerCase()}`,
    },
    {
      label: 'Change from prior period',
      value: '—',
      detail: 'Not calculated without verified observations.',
    },
  ]

  return (
    <div className="space-y-8">
      <section aria-labelledby="kpi-heading" className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight" id="kpi-heading">
            Key indicators
          </h2>
          <p className="text-sm text-muted-foreground">
            ISTAT data is currently unavailable. No observations or production
            values are displayed.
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
                <Badge variant="secondary">Unavailable</Badge>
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
              Territory-level values are withheld until verified observations
              are available.
            </p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>
                <h3 className="text-base font-medium">No regional data</h3>
              </CardTitle>
              <CardDescription>{selectedIndicator.regionalNote}</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">No observations</Badge>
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
              A chart will appear only after verified historical data is loaded.
            </p>
          </div>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>
                <h3 className="text-base font-medium">Trend unavailable</h3>
              </CardTitle>
              <CardDescription>
                No verified time series is available for{' '}
                {selectedIndicator.indicator.name.toLowerCase()}. No chart or
                sample values are displayed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="secondary">No observations</Badge>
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
            Provenance is shown separately from the unavailable data values.
          </p>
        </div>
        <Card>
          <CardContent className="space-y-4 pt-5">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetadataItem
                label="Source"
                value={selectedIndicator.indicator.source}
              />
              <MetadataItem
                label="Indicator"
                value={selectedIndicator.indicator.name}
              />
              <MetadataItem
                label="Last successful update"
                value="Not available"
              />
              <div className="space-y-1">
                <dt className="text-sm text-muted-foreground">
                  Latest source check
                </dt>
                <dd className="font-medium">
                  <time dateTime="2026-12-01">1 December 2026</time>
                </dd>
              </div>
            </dl>
            <p className="text-sm text-muted-foreground">
              No dataset has been retrieved. The latest ISTAT verification
              attempt could not access the source endpoints.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

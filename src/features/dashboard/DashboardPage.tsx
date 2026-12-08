import { useEffect, useMemo, useState } from 'react'
import { useTheme } from 'next-themes'
import * as echarts from 'echarts/core'
import { BarChart, LineChart, MapChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components'
import type { EChartsOption } from 'echarts'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import { CanvasRenderer } from 'echarts/renderers'
import { ArrowCounterClockwise, DownloadSimple, MapPin } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  isNormalizedDataset,
  type NormalizedDataset,
  type Territory,
} from '@/data/model'

echarts.use([
  BarChart,
  LineChart,
  MapChart,
  GridComponent,
  TooltipComponent,
  VisualMapComponent,
  CanvasRenderer,
])

const mapName = 'eu27-nuts1-2024'
const mapPath = new URL('maps/eu27-nuts1-2024.geojson', document.baseURI).toString()

const indicators = {
  income: {
    label: 'Household disposable income',
    path: 'data/household-disposable-income-per-capita-eurostat-eu-nuts1.json',
    id: 'household-disposable-income-per-capita-eurostat-eu-nuts1',
    unitLabel: 'per inhabitant',
  },
  compensation: {
    label: 'Compensation per employee',
    path: 'data/compensation-per-employee-eurostat-eu-nuts1.json',
    id: 'compensation-per-employee-eurostat-eu-nuts1',
    unitLabel: 'per employee',
  },
} as const

type IndicatorKey = keyof typeof indicators
type DashboardData = Record<IndicatorKey, NormalizedDataset>
type RegionValue = { territory: Territory; value: number }

const euroFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const compactEuroFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

function getChartColor(token: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim()
}

function getObservation(
  dataset: NormalizedDataset,
  territoryId: string,
  year: number,
) {
  return dataset.observations.find(
    (observation) =>
      observation.territoryId === territoryId &&
      observation.period === String(year),
  )?.value
}

function formatEuro(value: number | undefined) {
  return value === undefined ? '—' : euroFormat.format(value)
}

function toCsvCell(value: string | number) {
  return '"' + String(value).replaceAll('"', '""') + '"'
}

function downloadCsv(
  dataset: NormalizedDataset,
  year: number,
  indicatorLabel: string,
) {
  const territories = new Map(
    dataset.territories.map((territory) => [territory.id, territory.name]),
  )
  const rows = dataset.observations
    .filter((observation) => observation.period === String(year))
    .sort((a, b) => a.territoryId.localeCompare(b.territoryId))
  const content = [
    ['Indicator', 'NUTS 1 code', 'Macroregion', 'Year', 'Value', 'Unit', 'Source'],
    ...rows.map((row) => [
      indicatorLabel,
      row.territoryId,
      territories.get(row.territoryId) ?? row.territoryId,
      row.period,
      row.value,
      dataset.indicator.unit,
      dataset.metadata.source,
    ]),
  ]
    .map((row) => row.map(toCsvCell).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(
    new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `eu-nuts1-${indicatorLabel.toLowerCase().replaceAll(' ', '-')}-${year}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

function ChartLoading({ label }: { label: string }) {
  return (
    <div
      aria-label={label}
      className="flex h-80 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground"
      role="status"
    >
      Loading {label.toLowerCase()}…
    </div>
  )
}

export function DashboardPage() {
  const { resolvedTheme } = useTheme()
  const [datasets, setDatasets] = useState<DashboardData | null>(null)
  const [selectedIndicator, setSelectedIndicator] =
    useState<IndicatorKey>('income')
  const [selectedYear, setSelectedYear] = useState(2023)
  const [selectedTerritoryId, setSelectedTerritoryId] = useState('ITC')
  const [mapLoaded, setMapLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      try {
        const [incomeResponse, compensationResponse, mapResponse] =
          await Promise.all([
            fetch(new URL(indicators.income.path, document.baseURI), {
              signal: controller.signal,
            }),
            fetch(new URL(indicators.compensation.path, document.baseURI), {
              signal: controller.signal,
            }),
            fetch(mapPath, { signal: controller.signal }),
          ])

        if (!incomeResponse.ok || !compensationResponse.ok || !mapResponse.ok) {
          throw new Error('European dashboard assets could not be loaded')
        }

        const [incomePayload, compensationPayload, mapGeoJson] =
          await Promise.all([
            incomeResponse.json() as Promise<unknown>,
            compensationResponse.json() as Promise<unknown>,
            mapResponse.text(),
          ])

        if (
          !isNormalizedDataset(incomePayload) ||
          incomePayload.indicator.id !== indicators.income.id ||
          !isNormalizedDataset(compensationPayload) ||
          compensationPayload.indicator.id !== indicators.compensation.id
        ) {
          throw new Error('The European datasets do not match the expected model')
        }

        echarts.registerMap(mapName, mapGeoJson)
        setDatasets({ income: incomePayload, compensation: compensationPayload })
        setMapLoaded(true)
        setLoadError(null)
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error ? error.message : 'Unknown dashboard error',
        )
      }
    }

    void loadDashboard()
    return () => controller.abort()
  }, [])

  const dataset = datasets?.[selectedIndicator]
  const indicator = indicators[selectedIndicator]
  const territories = dataset?.territories ?? []
  const territoryById = useMemo(
    () => new Map(territories.map((territory) => [territory.id, territory])),
    [territories],
  )
  const availableYears = useMemo(() => {
    if (!dataset) return []
    return Array.from(
      new Set(dataset.observations.map((observation) => Number(observation.period))),
    ).sort((a, b) => a - b)
  }, [dataset])

  useEffect(() => {
    if (!availableYears.length) return
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[availableYears.length - 1])
    }
  }, [availableYears, selectedYear])

  const values = useMemo<RegionValue[]>(() => {
    if (!dataset) return []
    return territories.flatMap((territory) => {
      const value = getObservation(dataset, territory.id, selectedYear)
      return value === undefined ? [] : [{ territory, value }]
    })
  }, [dataset, selectedYear, territories])

  const sortedValues = useMemo(
    () => [...values].sort((a, b) => b.value - a.value),
    [values],
  )
  const selectedTerritory = territoryById.get(selectedTerritoryId)
  const selectedTerritoryValue = dataset
    ? getObservation(dataset, selectedTerritoryId, selectedYear)
    : undefined
  const selectedTerritoryHistory = useMemo(() => {
    if (!dataset) return []
    return Array.from(
      new Set(dataset.observations.map((observation) => Number(observation.period))),
    ).sort((a, b) => a - b)
  }, [dataset])
  const maximum = sortedValues[0]
  const minimum = sortedValues.at(-1)
  const coverage = `${values.length} / ${territories.length}`
  void resolvedTheme
  const foreground = getChartColor('--muted-foreground')
  const border = getChartColor('--border')
  const mapColor = getChartColor('--chart-3')
  const selectedColor = getChartColor('--chart-1')

  if (!datasets || !dataset) {
    return (
      <div className="mx-auto w-full max-w-[1800px] space-y-6 p-4 md:p-6 lg:p-8">
        <div>
          <p className="text-sm font-medium text-muted-foreground">European indicators · EU27</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">European economy</h1>
        </div>
        {loadError ? (
          <Card role="alert">
            <CardHeader>
              <CardTitle>European data could not be loaded</CardTitle>
              <CardDescription>{loadError}</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <ChartLoading label="European data and map" />
        )}
      </div>
    )
  }

  const mapOption: EChartsOption = {
    animationDuration: 250,
    tooltip: {
      trigger: 'item',
      valueFormatter: (value) => formatEuro(Number(value)),
    },
    visualMap: {
      type: 'continuous',
      min: Math.min(...values.map((row) => row.value)),
      max: Math.max(...values.map((row) => row.value)),
      left: 'center',
      bottom: 0,
      orient: 'horizontal',
      calculable: true,
      textStyle: { color: foreground },
      inRange: { color: [getChartColor('--chart-8'), mapColor] },
      outOfRange: { color: getChartColor('--muted') },
    },
    series: [
      {
        name: indicator.label,
        type: 'map',
        map: mapName,
        nameProperty: 'NUTS_ID',
        roam: true,
        data: territories.flatMap((territory) => {
          const value = getObservation(dataset, territory.id, selectedYear)
          return value === undefined
            ? []
            : [{ name: territory.id, value }]
        }),
        itemStyle: {
          areaColor: getChartColor('--muted'),
          borderColor: getChartColor('--background'),
          borderWidth: 0.8,
        },
        emphasis: { itemStyle: { borderColor: foreground, borderWidth: 1.5 } },
        select: {
          itemStyle: { borderColor: selectedColor, borderWidth: 2 },
        },
        selectedMode: 'single',
      },
    ],
  }

  const rankingRows = [
    ...sortedValues.slice(0, 10),
    ...sortedValues.slice(-10).reverse(),
  ]
  const rankingOption: EChartsOption = {
    animationDuration: 250,
    grid: { top: 8, right: 24, bottom: 24, left: 36 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value) => formatEuro(Number(value)),
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        color: foreground,
        formatter: (value: number) => compactEuroFormat.format(value),
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: rankingRows.map((row) => row.territory.id),
      axisLabel: {
        color: foreground,
        formatter: (id: string) => territoryById.get(id)?.name ?? id,
        width: 140,
        overflow: 'truncate',
      },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: rankingRows.map((row) => ({
          name: row.territory.id,
          value: row.value,
          itemStyle: {
            color:
              row.territory.id === selectedTerritoryId ? selectedColor : mapColor,
            borderRadius: [0, 4, 4, 0],
          },
        })),
        barMaxWidth: 14,
        emphasis: { focus: 'self' },
      },
    ],
  }

  const historyOption: EChartsOption = {
    animationDuration: 250,
    color: [selectedColor],
    grid: { top: 16, right: 20, bottom: 36, left: 72 },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatEuro(Number(value)),
    },
    xAxis: {
      type: 'category',
      data: selectedTerritoryHistory.map(String),
      boundaryGap: false,
      axisLabel: { color: foreground },
      axisLine: { lineStyle: { color: border } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: {
        color: foreground,
        formatter: (value: number) => compactEuroFormat.format(value),
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    },
    series: [
      {
        name: selectedTerritory?.name ?? 'Macroregion',
        type: 'line',
        showSymbol: false,
        connectNulls: false,
        lineStyle: { width: 2.5 },
        data: selectedTerritoryHistory.map(
          (year) => getObservation(dataset, selectedTerritoryId, year) ?? null,
        ),
      },
    ],
  }

  const rankingEvents = {
    click: (params: { name?: string }) => {
      if (params.name) setSelectedTerritoryId(params.name)
    },
  }
  const mapEvents = {
    click: (params: { name?: string }) => {
      if (!params.name || !territoryById.has(params.name)) return
      setSelectedTerritoryId(params.name)
    },
  }

  function resetView() {
    setSelectedIndicator('income')
    setSelectedYear(2023)
    setSelectedTerritoryId('ITC')
  }

  return (
    <div className="mx-auto w-full max-w-[1800px] space-y-6 p-4 md:p-6 lg:p-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Economic indicators · EU27</p>
          <h1 className="text-3xl font-semibold tracking-tight">European economy</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>Eurostat · NUTS 1 macroregions</span>
            <span aria-hidden="true">·</span>
            <Badge variant="outline">NUTS 2024</Badge>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{indicator.label}</Badge>
          <Badge variant="outline">Annual · {dataset.indicator.unit}</Badge>
        </div>
      </section>

      <Card className="overflow-visible">
        <CardContent className="grid gap-4 pt-5 sm:grid-cols-[minmax(240px,1fr)_180px_auto] sm:items-end">
          <div className="min-w-0 space-y-2">
            <label className="text-sm font-medium" htmlFor="indicator-select">Indicator</label>
            <Select
              value={selectedIndicator}
              onValueChange={(value) =>
                setSelectedIndicator(value === 'compensation' ? 'compensation' : 'income')
              }
            >
              <SelectTrigger id="indicator-select" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Household disposable income</SelectItem>
                <SelectItem value="compensation">Compensation per employee</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0 space-y-2">
            <label className="text-sm font-medium" htmlFor="year-select">Year</label>
            <Select
              value={String(selectedYear)}
              onValueChange={(value) => value && setSelectedYear(Number(value))}
            >
              <SelectTrigger id="year-select" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map((year) => (
                  <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={resetView} variant="outline">
            <ArrowCounterClockwise aria-hidden="true" />
            Reset
          </Button>
        </CardContent>
      </Card>

      <section aria-label="Selected indicator summary" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Highest · {selectedYear}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatEuro(maximum?.value)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {maximum?.territory.name ?? 'No observation'}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Lowest · {selectedYear}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatEuro(minimum?.value)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {minimum?.territory.name ?? 'No observation'}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Data coverage · {selectedYear}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{coverage}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            EU27 NUTS 1 macroregions with an observation
          </CardContent>
        </Card>
      </section>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Economic map · {selectedYear}</CardTitle>
          <CardDescription>
            Select a macroregion to see its historical series. Zoom and pan are available on the map.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">{selectedTerritory?.name ?? 'Select a macroregion'}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          {mapLoaded ? (
            <div
              aria-label={`${indicator.label} by EU27 NUTS 1 macroregion in ${selectedYear}`}
              className="h-[420px] w-full sm:h-[520px] lg:h-[620px]"
              role="img"
            >
              <ReactEChartsCore
                echarts={echarts}
                option={mapOption}
                onEvents={mapEvents}
                notMerge
                lazyUpdate
                style={{ height: '100%', width: '100%' }}
              />
            </div>
          ) : (
            <ChartLoading label="European map" />
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Nominal euro values are not adjusted for differences in price levels. Territories without an observation are shown without a value.
          </p>
        </CardContent>
      </Card>

      <section aria-label="Regional comparisons" className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Highest and lowest values · {selectedYear}</CardTitle>
            <CardDescription>Top 10 and bottom 10 macroregions with available observations.</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              aria-label={`${indicator.label} ranking for the highest and lowest 10 EU macroregions in ${selectedYear}`}
              className="h-[500px] w-full"
              role="img"
            >
              <ReactEChartsCore
                echarts={echarts}
                option={rankingOption}
                onEvents={rankingEvents}
                notMerge
                lazyUpdate
                style={{ height: '100%', width: '100%' }}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>{selectedTerritory?.name ?? 'Macroregion trend'}</CardTitle>
            <CardDescription>
              {indicator.label} over time · {indicator.unitLabel}. Select a different region on the map or in the table.
            </CardDescription>
            <CardAction>
              <Badge variant="secondary">
                <MapPin aria-hidden="true" />
                {selectedTerritoryId}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {selectedTerritoryValue === undefined ? (
              <div className="flex h-[500px] items-center justify-center rounded-xl border border-dashed px-6 text-center text-sm text-muted-foreground">
                No value is available for this macroregion in {selectedYear}. Choose another year or territory.
              </div>
            ) : (
              <>
                <p className="mb-2 text-2xl font-semibold tabular-nums">{formatEuro(selectedTerritoryValue)}</p>
                <div
                  aria-label={`${indicator.label} over time for ${selectedTerritory?.name ?? selectedTerritoryId}`}
                  className="h-[440px] w-full"
                  role="img"
                >
                  <ReactEChartsCore
                    echarts={echarts}
                    option={historyOption}
                    notMerge
                    lazyUpdate
                    style={{ height: '100%', width: '100%' }}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Macroregional data · {selectedYear}</CardTitle>
          <CardDescription>
            Available observations in descending order. Select a row to update the map selection and historical trend.
          </CardDescription>
          <CardAction>
            <Button
              onClick={() => downloadCsv(dataset, selectedYear, indicator.label)}
              size="sm"
              variant="outline"
            >
              <DownloadSimple aria-hidden="true" />
              Export CSV
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="max-h-[560px] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead className="w-20">Code</TableHead>
                  <TableHead>EU27 macroregion</TableHead>
                  <TableHead className="text-right">{indicator.label}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedValues.map(({ territory, value }) => (
                  <TableRow
                    key={territory.id}
                    data-state={territory.id === selectedTerritoryId ? 'selected' : undefined}
                  >
                    <TableCell className="font-mono text-xs">{territory.id}</TableCell>
                    <TableCell>
                      <button
                        aria-pressed={territory.id === selectedTerritoryId}
                        className="rounded-sm text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setSelectedTerritoryId(territory.id)}
                        type="button"
                      >
                        {territory.name}
                      </button>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatEuro(value)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <details className="rounded-xl border border-border px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium">Source and methodology</summary>
        <div className="mt-3 space-y-2 text-muted-foreground">
          <p>Source: {dataset.metadata.source}. Eurostat dataset update timestamp: {dataset.metadata.sourceVersion ?? 'not supplied'}.</p>
          <p>{dataset.metadata.methodologicalNotes.find((note) => note.startsWith('Latest common-complete year:'))}</p>
          {selectedIndicator === 'income' ? (
            <p>Disposable household income is a territorial household benchmark, not an individual wage.</p>
          ) : (
            <p>Compensation per employee includes employer social contributions; it is not take-home pay or an individual gross salary.</p>
          )}
          <p>The map uses the official Eurostat GISCO NUTS 2024 boundaries. Summary values are not weighted national or EU averages.</p>
        </div>
      </details>
    </div>
  )
}

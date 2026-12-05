import { useEffect, useMemo, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'
import type { EChartsOption } from 'echarts'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import { CanvasRenderer } from 'echarts/renderers'
import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowUp,
  ArrowsDownUp,
  DownloadSimple,
} from '@phosphor-icons/react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { Label } from '@/components/ui/label'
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
  GridComponent,
  LegendComponent,
  TooltipComponent,
  CanvasRenderer,
])

const defaultTerritoryIds = ['IT', 'ITC1', 'ITC4']
const dataPath = new URL(
  'data/gdp-per-capita-eurostat.json',
  document.baseURI,
).toString()
const euroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const numberFormat = new Intl.NumberFormat('it-IT', {
  maximumFractionDigits: 1,
})

type SortKey = 'name' | 'value'
type SortDirection = 'ascending' | 'descending'

function formatEuro(value: number | null | undefined) {
  return value === null || value === undefined ? '—' : euroFormat.format(value)
}

function formatCompactEuro(value: number) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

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

function toCsvCell(value: string | number) {
  const text = String(value)
  return '"' + text.replaceAll('"', '""') + '"'
}

function downloadCsv(
  dataset: NormalizedDataset,
  territoryIds: string[],
  startYear: number,
  endYear: number,
) {
  const territories = new Map(
    dataset.territories.map((territory) => [territory.id, territory.name]),
  )
  const rows = dataset.observations
    .filter((observation) => {
      const year = Number(observation.period)
      return (
        territoryIds.includes(observation.territoryId) &&
        year >= startYear &&
        year <= endYear
      )
    })
    .sort(
      (a, b) =>
        a.territoryId.localeCompare(b.territoryId) ||
        a.period.localeCompare(b.period),
    )

  const content = [
    ['Territory', 'Year', 'GDP per capita', 'Unit', 'Source'],
    ...rows.map((row) => [
      territories.get(row.territoryId) ?? row.territoryId,
      row.period,
      row.value,
      dataset.indicator.unit,
      dataset.metadata.source,
    ]),
  ]
    .map((row) => row.map(toCsvCell).join(','))
    .join('\r\n')
  const blob = new Blob(['\ufeff' + content], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'italia-gdp-per-capita-' + startYear + '-' + endYear + '.csv'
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
      Loading chart…
    </div>
  )
}

function SortButton({
  label,
  active,
  direction,
  onClick,
}: {
  label: string
  active: boolean
  direction: SortDirection
  onClick: () => void
}) {
  const Icon = active
    ? direction === 'ascending'
      ? ArrowUp
      : ArrowDown
    : ArrowsDownUp

  return (
    <button
      aria-label={'Sort by ' + label.toLowerCase()}
      className="inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={onClick}
      type="button"
    >
      {label}
      <Icon aria-hidden="true" className="size-3.5 text-muted-foreground" />
    </button>
  )
}

export function DashboardPage() {
  const [dataset, setDataset] = useState<NormalizedDataset | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedTerritoryIds, setSelectedTerritoryIds] =
    useState<string[]>(defaultTerritoryIds)
  const [startYear, setStartYear] = useState(2000)
  const [endYear, setEndYear] = useState(2024)
  const [sortKey, setSortKey] = useState<SortKey>('value')
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('descending')

  useEffect(() => {
    const controller = new AbortController()

    async function loadDataset() {
      try {
        const response = await fetch(dataPath, { signal: controller.signal })
        if (!response.ok) {
          throw new Error('Dataset request failed: HTTP ' + response.status)
        }
        const payload: unknown = await response.json()
        if (
          !isNormalizedDataset(payload) ||
          payload.indicator.id !== 'gdp-per-capita-eurostat'
        ) {
          throw new Error('The GDP dataset does not match the expected model')
        }
        setDataset(payload)
        setLoadError(null)
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error ? error.message : 'Unknown dataset error',
        )
      }
    }

    void loadDataset()
    return () => controller.abort()
  }, [])

  const years = useMemo(() => {
    if (!dataset) return []
    return Array.from(
      new Set(dataset.observations.map((observation) => Number(observation.period))),
    ).sort((a, b) => a - b)
  }, [dataset])

  const territories = useMemo(() => {
    if (!dataset) return []
    return [...dataset.territories].sort((a, b) => {
      if (a.level === 'country') return -1
      if (b.level === 'country') return 1
      return a.name.localeCompare(b.name, 'it')
    })
  }, [dataset])

  const territoryById = useMemo(
    () => new Map(territories.map((territory) => [territory.id, territory])),
    [territories],
  )

  const selectedYearList = useMemo(
    () => years.filter((year) => year >= startYear && year <= endYear),
    [years, startYear, endYear],
  )

  const yearRows = useMemo(() => {
    if (!dataset) return []
    return territories
      .filter((territory) => territory.level !== 'country')
      .map((territory) => ({
        territory,
        value: getObservation(dataset, territory.id, endYear),
      }))
      .filter((row): row is { territory: Territory; value: number } =>
        row.value !== undefined,
      )
  }, [dataset, endYear, territories])

  const sortedRows = useMemo(() => {
    return [...yearRows].sort((a, b) => {
      const comparison =
        sortKey === 'name'
          ? a.territory.name.localeCompare(b.territory.name, 'it')
          : a.value - b.value
      return sortDirection === 'ascending' ? comparison : -comparison
    })
  }, [yearRows, sortKey, sortDirection])

  const nationalValue = dataset
    ? getObservation(dataset, 'IT', endYear)
    : undefined
  const nationalPreviousValue = dataset
    ? getObservation(dataset, 'IT', endYear - 1)
    : undefined
  const annualChange =
    nationalValue !== undefined &&
    nationalPreviousValue !== undefined &&
    nationalPreviousValue !== 0
      ? ((nationalValue - nationalPreviousValue) / nationalPreviousValue) * 100
      : undefined
  const territoryValues = yearRows.map((row) => row.value)
  const territorialSpread = territoryValues.length
    ? Math.max(...territoryValues) - Math.min(...territoryValues)
    : undefined
  const dateRetrieved = dataset
    ? new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
      }).format(new Date(dataset.metadata.retrievedAt))
    : null

  const palette = Array.from({ length: 12 }, (_, index) =>
    getChartColor('--chart-' + (index + 1)),
  )
  const foreground = getChartColor('--muted-foreground')
  const border = getChartColor('--border')

  const lineOption: EChartsOption = {
    animationDuration: 250,
    color: palette,
    grid: { top: 24, right: 24, bottom: 56, left: 76 },
    legend: {
      bottom: 0,
      left: 'center',
      textStyle: { color: foreground },
      type: 'scroll',
    },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatEuro(Number(value)),
    },
    xAxis: {
      type: 'category',
      data: selectedYearList.map(String),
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
        formatter: (value: number) => formatCompactEuro(value),
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    },
    series: selectedTerritoryIds.flatMap((territoryId) => {
      const territory = territoryById.get(territoryId)
      if (!territory || !dataset) return []
      const sourceIndex = dataset.territories.findIndex(
        (item) => item.id === territoryId,
      )
      const seriesColor = palette[sourceIndex % palette.length]
      return [
        {
          name: territory.name,
          type: 'line' as const,
          lineStyle: { color: seriesColor, width: 2 },
          itemStyle: { color: seriesColor },
          showSymbol: false,
          emphasis: { focus: 'series' as const },
          data: selectedYearList.map((year) =>
            getObservation(dataset, territoryId, year) ?? null,
          ),
        },
      ]
    }),
  }

  const rankedRows = [...yearRows].sort((a, b) => b.value - a.value)
  const rankingOption: EChartsOption = {
    animationDuration: 250,
    color: palette,
    grid: { top: 8, right: 20, bottom: 28, left: 132 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value) => formatEuro(Number(value)),
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        color: foreground,
        formatter: (value: number) => formatCompactEuro(value),
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: rankedRows.map((row) => row.territory.name),
      axisLabel: {
        color: foreground,
        width: 120,
        overflow: 'truncate',
      },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: rankedRows.map((row) => {
          const sourceIndex = dataset
            ? dataset.territories.findIndex(
                (territory) => territory.id === row.territory.id,
              )
            : 0
          return {
            value: row.value,
            itemStyle: {
              color: palette[sourceIndex % palette.length],
              borderRadius: [0, 4, 4, 0],
            },
          }
        }),
        barMaxWidth: 14,
        emphasis: { focus: 'self' },
      },
    ],
  }

  const rankingEvents = {
    click: (params: { name?: string }) => {
      const clickedTerritory = rankedRows.find(
        (row) => row.territory.name === params.name,
      )?.territory
      if (!clickedTerritory) return
      setSelectedTerritoryIds((current) =>
        current.includes(clickedTerritory.id)
          ? current.filter((id) => id !== clickedTerritory.id)
          : [...current, clickedTerritory.id],
      )
    },
  }

  function updateSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setSortDirection((current) =>
        current === 'ascending' ? 'descending' : 'ascending',
      )
    } else {
      setSortKey(nextKey)
      setSortDirection(nextKey === 'name' ? 'ascending' : 'descending')
    }
  }

  function resetFilters() {
    setSelectedTerritoryIds(defaultTerritoryIds)
    if (years.length) {
      setStartYear(years[0])
      setEndYear(years[years.length - 1])
    }
  }

  function changeStartYear(value: string | null) {
    if (value === null) return
    const nextYear = Number(value)
    setStartYear(nextYear)
    if (nextYear > endYear) setEndYear(nextYear)
  }

  function changeEndYear(value: string | null) {
    if (value === null) return
    const nextYear = Number(value)
    setEndYear(nextYear)
    if (nextYear < startYear) setStartYear(nextYear)
  }

  if (!dataset) {
    return (
      <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 md:p-6 lg:p-8">
        <div>
          <p className="text-sm text-muted-foreground">Economic indicators</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            GDP per capita
          </h1>
        </div>
        {loadError ? (
          <Card role="alert">
            <CardHeader>
              <CardTitle>GDP data could not be loaded</CardTitle>
              <CardDescription>{loadError}</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <ChartLoading label="Loading GDP data" />
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 md:p-6 lg:p-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Economic indicators
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            GDP per capita
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>Annual · euro per inhabitant</span>
            <span aria-hidden="true">·</span>
            <Badge variant="outline">Current market prices</Badge>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">Eurostat</Badge>
          <span className="text-sm text-muted-foreground">
            {years[0]}–{years[years.length - 1]}
          </span>
        </div>
      </section>

      <Card className="overflow-visible">
        <CardContent className="grid gap-4 pt-5 md:grid-cols-[minmax(0,1.5fr)_minmax(260px,1fr)_auto] md:items-end">
          <div className="min-w-0 space-y-2">
            <Label htmlFor="territory-filter-input">Territories</Label>
            <Combobox
              autoHighlight
              multiple
              value={selectedTerritoryIds}
              onValueChange={(value) => setSelectedTerritoryIds(value)}
              itemToStringLabel={(id) => territoryById.get(id)?.name ?? id}
            >
              <ComboboxChips className="min-h-9 bg-background">
                {selectedTerritoryIds.map((id) => {
                  const territory = territoryById.get(id)
                  return territory ? (
                    <ComboboxChip key={id}>
                      {territory.name}
                    </ComboboxChip>
                  ) : null
                })}
                <ComboboxChipsInput
                  aria-label="Search and add territories"
                  id="territory-filter-input"
                  placeholder="Search or add…"
                />
              </ComboboxChips>
              <ComboboxContent>
                <ComboboxList>
                  {territories.map((territory) => (
                    <ComboboxItem key={territory.id} value={territory.id}>
                      <span>{territory.name}</span>
                      {territory.level === 'country' ? (
                        <span className="ml-auto text-xs text-muted-foreground">
                          Country
                        </span>
                      ) : territory.level === 'autonomous-province' ? (
                        <span className="ml-auto text-xs text-muted-foreground">
                          Autonomous province
                        </span>
                      ) : null}
                    </ComboboxItem>
                  ))}
                  <ComboboxEmpty>No territories found.</ComboboxEmpty>
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <fieldset className="grid min-w-0 grid-cols-2 gap-3">
            <legend className="sr-only">Year range</legend>
            <div className="space-y-2">
              <Label htmlFor="start-year">From</Label>
              <Select value={String(startYear)} onValueChange={changeStartYear}>
                <SelectTrigger aria-label="Start year" className="w-full" id="start-year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-year">To</Label>
              <Select value={String(endYear)} onValueChange={changeEndYear}>
                <SelectTrigger aria-label="End year" className="w-full" id="end-year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </fieldset>

          <Button onClick={resetFilters} variant="outline">
            <ArrowCounterClockwise aria-hidden="true" />
            Reset
          </Button>
        </CardContent>
      </Card>

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Italy · {endYear}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatEuro(nationalValue)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            GDP per inhabitant
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Annual change · nominal</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {annualChange === undefined
                ? '—'
                : (annualChange > 0 ? '+' : '') +
                  numberFormat.format(annualChange) +
                  '%'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Italy, compared with {endYear - 1}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Territorial spread · {endYear}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatEuro(territorialSpread)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Difference between the highest and lowest of 21 units
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="GDP per capita charts"
        className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(340px,1fr)]"
      >
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>GDP per capita over time</CardTitle>
            <CardDescription>
              Select territories above or click a territory in the ranking to
              compare its annual values.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedTerritoryIds.length ? (
              <div
                aria-label="GDP per capita trend chart"
                className="h-[360px] w-full sm:h-[420px]"
                role="img"
              >
                <ReactEChartsCore
                  echarts={echarts}
                  option={lineOption}
                  notMerge
                  lazyUpdate
                  style={{ height: '100%', width: '100%' }}
                />
              </div>
            ) : (
              <div className="flex h-[360px] items-center justify-center rounded-xl border border-dashed px-6 text-center text-sm text-muted-foreground">
                Add at least one territory to show the trend.
              </div>
            )}
            {selectedTerritoryIds.length > palette.length ? (
              <p className="mt-3 text-xs text-muted-foreground" role="status">
                The 12-color palette repeats after twelve territories; compare
                fewer lines for a clearer trend.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Territorial comparison · {endYear}</CardTitle>
            <CardDescription>
              All 21 source units, highest to lowest. Select a bar to add or
              remove it from the trend chart.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              aria-label="Territorial GDP per capita ranking chart"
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
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Territorial data · {endYear}</CardTitle>
          <CardDescription>
            Click a territory name to include or remove it from the trend chart.
            Values are in euros per inhabitant.
          </CardDescription>
          <CardAction>
            <Button
              onClick={() =>
                downloadCsv(dataset, selectedTerritoryIds, startYear, endYear)
              }
              size="sm"
              variant="outline"
            >
              <DownloadSimple aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sr-only sm:hidden">Export filtered data as CSV</span>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead aria-sort={
                  sortKey === 'name' ? sortDirection : 'none'
                }>
                  <SortButton
                    active={sortKey === 'name'}
                    direction={sortDirection}
                    label="Territory"
                    onClick={() => updateSort('name')}
                  />
                </TableHead>
                <TableHead className="text-right" aria-sort={
                  sortKey === 'value' ? sortDirection : 'none'
                }>
                  <span className="flex justify-end">
                    <SortButton
                      active={sortKey === 'value'}
                      direction={sortDirection}
                      label="GDP per capita"
                      onClick={() => updateSort('value')}
                    />
                  </span>
                </TableHead>
                <TableHead className="w-28 text-right">Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRows.map(({ territory, value }) => {
                const isSelected = selectedTerritoryIds.includes(territory.id)
                return (
                  <TableRow key={territory.id}>
                    <TableCell>
                      <button
                        aria-pressed={isSelected}
                        className="rounded-sm text-left outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() =>
                          setSelectedTerritoryIds((current) =>
                            isSelected
                              ? current.filter((id) => id !== territory.id)
                              : [...current, territory.id],
                          )
                        }
                        type="button"
                      >
                        {territory.name}
                      </button>
                      {territory.level === 'autonomous-province' ? (
                        <span className="ml-2 text-xs text-muted-foreground">
                          Autonomous province
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatEuro(value)}
                    </TableCell>
                    <TableCell className="text-right">
                      {isSelected ? (
                        <Badge variant="secondary">In chart</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Accordion>
        <AccordionItem value="source-methodology">
          <AccordionTrigger>Source and methodology</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 text-muted-foreground">
              <p>
                Source: {dataset.metadata.source}. Dataset{' '}
                <a
                  href={dataset.metadata.sourceUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  nama_10r_2gdp on Eurostat
                </a>
                . Snapshot retrieved {dateRetrieved}.
              </p>
              <p>
                This is GDP per inhabitant at current market prices. It is a
                nominal series and is not adjusted for inflation. Eurostat
                regional estimates may be revised across the time series.
              </p>
              <p>
                The comparison preserves 21 source units: 19 regions and the
                autonomous provinces of Bolzano and Trento. No aggregation is
                applied.
              </p>
              <ul className="list-disc space-y-1 pl-5">
                {dataset.metadata.methodologicalNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import * as echarts from 'echarts/core'
import type { EChartsOption } from 'echarts'
import { MapChart, ScatterChart } from 'echarts/charts'
import {
  GridComponent,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import { ArrowCounterClockwise, MapPin } from '@phosphor-icons/react'
import { useTheme } from 'next-themes'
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
import { BivariateLegendGrid } from './BivariateLegendGrid'
import {
  analyzeBivariateYear,
  binLabels,
  getBivariatePalette,
  getCommonAvailableYears,
  loadBivariateAssets,
  mapName,
} from './data'
import type { BivariateDatasets, ClassificationMethod } from './types'

echarts.use([
  MapChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  VisualMapComponent,
  MarkLineComponent,
  CanvasRenderer,
])

const euroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

const compactEuroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

function getThemeColor(token: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim()
}

function formatEuro(value: number | undefined) {
  return value === undefined ? '—' : euroFormat.format(value)
}

export function EuropeBivariateMapProjectPage() {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme !== 'light'
  const [datasets, setDatasets] = useState<BivariateDatasets | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState(2023)
  const [method, setMethod] = useState<ClassificationMethod>('quantiles')
  const [activeCell, setActiveCell] = useState<number | null>(null)
  const [selectedTerritoryId, setSelectedTerritoryId] = useState('ITC')

  useEffect(() => {
    const controller = new AbortController()
    void loadBivariateAssets(controller.signal)
      .then(({ datasets: loadedDatasets, mapGeoJson }) => {
        if (!echarts.getMap(mapName)) {
          echarts.registerMap(mapName, mapGeoJson)
        }
        setDatasets(loadedDatasets)
        setMapLoaded(true)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Errore sconosciuto nel caricamento della mappa bivariata.',
        )
      })
    return () => controller.abort()
  }, [])

  const availableYears = useMemo(
    () => (datasets ? getCommonAvailableYears(datasets) : []),
    [datasets],
  )

  useEffect(() => {
    if (!availableYears.length) return
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[availableYears.length - 1])
    }
  }, [availableYears, selectedYear])

  const analysis = useMemo(
    () =>
      datasets ? analyzeBivariateYear(datasets, selectedYear, method) : null,
    [datasets, selectedYear, method],
  )

  const palette = useMemo(() => getBivariatePalette(isDark), [isDark])

  const rowById = useMemo(
    () =>
      new Map(
        (analysis?.rows ?? []).map((row) => [row.territory.id, row]),
      ),
    [analysis],
  )

  const selectedRow = rowById.get(selectedTerritoryId)

  const visibleTableRows = useMemo(() => {
    const rows = (analysis?.rows ?? []).filter(
      (row) => row.income !== undefined || row.compensation !== undefined,
    )
    const filtered =
      activeCell === null
        ? rows
        : rows.filter((row) => row.cellIndex === activeCell)
    return [...filtered].sort((a, b) =>
      (b.income ?? -1) - (a.income ?? -1),
    )
  }, [analysis, activeCell])

  void resolvedTheme
  const foreground = getThemeColor('--muted-foreground')
  const border = getThemeColor('--border')
  const mutedColor = getThemeColor('--muted')
  const bgColor = getThemeColor('--background')
  const selectionBorder = getThemeColor('--foreground')

  if (loadError) {
    return (
      <div className="mx-auto w-full max-w-[1600px] p-4 md:p-6 lg:p-8">
        <Card role="alert">
          <CardHeader>
            <CardTitle>Impossibile caricare la mappa bivariata</CardTitle>
            <CardDescription>{loadError}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  if (!datasets || !analysis || !mapLoaded) {
    return (
      <div className="mx-auto w-full max-w-[1600px] space-y-4 p-4 md:p-6 lg:p-8">
        <p className="text-sm font-medium text-muted-foreground">
          Progetto · Mappa bivariata Eurostat NUTS 1
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Reddito disponibile × Retribuzione per dipendente
        </h1>
        <div
          aria-busy="true"
          className="flex h-96 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground"
        >
          Caricamento geometria NUTS 1 e benchmark Eurostat…
        </div>
      </div>
    )
  }

  const mapOption: EChartsOption = {
    animationDuration: 220,
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const p = params as { name?: string }
        const id = p.name ?? ''
        const row = rowById.get(id)
        if (!row) return id
        const quadrant =
          row.xBin !== undefined && row.yBin !== undefined
            ? `Reddito ${binLabels[row.xBin]} · Retribuzione ${binLabels[row.yBin]}`
            : 'Copertura incompleta'
        return [
          `<strong>${row.territory.name}</strong> (${id})`,
          `Reddito disponibile: ${formatEuro(row.income)}`,
          `Retribuzione/dip.: ${formatEuro(row.compensation)}`,
          `Classe: ${quadrant}`,
        ].join('<br/>')
      },
    },
    visualMap: {
      type: 'piecewise',
      show: false,
      pieces: palette.map((color, index) => ({
        value: index,
        color,
      })),
      outOfRange: {
        color: mutedColor,
      },
    },
    series: [
      {
        name: 'Mappa bivariata NUTS 1',
        type: 'map',
        map: mapName,
        nameProperty: 'NUTS_ID',
        roam: true,
        selectedMode: 'single',
        data: analysis.rows.flatMap((row) => {
          if (row.cellIndex === undefined) return []
          const dimmed = activeCell !== null && row.cellIndex !== activeCell
          return [
            {
              name: row.territory.id,
              value: row.cellIndex,
              selected: row.territory.id === selectedTerritoryId,
              itemStyle: dimmed
                ? {
                    opacity: 0.18,
                  }
                : undefined,
            },
          ]
        }),
        itemStyle: {
          areaColor: mutedColor,
          borderColor: bgColor,
          borderWidth: 0.8,
        },
        emphasis: {
          label: { show: false },
          itemStyle: {
            borderColor: selectionBorder,
            borderWidth: 1.5,
          },
        },
        select: {
          label: { show: false },
          itemStyle: {
            borderColor: selectionBorder,
            borderWidth: 2.2,
          },
        },
      },
    ],
  }

  const scatterOption: EChartsOption = {
    animationDuration: 220,
    grid: { top: 14, right: 16, bottom: 38, left: 54 },
    tooltip: {
      trigger: 'item',
      formatter: (params: unknown) => {
        const p = params as { data?: { territoryId?: string } }
        const id = p.data?.territoryId
        const row = id ? rowById.get(id) : undefined
        if (!row) return ''
        return [
          `<strong>${row.territory.name}</strong> (${row.territory.id})`,
          `Reddito: ${formatEuro(row.income)}`,
          `Retribuzione: ${formatEuro(row.compensation)}`,
        ].join('<br/>')
      },
    },
    xAxis: {
      type: 'value',
      scale: true,
      name: 'Reddito',
      nameLocation: 'middle',
      nameGap: 24,
      nameTextStyle: { color: foreground, fontSize: 11 },
      axisLabel: {
        color: foreground,
        fontSize: 10,
        formatter: (value: number) => compactEuroFormat.format(value),
      },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: {
        color: foreground,
        fontSize: 10,
        formatter: (value: number) => compactEuroFormat.format(value),
      },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    },
    series: [
      {
        type: 'scatter',
        symbolSize: (val: number[], params: { data?: { territoryId?: string } }) => {
          void val
          return params.data?.territoryId === selectedTerritoryId ? 13 : 8
        },
        data: analysis.rows.flatMap((row) => {
          if (
            row.income === undefined ||
            row.compensation === undefined ||
            row.cellIndex === undefined
          ) {
            return []
          }
          const dimmed = activeCell !== null && row.cellIndex !== activeCell
          const isSelected = row.territory.id === selectedTerritoryId
          return [
            {
              value: [row.income, row.compensation],
              territoryId: row.territory.id,
              itemStyle: {
                color: palette[row.cellIndex],
                opacity: dimmed && !isSelected ? 0.16 : 0.92,
                borderColor: isSelected ? selectionBorder : bgColor,
                borderWidth: isSelected ? 2 : 0.6,
              },
            },
          ]
        }),
        markLine: analysis.thresholds
          ? {
              silent: true,
              symbol: 'none',
              lineStyle: { color: foreground, type: 'dotted', width: 1 },
              label: { show: false },
              data: [
                { xAxis: analysis.thresholds.xCutoffs[0] },
                { xAxis: analysis.thresholds.xCutoffs[1] },
                { yAxis: analysis.thresholds.yCutoffs[0] },
                { yAxis: analysis.thresholds.yCutoffs[1] },
              ],
            }
          : undefined,
      },
    ],
  }

  const mapEvents = {
    click: (params: { name?: string }) => {
      if (params.name && rowById.has(params.name)) {
        setSelectedTerritoryId(params.name)
      }
    },
  }

  const scatterEvents = {
    click: (params: { data?: { territoryId?: string } }) => {
      if (params.data?.territoryId) {
        setSelectedTerritoryId(params.data.territoryId)
      }
    },
  }

  function resetFilters() {
    setSelectedYear(availableYears[availableYears.length - 1] ?? 2023)
    setMethod('quantiles')
    setActiveCell(null)
    setSelectedTerritoryId('ITC')
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 md:p-6 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-muted-foreground">
            Progetto · Mappa coropletica bivariata (NUTS 1)
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Reddito disponibile × Retribuzione per dipendente
          </h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Incrocia due indicatori macroeconomici Eurostat sulle 92
            macroregioni NUTS 1 (NUTS 2024) usando una matrice colore 3×3.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            {analysis.completeCount} / {analysis.totalCount} macroregioni ·{' '}
            {selectedYear}
          </Badge>
          <Badge variant="outline">NUTS 2024</Badge>
        </div>
      </header>

      <Card className="overflow-visible">
        <CardContent className="grid gap-4 pt-5 sm:grid-cols-[180px_minmax(220px,280px)_auto] sm:items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="bivariate-year">
              Anno
            </label>
            <Select
              onValueChange={(value) => value && setSelectedYear(Number(value))}
              value={String(selectedYear)}
            >
              <SelectTrigger className="w-full" id="bivariate-year">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map((year) => (
                  <SelectItem key={year} value={String(year)}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="bivariate-method">
              Suddivisione classi (3×3)
            </label>
            <Select
              onValueChange={(value) => {
                if (value === 'quantiles' || value === 'equal-interval') {
                  setMethod(value)
                }
              }}
              value={method}
            >
              <SelectTrigger className="w-full" id="bivariate-method">
                <SelectValue>
                  {(value) =>
                    value === 'equal-interval'
                      ? 'Intervalli uguali (EUR)'
                      : 'Terzili (Quantili 3×3)'
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="quantiles">
                  Terzili (Quantili 3×3)
                </SelectItem>
                <SelectItem value="equal-interval">
                  Intervalli uguali (EUR)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={resetFilters} type="button" variant="outline">
              <ArrowCounterClockwise aria-hidden="true" />
              Ripristina
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(20rem,0.95fr)]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Mappa bivariata UE-27 · {selectedYear}</CardTitle>
            <CardDescription>
              Passa o clicca su una macroregione per ispezionare i valori. Le
              macroregioni senza entrambe le serie risultano in grigio neutro.
            </CardDescription>
            <CardAction>
              <Badge variant="outline">
                {selectedRow?.territory.name ?? selectedTerritoryId}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div
              aria-label={`Mappa bivariata NUTS 1 di reddito disponibile e retribuzione per dipendente nel ${selectedYear}`}
              className="h-[440px] w-full sm:h-[540px]"
              role="img"
            >
              <ReactEChartsCore
                echarts={echarts}
                notMerge
                onEvents={mapEvents}
                option={mapOption}
                style={{ height: '100%', width: '100%' }}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Matrice 3×3</CardTitle>
              <CardDescription>
                Ogni cella mostra il numero di macroregioni in quella
                combinazione.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BivariateLegendGrid
                activeCell={activeCell}
                cellCounts={analysis.cellCounts}
                onToggleCell={setActiveCell}
                palette={palette}
                thresholds={analysis.thresholds}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardAction>
                <MapPin aria-hidden="true" className="size-4 text-muted-foreground" />
              </CardAction>
              <CardTitle>
                {selectedRow?.territory.name ?? selectedTerritoryId}
              </CardTitle>
              <CardDescription>
                Codice {selectedTerritoryId} · Anno {selectedYear}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">
                    Reddito disponibile / ab.
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    {formatEuro(selectedRow?.income)}
                  </p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted-foreground">
                    Retribuzione / dipendente
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums">
                    {formatEuro(selectedRow?.compensation)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {selectedRow?.xBin !== undefined &&
                selectedRow?.yBin !== undefined
                  ? `Quadrante: Reddito ${binLabels[selectedRow.xBin]} · Retribuzione ${binLabels[selectedRow.yBin]}. `
                  : 'Copertura incompleta per questo anno. '}
                La retribuzione ESA 2010 include i contributi sociali a carico
                del datore di lavoro e non rappresenta uno stipendio netto.
              </p>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Distribuzione Reddito × Retribuzione</CardTitle>
              <CardDescription>
                Ogni punto è una macroregione NUTS 1; clicca un punto per
                evidenziarlo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-56 w-full">
                <ReactEChartsCore
                  echarts={echarts}
                  notMerge
                  onEvents={scatterEvents}
                  option={scatterOption}
                  style={{ height: '100%', width: '100%' }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Macroregioni ({visibleTableRows.length}) · {selectedYear}
          </CardTitle>
          <CardDescription>
            {activeCell !== null
              ? 'Elenco filtrato sul quadrante selezionato nella matrice 3×3.'
              : 'Tutte le macroregioni NUTS 1 con osservazioni disponibili.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-80 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>NUTS 1</TableHead>
                  <TableHead>Macroregione</TableHead>
                  <TableHead className="text-right">
                    Reddito disponibile
                  </TableHead>
                  <TableHead className="text-right">
                    Retribuzione / dip.
                  </TableHead>
                  <TableHead>Classe</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleTableRows.map((row) => (
                  <TableRow
                    className="cursor-pointer"
                    data-state={
                      row.territory.id === selectedTerritoryId
                        ? 'selected'
                        : undefined
                    }
                    key={row.territory.id}
                    onClick={() => setSelectedTerritoryId(row.territory.id)}
                  >
                    <TableCell className="font-medium">
                      {row.territory.id}
                    </TableCell>
                    <TableCell>{row.territory.name}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatEuro(row.income)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatEuro(row.compensation)}
                    </TableCell>
                    <TableCell>
                      {row.xBin !== undefined &&
                      row.yBin !== undefined &&
                      row.cellIndex !== undefined ? (
                        <span className="inline-flex items-center gap-2 text-xs">
                          <span
                            aria-hidden="true"
                            className="inline-block size-3 rounded-sm border border-black/15 dark:border-white/15"
                            style={{
                              backgroundColor: palette[row.cellIndex],
                            }}
                          />
                          {binLabels[row.xBin]} / {binLabels[row.yBin]}
                        </span>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <footer className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <a
          className="underline underline-offset-4 hover:text-foreground"
          href={datasets.income.metadata.sourceUrl}
          rel="noreferrer"
          target="_blank"
        >
          Fonte reddito · Eurostat nama_10r_2hhinc
        </a>
        <a
          className="underline underline-offset-4 hover:text-foreground"
          href={datasets.compensation.metadata.sourceUrl}
          rel="noreferrer"
          target="_blank"
        >
          Fonte retribuzione · Eurostat nama_10r_2lp10
        </a>
        <span>Geometria · GISCO NUTS 2024 (92 macroregioni EU-27)</span>
      </footer>
    </div>
  )
}

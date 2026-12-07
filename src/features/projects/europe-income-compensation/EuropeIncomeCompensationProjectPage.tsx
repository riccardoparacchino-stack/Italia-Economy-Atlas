import { useEffect, useMemo, useState } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MacroregionList } from './MacroregionList'
import { MacroregionProjectFilters } from './MacroregionProjectFilters'
import { MacroregionTrendChart } from './MacroregionTrendChart'
import {
  getAvailableYears,
  getMacroregionSummaries,
  getTrendPoints,
  loadBenchmarkDatasets,
  sortMacroregions,
  type BenchmarkDatasets,
} from './data'
import type { BenchmarkIndicator, YearRange } from './types'

const referenceYear = 2023

export function EuropeIncomeCompensationProjectPage() {
  const [datasets, setDatasets] = useState<BenchmarkDatasets | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<BenchmarkIndicator>('householdIncome')
  const [chartIndicator, setChartIndicator] =
    useState<BenchmarkIndicator>('householdIncome')
  const [yearRange, setYearRange] = useState<YearRange>({ from: 2000, to: 2023 })
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    void loadBenchmarkDatasets(controller.signal)
      .then((loaded) => {
        setDatasets(loaded)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error ? error.message : 'Errore sconosciuto nel caricamento dei dati.',
        )
      })
    return () => controller.abort()
  }, [])

  const availableYears = useMemo(
    () => (datasets ? getAvailableYears(datasets) : []),
    [datasets],
  )
  const summaries = useMemo(
    () => (datasets ? getMacroregionSummaries(datasets, referenceYear) : []),
    [datasets],
  )
  const sortedTerritories = useMemo(
    () => sortMacroregions(summaries, sortBy),
    [summaries, sortBy],
  )
  const effectiveYearRange = useMemo(() => {
    if (!availableYears.length) return yearRange
    const minYear = availableYears[0]
    const maxYear = availableYears[availableYears.length - 1]
    const from = Math.max(minYear, Math.min(yearRange.from, maxYear))
    const to = Math.max(from, Math.min(yearRange.to, maxYear))
    return { from, to }
  }, [availableYears, yearRange])
  const effectiveTerritoryId =
    sortedTerritories.find((territory) => territory.id === selectedTerritoryId)?.id ??
    sortedTerritories[0]?.id ??
    null
  const selectedTerritory = sortedTerritories.find(
    (territory) => territory.id === effectiveTerritoryId,
  )
  const activeDataset =
    chartIndicator === 'householdIncome' ? datasets?.income : datasets?.compensation
  const trendPoints = useMemo(
    () =>
      activeDataset && effectiveTerritoryId
        ? getTrendPoints(
            activeDataset,
            effectiveTerritoryId,
            effectiveYearRange.from,
            effectiveYearRange.to,
          )
        : [],
    [activeDataset, effectiveTerritoryId, effectiveYearRange.from, effectiveYearRange.to],
  )

  return (
    <div className="mx-auto grid min-h-0 w-full max-w-[1600px] grid-cols-1 gap-4 p-4 md:p-6 lg:flex-1 lg:grid-cols-[minmax(19rem,0.78fr)_minmax(0,1.52fr)] lg:gap-5 lg:p-6">
      <section className="flex min-w-0 flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#/projects">Projects</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Reddito e compensi in Europa</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="space-y-2 pb-1">
          <p className="text-sm font-medium text-muted-foreground">Progetto · dati Eurostat</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Reddito e compensi nelle macroregioni europee
          </h1>
          <p className="text-sm text-muted-foreground">
            Confronta il reddito disponibile delle famiglie per abitante e il compenso per dipendente nelle macroregioni dell’UE-27. Il 2023 è l’ultimo anno completo per entrambi gli indicatori.
          </p>
        </header>

        <Card>
          <CardContent className="pt-5">
            <MacroregionProjectFilters
              availableYears={availableYears}
              onSortByChange={setSortBy}
              onYearRangeChange={setYearRange}
              sortBy={sortBy}
              yearRange={effectiveYearRange}
            />
          </CardContent>
        </Card>

        {loadError ? (
          <Card role="alert">
            <CardHeader>
              <CardTitle>Impossibile caricare i dati</CardTitle>
              <CardDescription>{loadError}</CardDescription>
            </CardHeader>
          </Card>
        ) : !datasets ? (
          <Card aria-busy="true">
            <CardHeader>
              <CardTitle>Caricamento dati Eurostat</CardTitle>
              <CardDescription>Preparazione delle 92 macroregioni…</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <MacroregionList
            onSelectTerritory={setSelectedTerritoryId}
            selectedTerritoryId={effectiveTerritoryId}
            territories={sortedTerritories}
          />
        )}
      </section>

      <section aria-label="Andamento degli indicatori" className="min-w-0 lg:min-h-0">
        <MacroregionTrendChart
          indicator={chartIndicator}
          onIndicatorChange={setChartIndicator}
          points={trendPoints}
          territoryName={selectedTerritory?.name ?? null}
          yearRange={effectiveYearRange}
        />
        {datasets ? (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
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
              Fonte compensi · Eurostat nama_10r_2lp10
            </a>
            <span>NUTS 2024 · valori nominali in euro · serie soggette a revisioni</span>
          </div>
        ) : null}
      </section>
    </div>
  )
}

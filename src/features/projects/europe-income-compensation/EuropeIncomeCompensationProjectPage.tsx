import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { MacroregionList } from './MacroregionList'
import { MacroregionProjectFilters } from './MacroregionProjectFilters'
import { MacroregionTrendChart } from './MacroregionTrendChart'
import {
  getAvailableYears,
  getCoverageText,
  getDefaultYearRange,
  getReferenceYear,
  getSeriesCoverage,
  getTerritorySummaries,
  getTrendPoints,
  loadBenchmarkDatasets,
  sortTerritories,
} from './data'
import type {
  BenchmarkDatasets,
  BenchmarkIndicator,
  GeographyMode,
  YearRange,
} from './types'

export function EuropeIncomeCompensationProjectPage() {
  const [datasets, setDatasets] = useState<BenchmarkDatasets | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [mode, setMode] = useState<GeographyMode>('countries')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<BenchmarkIndicator>('householdIncome')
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

  useEffect(() => {
    if (datasets) setYearRange(getDefaultYearRange(datasets, mode))
  }, [datasets, mode])

  const availableYears = useMemo(
    () => (datasets ? getAvailableYears(datasets, mode) : []),
    [datasets, mode],
  )
  const referenceYear = datasets ? getReferenceYear(datasets, mode) : undefined
  const summaries = useMemo(
    () =>
      datasets && referenceYear !== undefined
        ? getTerritorySummaries(datasets, mode, referenceYear)
        : [],
    [datasets, mode, referenceYear],
  )
  const sortedTerritories = useMemo(
    () => sortTerritories(summaries, sortBy),
    [summaries, sortBy],
  )
  const visibleTerritories = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('it')
    if (!query) return sortedTerritories
    return sortedTerritories.filter(
      (territory) =>
        territory.name.toLocaleLowerCase('it').includes(query) ||
        territory.id.toLocaleLowerCase('it').includes(query),
    )
  }, [searchQuery, sortedTerritories])
  useEffect(() => {
    if (
      selectedTerritoryId &&
      !visibleTerritories.some((territory) => territory.id === selectedTerritoryId)
    ) {
      setSelectedTerritoryId(visibleTerritories[0]?.id ?? null)
    }
  }, [selectedTerritoryId, visibleTerritories])
  const effectiveYearRange = useMemo(() => {
    if (!availableYears.length) return yearRange
    const minYear = availableYears[0]
    const maxYear = availableYears[availableYears.length - 1]
    const from = Math.max(minYear, Math.min(yearRange.from, maxYear))
    const to = Math.max(from, Math.min(yearRange.to, maxYear))
    return { from, to }
  }, [availableYears, yearRange])
  const effectiveTerritoryId =
    visibleTerritories.find((territory) => territory.id === selectedTerritoryId)?.id ??
    visibleTerritories[0]?.id ??
    null
  const selectedTerritory = visibleTerritories.find(
    (territory) => territory.id === effectiveTerritoryId,
  )
  const trendPoints = useMemo(
    () =>
      datasets && effectiveTerritoryId
        ? getTrendPoints(
            datasets,
            mode,
            effectiveTerritoryId,
            effectiveYearRange.from,
            effectiveYearRange.to,
          )
        : [],
    [datasets, mode, effectiveTerritoryId, effectiveYearRange.from, effectiveYearRange.to],
  )
  const incomeCoverage = datasets ? getSeriesCoverage(datasets.income, mode) : null
  const rentCoverage =
    datasets && mode === 'countries'
      ? getSeriesCoverage(datasets.rents, 'countries')
      : null

  function changeMode(nextMode: GeographyMode) {
    setMode(nextMode)
    setSearchQuery('')
    if (nextMode === 'macroregions') setSortBy('householdIncome')
  }

  return (
    <div className="mx-auto grid min-h-0 w-full max-w-[1600px] grid-cols-1 gap-4 p-4 md:p-6 lg:flex-1 lg:grid-cols-[minmax(19rem,0.78fr)_minmax(0,1.52fr)] lg:gap-5 lg:p-6">
      <section className="flex min-h-0 min-w-0 flex-col gap-4 lg:min-h-0">
        <header className="space-y-2 pb-1">
          <p className="text-sm font-medium text-muted-foreground">Progetto · dati Eurostat</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Reddito e affitti in Europa
          </h1>
          <p className="text-sm text-muted-foreground">
            Confronta il reddito disponibile netto delle famiglie per abitante con l’andamento dei
            prezzi degli affitti effettivi. Le serie sono indicizzate sulla stessa base 2015=100;
            l’indice degli affitti non rappresenta un canone in euro.
          </p>
        </header>

        <Card className="flex min-h-0 min-w-0 flex-1 flex-col">
          <CardContent className="flex min-h-0 min-w-0 flex-1 flex-col gap-5 pt-5">
            <MacroregionProjectFilters
              availableYears={availableYears}
              mode={mode}
              onModeChange={changeMode}
              onSearchQueryChange={setSearchQuery}
              onSortByChange={setSortBy}
              onYearRangeChange={setYearRange}
              searchQuery={searchQuery}
              sortBy={sortBy}
              yearRange={effectiveYearRange}
            />
            <Separator />
            {loadError ? (
              <div
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-4"
                role="alert"
              >
                <h2 className="font-medium">Impossibile caricare i dati</h2>
                <p className="mt-1 text-sm text-muted-foreground">{loadError}</p>
              </div>
            ) : !datasets ? (
              <div aria-busy="true" className="space-y-2 py-2">
                <p className="font-medium">Caricamento dati Eurostat</p>
                <p className="text-sm text-muted-foreground">
                  Preparazione delle {mode === 'countries' ? '27 nazioni' : '92 macroregioni'}…
                </p>
              </div>
            ) : (
              <MacroregionList
                mode={mode}
                onSelectTerritory={setSelectedTerritoryId}
                selectedTerritoryId={effectiveTerritoryId}
                searchQuery={searchQuery}
                territories={visibleTerritories}
              />
            )}
          </CardContent>
        </Card>
      </section>

      <section aria-label="Andamento degli indicatori" className="min-w-0 lg:min-h-0">
        <MacroregionTrendChart
          mode={mode}
          points={trendPoints}
          territoryName={selectedTerritory?.name ?? null}
          yearRange={effectiveYearRange}
        />
        {datasets && incomeCoverage ? (
          <div className="mt-3 space-y-2 text-xs text-muted-foreground">
            <div aria-live="polite" className="flex flex-col gap-1">
              <p>
                {getCoverageText(
                  incomeCoverage,
                  mode === 'countries' ? 'Reddito' : 'Reddito NUTS 1',
                )}
              </p>
              {rentCoverage ? (
                <p>{getCoverageText(rentCoverage, 'Affitti HICP CP041')}</p>
              ) : (
                <p>
                  Affitti regionali non mostrati: non è stata verificata una copertura Eurostat
                  NUTS 1.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.income.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Fonte reddito · Eurostat nama_10r_2hhinc
              </a>
              {mode === 'countries' ? (
                <a
                  className="underline underline-offset-4 hover:text-foreground"
                  href={datasets.rents.metadata.sourceUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Fonte affitti · Eurostat prc_hicp_aind
                </a>
              ) : null}
              <span>
                {mode === 'countries' ? 'UE-27' : 'NUTS 2024'} · valori originali conservati ·
                indici base 2015=100
              </span>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}

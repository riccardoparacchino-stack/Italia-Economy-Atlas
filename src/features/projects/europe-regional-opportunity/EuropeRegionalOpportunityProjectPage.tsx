import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { RegionalOpportunityCharts } from './RegionalOpportunityCharts'
import { RegionalOpportunityFilters } from './RegionalOpportunityFilters'
import { RegionalOpportunityList } from './RegionalOpportunityList'
import {
  buildRegionalIndex,
  formatCoverageSummary,
  getAvailableYears,
  getCountryOptions,
  getDatasetCoverage,
  getDefaultYearRange,
  getEducationLevelPoints,
  getLaborDigitalPoints,
  getPopulationHealthPoints,
  getRegionSummaries,
  loadRegionalOpportunityDatasets,
  sortRegions,
} from './data'
import type {
  ChartTab,
  RegionalOpportunityDatasets,
  SortBy,
  YearRange,
} from './types'

export function EuropeRegionalOpportunityProjectPage() {
  const [datasets, setDatasets] = useState<RegionalOpportunityDatasets | null>(
    null,
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedCountry, setSelectedCountry] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('employmentRate')
  const [yearRange, setYearRange] = useState<YearRange>({
    from: 2000,
    to: 2025,
  })
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<string | null>(
    'ITC4',
  )
  const [activeTab, setActiveTab] = useState<ChartTab>('labor-digital')

  useEffect(() => {
    const controller = new AbortController()
    void loadRegionalOpportunityDatasets(controller.signal)
      .then((loaded) => {
        setDatasets(loaded)
        setYearRange(getDefaultYearRange(loaded))
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Errore sconosciuto nel caricamento dei dati.',
        )
      })
    return () => controller.abort()
  }, [])

  const regionalIndex = useMemo(
    () => (datasets ? buildRegionalIndex(datasets) : null),
    [datasets],
  )
  const availableYears = useMemo(
    () => (datasets ? getAvailableYears(datasets) : []),
    [datasets],
  )
  const countries = useMemo(
    () => (datasets ? getCountryOptions(datasets) : []),
    [datasets],
  )
  const summaries = useMemo(
    () =>
      datasets && regionalIndex
        ? getRegionSummaries(datasets, regionalIndex)
        : [],
    [datasets, regionalIndex],
  )
  const sortedRegions = useMemo(
    () => sortRegions(summaries, sortBy),
    [summaries, sortBy],
  )
  const visibleRegions = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('it')
    return sortedRegions.filter((region) => {
      if (selectedCountry !== 'ALL' && region.countryCode !== selectedCountry) {
        return false
      }
      if (!query) return true
      return (
        region.name.toLocaleLowerCase('it').includes(query) ||
        region.id.toLocaleLowerCase('it').includes(query) ||
        region.countryName.toLocaleLowerCase('it').includes(query)
      )
    })
  }, [searchQuery, selectedCountry, sortedRegions])

  useEffect(() => {
    if (
      selectedTerritoryId &&
      visibleRegions.length > 0 &&
      !visibleRegions.some((region) => region.id === selectedTerritoryId)
    ) {
      setSelectedTerritoryId(visibleRegions[0].id)
    }
  }, [selectedTerritoryId, visibleRegions])

  const effectiveYearRange = useMemo(() => {
    if (!availableYears.length) return yearRange
    const minYear = availableYears[0]
    const maxYear = availableYears[availableYears.length - 1]
    const from = Math.max(minYear, Math.min(yearRange.from, maxYear))
    const to = Math.max(from, Math.min(yearRange.to, maxYear))
    return { from, to }
  }, [availableYears, yearRange])

  const effectiveTerritoryId =
    visibleRegions.find((region) => region.id === selectedTerritoryId)?.id ??
    visibleRegions[0]?.id ??
    null

  const selectedRegion =
    visibleRegions.find((region) => region.id === effectiveTerritoryId) ?? null

  const laborDigitalPoints = useMemo(
    () =>
      regionalIndex && effectiveTerritoryId
        ? getLaborDigitalPoints(
            regionalIndex,
            effectiveTerritoryId,
            effectiveYearRange.from,
            effectiveYearRange.to,
          )
        : [],
    [
      regionalIndex,
      effectiveTerritoryId,
      effectiveYearRange.from,
      effectiveYearRange.to,
    ],
  )

  const educationLevelPoints = useMemo(
    () =>
      regionalIndex && effectiveTerritoryId
        ? getEducationLevelPoints(
            regionalIndex,
            effectiveTerritoryId,
            effectiveYearRange.from,
            effectiveYearRange.to,
          )
        : [],
    [
      regionalIndex,
      effectiveTerritoryId,
      effectiveYearRange.from,
      effectiveYearRange.to,
    ],
  )

  const populationHealthPoints = useMemo(
    () =>
      regionalIndex && effectiveTerritoryId
        ? getPopulationHealthPoints(
            regionalIndex,
            effectiveTerritoryId,
            effectiveYearRange.from,
            effectiveYearRange.to,
          )
        : [],
    [
      regionalIndex,
      effectiveTerritoryId,
      effectiveYearRange.from,
      effectiveYearRange.to,
    ],
  )

  const coverageSummaries = useMemo(() => {
    if (!datasets) return []
    return [
      getDatasetCoverage(datasets.employment, 'Occupazione 15–64'),
      getDatasetCoverage(datasets.unemployment, 'Disoccupazione 15–74'),
      getDatasetCoverage(datasets.education, 'Istruzione 25–64'),
      getDatasetCoverage(datasets.internetAccess, 'Internet famiglie'),
      getDatasetCoverage(datasets.lifeExpectancy, 'Speranza di vita'),
      getDatasetCoverage(datasets.population, 'Popolazione'),
    ]
  }, [datasets])

  return (
    <div className="mx-auto grid min-h-0 w-full max-w-[1600px] grid-cols-1 gap-4 p-4 md:p-6 lg:flex-1 lg:grid-cols-[minmax(19rem,0.78fr)_minmax(0,1.52fr)] lg:gap-5 lg:p-6">
      <section className="flex min-h-0 min-w-0 flex-col gap-4 lg:min-h-0">
        <header className="space-y-2 pb-1">
          <p className="text-sm font-medium text-muted-foreground">
            Progetto · dati Eurostat NUTS 2
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Opportunità e lavoro nelle regioni UE
          </h1>
          <p className="text-sm text-muted-foreground">
            Esplora occupazione (15–64), disoccupazione (15–74), istruzione
            (25–64), accesso a internet delle famiglie, speranza di vita e
            popolazione nelle regioni NUTS 2 dell’Unione europea.
          </p>
        </header>

        <Card className="flex min-h-0 min-w-0 flex-1 flex-col">
          <CardContent className="flex min-h-0 min-w-0 flex-1 flex-col gap-5 pt-5">
            <RegionalOpportunityFilters
              availableYears={availableYears}
              countries={countries}
              onCountryChange={setSelectedCountry}
              onSearchQueryChange={setSearchQuery}
              onSortByChange={setSortBy}
              onYearRangeChange={setYearRange}
              searchQuery={searchQuery}
              selectedCountry={selectedCountry}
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
                <p className="font-medium">Caricamento dati Eurostat NUTS 2</p>
                <p className="text-sm text-muted-foreground">
                  Preparazione di occupazione, istruzione, digitale, popolazione
                  e salute…
                </p>
              </div>
            ) : (
              <RegionalOpportunityList
                onSelectTerritory={setSelectedTerritoryId}
                regions={visibleRegions}
                searchQuery={searchQuery}
                selectedTerritoryId={effectiveTerritoryId}
                sortBy={sortBy}
              />
            )}
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="Indicatori regionali NUTS 2"
        className="min-w-0 lg:min-h-0"
      >
        <RegionalOpportunityCharts
          activeTab={activeTab}
          educationLevelPoints={educationLevelPoints}
          laborDigitalPoints={laborDigitalPoints}
          onTabChange={setActiveTab}
          populationHealthPoints={populationHealthPoints}
          region={selectedRegion}
          yearRange={effectiveYearRange}
        />

        {datasets ? (
          <div className="mt-3 space-y-2 text-xs text-muted-foreground">
            <div aria-live="polite" className="grid gap-1 sm:grid-cols-2">
              {coverageSummaries.map((coverage) => (
                <p key={coverage.label}>{formatCoverageSummary(coverage)}</p>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.employment.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Occupazione · lfst_r_lfe2emprt
              </a>
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.unemployment.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Disoccupazione · lfst_r_lfu3rt
              </a>
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.education.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Istruzione · edat_lfse_04
              </a>
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.internetAccess.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Internet · isoc_r_iacc_h
              </a>
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.lifeExpectancy.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Speranza di vita · demo_r_mlifexp
              </a>
              <a
                className="underline underline-offset-4 hover:text-foreground"
                href={datasets.population.metadata.sourceUrl}
                rel="noreferrer"
                target="_blank"
              >
                Popolazione · demo_r_d2jan
              </a>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}

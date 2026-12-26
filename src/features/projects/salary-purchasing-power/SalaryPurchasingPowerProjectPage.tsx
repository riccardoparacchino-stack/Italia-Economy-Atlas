import { useEffect, useId, useMemo, useState } from 'react'
import { Plus, Trash } from '@phosphor-icons/react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'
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
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ZoomableChartPanel } from '@/components/ZoomableChartPanel'
import {
  calculatePurchasingPower,
  getCountryHicpYears,
  getCountryName,
  getCountryOptions,
  getLatestCountryYoyInflationPct,
  loadPurchasingPowerDatasets,
} from './data'
import type {
  PurchasingPowerDatasets,
  PurchasingPowerPoint,
  SalaryEntry,
} from './types'

const euroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

const signedEuroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
})

const compactEuroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const percentFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
})

const purchasingPowerChartConfig: ChartConfig = {
  nominalSalary: {
    label: 'Stipendio nominale',
    color: 'var(--chart-1)',
  },
  stepTargetSalary: {
    label: 'Adeguato / Potere d’acquisto target',
    color: 'var(--chart-2)',
  },
  projectedRecoverySalary: {
    label: 'Prospettiva anno successivo (recupero)',
    color: 'var(--chart-3)',
  },
  inflationAdjustedSalary: {
    label: 'Adeguato da anno iniziale',
    color: 'var(--chart-7)',
  },
}

const nationalWageChartConfig: ChartConfig = {
  nationalAvgCompensation: {
    label: 'Retribuzione media paese (ESA 2010)',
    color: 'var(--chart-3)',
  },
  nationalBenchmarkSalary: {
    label: 'Tuo stipendio iniziale indicizzato alla media paese',
    color: 'var(--chart-2)',
  },
}

let nextEntrySequence = 4

function buildDeltaGradientStops(observedPoints: PurchasingPowerPoint[]) {
  if (observedPoints.length <= 1) {
    const color =
      (observedPoints[0]?.deltaEur ?? 0) >= 0
        ? 'var(--chart-3)'
        : 'var(--chart-7)'
    return [
      { offset: '0%', color },
      { offset: '100%', color },
    ]
  }

  const stops: Array<{ offset: string; color: string }> = []
  const lastIndex = observedPoints.length - 1

  for (let i = 0; i < observedPoints.length; i += 1) {
    const current = observedPoints[i]
    const currentDelta = current.deltaEur ?? 0
    const currentColor =
      currentDelta >= 0 ? 'var(--chart-3)' : 'var(--chart-7)'
    const currentOffset = `${((i / lastIndex) * 100).toFixed(2)}%`
    stops.push({ offset: currentOffset, color: currentColor })

    if (i < lastIndex) {
      const next = observedPoints[i + 1]
      const nextDelta = next.deltaEur ?? 0
      const currentPositive = currentDelta >= 0
      const nextPositive = nextDelta >= 0
      if (currentPositive !== nextPositive) {
        const denom = Math.abs(currentDelta) + Math.abs(nextDelta)
        const fraction = denom > 0 ? Math.abs(currentDelta) / denom : 0.5
        const crossPct = (((i + fraction) / lastIndex) * 100).toFixed(2)
        const nextColor = nextPositive ? 'var(--chart-3)' : 'var(--chart-7)'
        stops.push({ offset: `${crossPct}%`, color: currentColor })
        stops.push({ offset: `${crossPct}%`, color: nextColor })
      }
    }
  }

  return stops
}

function DeltaTooltipContent({
  active,
  payload,
  baseYear,
  showCumulative,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: PurchasingPowerPoint }>
  baseYear: number
  showCumulative: boolean
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  if (point.isProjection) {
    return (
      <div className="min-w-56 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs shadow-xl">
        <p className="mb-1.5 font-medium">
          Anno {point.year} (prospettiva)
        </p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Target recupero</span>
            <span className="font-mono font-semibold tabular-nums text-primary">
              {point.projectedRecoverySalary !== null
                ? euroFormat.format(point.projectedRecoverySalary)
                : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Inflazione ipotizzata</span>
            <span className="font-mono tabular-nums">
              {point.yoyInflationPct !== null
                ? `${percentFormat.format(point.yoyInflationPct)}%`
                : '—'}
            </span>
          </div>
        </div>
      </div>
    )
  }

  const isPositive = (point.deltaEur ?? 0) >= 0

  return (
    <div className="min-w-64 rounded-lg border border-border/60 bg-background px-3 py-2 text-xs shadow-xl">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="font-medium">Anno {point.year}</span>
        {point.isSalaryChange ? (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground">
            Reset aumento
          </span>
        ) : null}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span
              className="inline-block size-2 rounded-xs"
              style={{ backgroundColor: 'var(--chart-1)' }}
            />
            Stipendio nominale
          </span>
          <span className="font-mono font-medium tabular-nums">
            {point.nominalSalary !== null
              ? euroFormat.format(point.nominalSalary)
              : '—'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span
              className="inline-block size-2 rounded-xs"
              style={{ backgroundColor: 'var(--chart-2)' }}
            />
            Target (da {point.cycleBaseYear ?? baseYear})
          </span>
          <span className="font-mono font-medium tabular-nums">
            {point.stepTargetSalary !== null
              ? euroFormat.format(point.stepTargetSalary)
              : '—'}
          </span>
        </div>
        {showCumulative ? (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="inline-block size-2 rounded-xs"
                style={{ backgroundColor: 'var(--chart-7)' }}
              />
              Adeguato (da {baseYear})
            </span>
            <span className="font-mono font-medium tabular-nums">
              {point.inflationAdjustedSalary !== null
                ? euroFormat.format(point.inflationAdjustedSalary)
                : '—'}
            </span>
          </div>
        ) : null}

        <div className="my-1 border-t border-border/60 pt-1">
          {point.isSalaryChange && point.raiseRecoveryDeltaEur !== null ? (
            <div className="mb-1 rounded-md bg-muted/50 px-2 py-1">
              <p
                className={`font-medium tabular-nums ${
                  point.raiseRecoveryDeltaEur >= 0
                    ? 'text-primary'
                    : 'text-destructive'
                }`}
              >
                {point.raiseRecoveryDeltaEur >= 0
                  ? `Delta recuperato: ${signedEuroFormat.format(point.raiseRecoveryDeltaEur)}`
                  : `Ancora sotto di ${signedEuroFormat.format(point.raiseRecoveryDeltaEur)}`}
              </p>
              {point.previousCycleTargetAtChange !== null ? (
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Target ciclo precedente:{' '}
                  {euroFormat.format(point.previousCycleTargetAtChange)}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">
              Delta accumulato post-aumento
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                isPositive ? 'text-primary' : 'text-destructive'
              }`}
            >
              {point.deltaEur !== null && point.deltaPct !== null
                ? `${signedEuroFormat.format(point.deltaEur)} (${percentFormat.format(point.deltaPct)}%)`
                : '—'}
            </span>
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Inflazione annua</span>
            <span className="font-mono tabular-nums">
              {point.yoyInflationPct !== null
                ? `${percentFormat.format(point.yoyInflationPct)}%`
                : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SalaryPurchasingPowerProjectPage() {
  const gradientId = useId().replaceAll(':', '')
  const [datasets, setDatasets] = useState<PurchasingPowerDatasets | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [countryCode, setCountryCode] = useState('IT')
  const [expectedInflationInput, setExpectedInflationInput] = useState('1.6')
  const [showCumulativeLine, setShowCumulativeLine] = useState(false)
  const [activeTab, setActiveTab] = useState<
    'purchasing-power' | 'national-trend'
  >('purchasing-power')
  const [entries, setEntries] = useState<SalaryEntry[]>([
    { id: 'entry-1', year: 2018, amount: '28000' },
    { id: 'entry-2', year: 2022, amount: '31000' },
    { id: 'entry-3', year: 2023, amount: '34000' },
  ])

  useEffect(() => {
    const controller = new AbortController()
    void loadPurchasingPowerDatasets(controller.signal)
      .then((loaded) => {
        setDatasets(loaded)
        setExpectedInflationInput(
          String(getLatestCountryYoyInflationPct(loaded, 'IT')),
        )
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

  const countries = useMemo(
    () => (datasets ? getCountryOptions(datasets) : []),
    [datasets],
  )

  const availableYears = useMemo(
    () => (datasets ? getCountryHicpYears(datasets, countryCode) : []),
    [datasets, countryCode],
  )

  useEffect(() => {
    if (!availableYears.length) return
    const minYear = availableYears[0]
    const maxYear = availableYears[availableYears.length - 1]
    setEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        year: Math.max(minYear, Math.min(entry.year, maxYear)),
      })),
    )
  }, [availableYears])

  function handleCountryChange(nextCode: string) {
    setCountryCode(nextCode)
    if (datasets) {
      setExpectedInflationInput(
        String(getLatestCountryYoyInflationPct(datasets, nextCode)),
      )
    }
  }

  const expectedInflationValue = useMemo(() => {
    const parsed = Number(expectedInflationInput.replaceAll(',', '.'))
    return Number.isFinite(parsed) ? parsed : 0
  }, [expectedInflationInput])

  const calculation = useMemo(() => {
    if (!datasets) return { result: null, error: null }
    return calculatePurchasingPower(
      datasets,
      countryCode,
      entries,
      expectedInflationValue,
    )
  }, [datasets, countryCode, entries, expectedInflationValue])

  const countryName = getCountryName(countryCode)
  const summary = calculation.result?.summary ?? null
  const points = calculation.result?.points ?? []
  const observedPoints = useMemo(
    () => points.filter((point) => !point.isProjection),
    [points],
  )
  const gradientStops = useMemo(
    () => buildDeltaGradientStops(observedPoints),
    [observedPoints],
  )

  function handleAddEntry() {
    const usedYears = new Set(entries.map((entry) => entry.year))
    const maxEnteredYear = Math.max(...entries.map((entry) => entry.year))
    const preferredYear =
      availableYears.find((y) => y > maxEnteredYear && !usedYears.has(y)) ??
      availableYears.filter((y) => !usedYears.has(y)).at(-1) ??
      availableYears[availableYears.length - 1] ??
      2025
    const lastAmount = entries[entries.length - 1]?.amount ?? '30000'
    const id = `entry-${nextEntrySequence}`
    nextEntrySequence += 1
    setEntries((prev) => [
      ...prev,
      { id, year: preferredYear, amount: lastAmount },
    ])
  }

  function handleRemoveEntry(id: string) {
    if (entries.length <= 1) return
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  function handleUpdateEntry(
    id: string,
    patch: Partial<Pick<SalaryEntry, 'year' | 'amount'>>,
  ) {
    setEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    )
  }

  return (
    <div className="mx-auto grid min-h-0 w-full max-w-[1600px] grid-cols-1 gap-6 p-4 md:p-6 lg:flex-1 lg:grid-cols-[minmax(20rem,0.85fr)_minmax(0,1.45fr)] lg:p-6">
      <section className="flex min-h-0 min-w-0 flex-col gap-4">
        <header className="space-y-2 pb-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-muted-foreground">
              Progetto · Inflazione HICP e retribuzioni UE
            </p>
            <Badge variant="secondary">Eurostat</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Potere d’acquisto dello stipendio
          </h1>
          <p className="text-sm text-muted-foreground">
            Misura l’erosione reale del potere d’acquisto a partire da ogni
            singolo aumento ricevuto (reset ad ogni aumento) e stima lo
            stipendio di recupero per l’anno successivo.
          </p>
        </header>

        <Card className="flex min-w-0 flex-col">
          <CardHeader className="border-b pb-4">
            <CardTitle className="text-lg">Parametri di calcolo</CardTitle>
            <CardDescription>
              Almeno uno stipendio con relativo anno di riferimento.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-5">
            <div className="space-y-2">
              <Label htmlFor="pp-country-select">Paese europeo</Label>
              <Select
                disabled={!datasets}
                onValueChange={(value) => value && handleCountryChange(value)}
                value={countryCode}
              >
                <SelectTrigger className="w-full" id="pp-country-select">
                  <SelectValue>
                    {(value) =>
                      countries.find((country) => country.code === value)
                        ?.name ?? countryName
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Inflazione da indice armonizzato Eurostat `CP00` (2015=100) e
                retribuzione media nazionale `nama_10r_2lp10`.
              </p>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Label>Serie storica stipendi ({entries.length})</Label>
                <Button
                  disabled={
                    !datasets || entries.length >= availableYears.length
                  }
                  onClick={handleAddEntry}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Plus aria-hidden="true" />
                  Aggiungi stipendio
                </Button>
              </div>

              <div className="space-y-3">
                {entries.map((entry, idx) => (
                  <div
                    className="grid grid-cols-[minmax(6.5rem,0.9fr)_minmax(0,1.2fr)_auto] items-end gap-2 rounded-xl border border-border bg-muted/20 p-3"
                    key={entry.id}
                  >
                    <div className="space-y-1.5">
                      <Label
                        className="text-xs"
                        htmlFor={`salary-year-${entry.id}`}
                      >
                        Anno #{idx + 1}
                      </Label>
                      <Select
                        disabled={!availableYears.length}
                        onValueChange={(value) => {
                          const year = Number(value)
                          if (Number.isFinite(year)) {
                            handleUpdateEntry(entry.id, { year })
                          }
                        }}
                        value={String(entry.year)}
                      >
                        <SelectTrigger
                          className="w-full"
                          id={`salary-year-${entry.id}`}
                        >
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

                    <div className="space-y-1.5">
                      <Label
                        className="text-xs"
                        htmlFor={`salary-amount-${entry.id}`}
                      >
                        Stipendio (€)
                      </Label>
                      <Input
                        id={`salary-amount-${entry.id}`}
                        min="1"
                        onChange={(event) =>
                          handleUpdateEntry(entry.id, {
                            amount: event.target.value,
                          })
                        }
                        placeholder="Es. 30000"
                        step="100"
                        type="number"
                        value={entry.amount}
                      />
                    </div>

                    <Button
                      aria-label={`Rimuovi stipendio ${idx + 1}`}
                      disabled={entries.length <= 1}
                      onClick={() => handleRemoveEntry(entry.id)}
                      size="icon"
                      title={
                        entries.length <= 1
                          ? 'È richiesto almeno uno stipendio'
                          : 'Rimuovi stipendio'
                      }
                      type="button"
                      variant="ghost"
                    >
                      <Trash aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="pp-next-year-inflation">
                  Inflazione attesa {summary ? summary.nextYear : 'anno succ.'}{' '}
                  (%)
                </Label>
                <Input
                  id="pp-next-year-inflation"
                  onChange={(event) =>
                    setExpectedInflationInput(event.target.value)
                  }
                  step="0.1"
                  type="number"
                  value={expectedInflationInput}
                />
                <p className="text-xs text-muted-foreground">
                  Ipotesi di scenario (precompilata sull’ultima variazione annua
                  osservata in {countryName}) per stimare lo stipendio di
                  recupero nell’anno successivo.
                </p>
              </div>

              {calculation.error ? (
                <div
                  className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
                  role="alert"
                >
                  {calculation.error}
                </div>
              ) : null}

              {loadError ? (
                <div
                  className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
                  role="alert"
                >
                  {loadError}
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </section>

      <section
        aria-label="Risultati e andamento potere d'acquisto"
        className="flex min-w-0 flex-col gap-5"
      >
        {summary ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  Delta accumulato post-aumento ({summary.latestYear})
                </CardDescription>
                <CardTitle
                  className={`text-2xl tabular-nums ${
                    summary.latestDeltaEur < 0
                      ? 'text-destructive'
                      : 'text-primary'
                  }`}
                >
                  {signedEuroFormat.format(summary.latestDeltaEur)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {percentFormat.format(summary.latestDeltaPct)}% rispetto al
                target dal {summary.latestCycleBaseYear} (
                {euroFormat.format(summary.latestStepTargetSalary)})
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  Prospettiva {summary.nextYear} (recupero)
                </CardDescription>
                <CardTitle className="text-2xl tabular-nums text-primary">
                  {euroFormat.format(summary.nextYearRecoveryStepEur)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {signedEuroFormat.format(summary.nextYearRecoveryStepRaiseEur)}{' '}
                ({percentFormat.format(summary.nextYearRecoveryStepRaisePct)}%)
                sul nominale per tornare al livello del{' '}
                {summary.latestCycleBaseYear}
                <span className="mt-1 block">
                  Recupero da {summary.baseYear}:{' '}
                  {euroFormat.format(summary.nextYearRecoveryCumulativeEur)}
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  Inflazione dal {summary.latestCycleBaseYear} al{' '}
                  {summary.latestYear}
                </CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {percentFormat.format(summary.sinceLastRaiseInflationPct)}%
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Cumulata dal {summary.baseYear}:{' '}
                {percentFormat.format(summary.cumulativeInflationPct)}%
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  Media retribuzioni {countryName}
                </CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {summary.nationalCompensationChangePct !== null
                    ? `${percentFormat.format(summary.nationalCompensationChangePct)}%`
                    : '—'}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary.nationalCompensationStartYear &&
                summary.nationalCompensationLatestYear &&
                summary.nationalCompensationLatestEur !== null
                  ? `${summary.nationalCompensationStartYear}–${summary.nationalCompensationLatestYear} · ${euroFormat.format(summary.nationalCompensationLatestEur)}/dip.`
                  : 'Serie media nazionale non disponibile'}
              </CardContent>
            </Card>
          </div>
        ) : null}

        <ZoomableChartPanel
          canZoom={points.length > 1}
          description={
            summary
              ? activeTab === 'purchasing-power'
                ? `${countryName} · erosione reale dall’ultimo aumento (reset ad ogni aumento) e prospettiva ${summary.nextYear} (${summary.baseYear}–${summary.nextYear})`
                : `${countryName} · retribuzione media annua per dipendente (Eurostat nama_10r_2lp10)`
              : 'Inserisci almeno uno stipendio valido per visualizzare il grafico.'
          }
          footer={
            summary ? (
              <>
                {activeTab === 'purchasing-power' ? (
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block size-3 rounded-xs opacity-45"
                        style={{ backgroundColor: 'var(--chart-3)' }}
                      />
                      Area verde: stipendio sopra o pari al target del ciclo
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block size-3 rounded-xs opacity-45"
                        style={{ backgroundColor: 'var(--chart-7)' }}
                      />
                      Area rossa: erosione accumulata dall’ultimo aumento
                    </span>
                  </div>
                ) : null}
                <details className="mt-4 rounded-lg border border-border px-3 py-2 text-sm">
                  <summary className="cursor-pointer font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    Mostra la tabella annuale dettagliata
                  </summary>
                  <div className="mt-3 max-h-64 overflow-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-2 pr-4 font-medium">Anno</th>
                          <th className="px-2 py-2 text-right font-medium">
                            Nominale
                          </th>
                          <th className="px-2 py-2 text-right font-medium">
                            Target (reset)
                          </th>
                          <th className="px-2 py-2 text-right font-medium">
                            Delta
                          </th>
                          <th className="px-2 py-2 text-right font-medium">
                            Prospettiva
                          </th>
                          {showCumulativeLine ? (
                            <th className="px-2 py-2 text-right font-medium">
                              Da anno {summary.baseYear}
                            </th>
                          ) : null}
                          <th className="py-2 pl-2 text-right font-medium">
                            Media paese
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {points.map((point) => (
                          <tr
                            className="border-b border-border/60 last:border-0"
                            key={point.year}
                          >
                            <th className="py-2 pr-4 font-normal">
                              {point.year}
                              {point.isProjection
                                ? ' (stima)'
                                : point.isSalaryChange
                                  ? ' (reset)'
                                  : ''}
                            </th>
                            <td className="px-2 py-2 text-right tabular-nums">
                              {point.nominalSalary !== null
                                ? euroFormat.format(point.nominalSalary)
                                : '—'}
                            </td>
                            <td className="px-2 py-2 text-right tabular-nums">
                              {point.stepTargetSalary !== null
                                ? euroFormat.format(point.stepTargetSalary)
                                : '—'}
                            </td>
                            <td
                              className={`px-2 py-2 text-right font-medium tabular-nums ${
                                (point.deltaEur ?? 0) < 0
                                  ? 'text-destructive'
                                  : 'text-primary'
                              }`}
                            >
                              {point.deltaEur !== null
                                ? signedEuroFormat.format(point.deltaEur)
                                : '—'}
                            </td>
                            <td className="px-2 py-2 text-right tabular-nums text-primary">
                              {point.projectedRecoverySalary !== null
                                ? euroFormat.format(
                                    point.projectedRecoverySalary,
                                  )
                                : '—'}
                            </td>
                            {showCumulativeLine ? (
                              <td className="px-2 py-2 text-right tabular-nums">
                                {point.inflationAdjustedSalary !== null
                                  ? euroFormat.format(
                                      point.inflationAdjustedSalary,
                                    )
                                  : '—'}
                              </td>
                            ) : null}
                            <td className="py-2 pl-2 text-right tabular-nums">
                              {point.nationalAvgCompensation !== null
                                ? euroFormat.format(
                                    point.nationalAvgCompensation,
                                  )
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
                <p className="mt-3 text-xs text-muted-foreground">
                  Nota metodologica: il target segue una baseline a gradini con
                  reset ad ogni aumento contrattuale inserito — negli anni in
                  cui lo stipendio resta invariato, il target viene rivalutato in
                  modo composto dall’ultimo aumento (`S_base × ∏(1 +
                  inflazione)` tramite indice HICP Eurostat `CP00`). La
                  prospettiva {summary.nextYear} applica al target{' '}
                  {summary.latestYear} l’inflazione attesa inserita nel form
                  (ipotesi di scenario, non dato Eurostat).
                </p>
              </>
            ) : null
          }
          hasObservations={points.length > 0}
          hasSelection={datasets !== null && calculation.error === null}
          headerExtra={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tabs
                onValueChange={(value) => {
                  if (
                    value === 'purchasing-power' ||
                    value === 'national-trend'
                  ) {
                    setActiveTab(value)
                  }
                }}
                value={activeTab}
              >
                <TabsList>
                  <TabsTrigger value="purchasing-power">
                    Erosione post-aumento e prospettiva
                  </TabsTrigger>
                  <TabsTrigger value="national-trend">
                    Andamento medio paese
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {activeTab === 'purchasing-power' ? (
                <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <Switch
                    checked={showCumulativeLine}
                    onCheckedChange={setShowCumulativeLine}
                    size="sm"
                  />
                  <span>Mostra inflazione cumulata (da anno iniziale)</span>
                </label>
              ) : null}
            </div>
          }
          resetZoomKey={`${countryCode}-${activeTab}-${summary?.baseYear ?? ''}-${showCumulativeLine}`}
          title={
            activeTab === 'purchasing-power'
              ? `Stipendio nominale, target a gradini e prospettiva ${summary?.nextYear ?? ''} · ${countryName}`
              : `Andamento storico medio retribuzioni · ${countryName}`
          }
        >
          {(chartSize) =>
            activeTab === 'purchasing-power' ? (
              <ChartContainer
                aria-label={`Confronto tra stipendio nominale, target rivalutato dall'ultimo aumento e prospettiva in ${countryName}`}
                className="aspect-auto min-h-full min-w-full"
                config={purchasingPowerChartConfig}
                role="group"
                style={{ width: chartSize, height: chartSize }}
              >
                <ComposedChart
                  accessibilityLayer
                  data={points}
                  margin={{ top: 12, right: 24, bottom: 8, left: 12 }}
                >
                  <defs>
                    <linearGradient
                      id={gradientId}
                      x1="0"
                      x2="1"
                      y1="0"
                      y2="0"
                    >
                      {gradientStops.map((stop, idx) => (
                        <stop
                          key={`${stop.offset}-${idx}`}
                          offset={stop.offset}
                          stopColor={stop.color}
                        />
                      ))}
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="4 4" />
                  <XAxis
                    allowDecimals={false}
                    dataKey="year"
                    tickLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    axisLine={false}
                    domain={['auto', 'auto']}
                    tickFormatter={(value: number) =>
                      compactEuroFormat.format(value)
                    }
                    tickLine={false}
                    tickMargin={8}
                    width={64}
                  />
                  <ChartTooltip
                    content={
                      <DeltaTooltipContent
                        baseYear={summary?.baseYear ?? 2018}
                        showCumulative={showCumulativeLine}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area
                    activeDot={false}
                    connectNulls={false}
                    dataKey="deltaRange"
                    dot={false}
                    fill={`url(#${gradientId})`}
                    fillOpacity={0.28}
                    isAnimationActive={false}
                    legendType="none"
                    stroke="none"
                    tooltipType="none"
                    type="linear"
                  />
                  <Line
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    dataKey="nominalSalary"
                    dot={{ r: 2.5 }}
                    name="nominalSalary"
                    stroke="var(--color-nominalSalary)"
                    strokeWidth={2.5}
                    type="linear"
                  />
                  <Line
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    dataKey="stepTargetSalary"
                    dot={{ r: 2.5 }}
                    name="stepTargetSalary"
                    stroke="var(--color-stepTargetSalary)"
                    strokeWidth={2.5}
                    type="linear"
                  />
                  <Line
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    dataKey="projectedRecoverySalary"
                    dot={{ r: 4 }}
                    name="projectedRecoverySalary"
                    stroke="var(--color-projectedRecoverySalary)"
                    strokeDasharray="6 4"
                    strokeWidth={2.5}
                    type="linear"
                  />
                  {showCumulativeLine ? (
                    <Line
                      activeDot={{ r: 5 }}
                      connectNulls={false}
                      dataKey="inflationAdjustedSalary"
                      dot={{ r: 2 }}
                      name="inflationAdjustedSalary"
                      stroke="var(--color-inflationAdjustedSalary)"
                      strokeDasharray="3 3"
                      strokeWidth={2}
                      type="linear"
                    />
                  ) : null}
                </ComposedChart>
              </ChartContainer>
            ) : (
              <ChartContainer
                aria-label={`Andamento medio retribuzioni in ${countryName}`}
                className="aspect-auto min-h-full min-w-full"
                config={nationalWageChartConfig}
                role="group"
                style={{ width: chartSize, height: chartSize }}
              >
                <LineChart
                  accessibilityLayer
                  data={observedPoints}
                  margin={{ top: 12, right: 24, bottom: 8, left: 12 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="4 4" />
                  <XAxis
                    allowDecimals={false}
                    dataKey="year"
                    tickLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    axisLine={false}
                    domain={['auto', 'auto']}
                    tickFormatter={(value: number) =>
                      compactEuroFormat.format(value)
                    }
                    tickLine={false}
                    tickMargin={8}
                    width={64}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value: unknown) =>
                          typeof value === 'number'
                            ? euroFormat.format(value)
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
                    dataKey="nationalAvgCompensation"
                    dot={{ r: 2.5 }}
                    name="nationalAvgCompensation"
                    stroke="var(--color-nationalAvgCompensation)"
                    strokeWidth={2.5}
                    type="linear"
                  />
                  <Line
                    activeDot={{ r: 5 }}
                    connectNulls={false}
                    dataKey="nationalBenchmarkSalary"
                    dot={{ r: 2.5 }}
                    name="nationalBenchmarkSalary"
                    stroke="var(--color-nationalBenchmarkSalary)"
                    strokeWidth={2.5}
                    type="linear"
                  />
                </LineChart>
              </ChartContainer>
            )
          }
        </ZoomableChartPanel>

        {datasets ? (
          <footer className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href={datasets.hicp.metadata.sourceUrl}
              rel="noreferrer"
              target="_blank"
            >
              Fonte inflazione · Eurostat prc_hicp_aind (CP00)
            </a>
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href={datasets.compensation.metadata.sourceUrl}
              rel="noreferrer"
              target="_blank"
            >
              Fonte retribuzioni · Eurostat nama_10r_2lp10
            </a>
          </footer>
        ) : null}
      </section>
    </div>
  )
}

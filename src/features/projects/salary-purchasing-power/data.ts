import { loadNormalizedDataset } from '@/data/loader'
import type { NormalizedDataset } from '@/data/model'
import type {
  CountryOption,
  PurchasingPowerDatasets,
  PurchasingPowerPoint,
  PurchasingPowerResult,
  SalaryEntry,
} from './types'

const countryDisplayNames = new Intl.DisplayNames(['it'], { type: 'region' })

function toIsoCountryCode(eurostatCode: string) {
  return eurostatCode === 'EL' ? 'GR' : eurostatCode
}

export function getCountryName(eurostatCode: string) {
  return (
    countryDisplayNames.of(toIsoCountryCode(eurostatCode)) ?? eurostatCode
  )
}

export async function loadPurchasingPowerDatasets(
  signal: AbortSignal,
): Promise<PurchasingPowerDatasets> {
  const [hicp, compensation] = await Promise.all([
    loadNormalizedDataset(
      'hicp-all-items-eurostat-eu.json',
      'hicp-all-items-index-eurostat-eu',
      signal,
    ),
    loadNormalizedDataset(
      'compensation-per-employee-eurostat-eu-countries.json',
      'compensation-per-employee-eurostat-eu-countries',
      signal,
    ),
  ])
  return { hicp, compensation }
}

export function getCountryOptions(
  datasets: PurchasingPowerDatasets,
): CountryOption[] {
  return datasets.hicp.territories
    .map((territory) => ({
      code: territory.id,
      name: getCountryName(territory.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'it'))
}

function getCountryYearMap(dataset: NormalizedDataset, countryCode: string) {
  const map = new Map<number, number>()
  for (const observation of dataset.observations) {
    if (observation.territoryId !== countryCode) continue
    map.set(Number(observation.period), observation.value)
  }
  return map
}

export function getCountryHicpYears(
  datasets: PurchasingPowerDatasets,
  countryCode: string,
): number[] {
  return [...getCountryYearMap(datasets.hicp, countryCode).keys()].sort(
    (a, b) => a - b,
  )
}

export function getLatestCountryYoyInflationPct(
  datasets: PurchasingPowerDatasets,
  countryCode: string,
): number {
  const hicpMap = getCountryYearMap(datasets.hicp, countryCode)
  const years = [...hicpMap.keys()].sort((a, b) => a - b)
  if (years.length < 2) return 2
  const latest = hicpMap.get(years[years.length - 1])
  const prev = hicpMap.get(years[years.length - 2])
  if (!latest || !prev || prev <= 0) return 2
  return Number((((latest / prev) - 1) * 100).toFixed(1))
}

export function parseSalaryAmount(raw: string): number | null {
  const normalized = raw.replaceAll(',', '.').trim()
  if (!normalized) return null
  const value = Number(normalized)
  if (!Number.isFinite(value) || value <= 0) return null
  return value
}

export function calculatePurchasingPower(
  datasets: PurchasingPowerDatasets,
  countryCode: string,
  entries: SalaryEntry[],
  expectedNextYearInflationPct: number,
): { result: PurchasingPowerResult | null; error: string | null } {
  if (entries.length === 0) {
    return {
      result: null,
      error: 'Inserisci almeno uno stipendio con il relativo anno.',
    }
  }

  const parsedEntries: Array<{ year: number; amount: number }> = []
  const seenYears = new Set<number>()

  for (const entry of entries) {
    const amount = parseSalaryAmount(entry.amount)
    if (amount === null) {
      return {
        result: null,
        error: 'Ogni stipendio deve essere un importo numerico positivo.',
      }
    }
    if (seenYears.has(entry.year)) {
      return {
        result: null,
        error: `Anno duplicato (${entry.year}): inserisci al massimo uno stipendio per anno.`,
      }
    }
    seenYears.add(entry.year)
    parsedEntries.push({ year: entry.year, amount })
  }

  parsedEntries.sort((a, b) => a.year - b.year)

  const hicpMap = getCountryYearMap(datasets.hicp, countryCode)
  const compMap = getCountryYearMap(datasets.compensation, countryCode)
  const availableHicpYears = [...hicpMap.keys()].sort((a, b) => a - b)

  if (availableHicpYears.length === 0) {
    return {
      result: null,
      error: 'Nessun dato di inflazione HICP disponibile per il paese scelto.',
    }
  }

  const baseYear = parsedEntries[0].year
  const initialSalary = parsedEntries[0].amount
  const latestHicpYear = availableHicpYears[availableHicpYears.length - 1]
  const baseHicp = hicpMap.get(baseYear)

  if (baseHicp === undefined || baseHicp <= 0) {
    return {
      result: null,
      error: `Indice HICP non disponibile per l'anno iniziale ${baseYear} nel paese selezionato.`,
    }
  }

  const baseComp = compMap.get(baseYear)
  const points: PurchasingPowerPoint[] = []
  let activeNominal = initialSalary
  let previousNominal = initialSalary
  let entryCursor = 0

  let cycleBaseYear = baseYear
  let cycleBaseSalary = initialSalary
  let cycleBaseHicp = baseHicp
  let sinceLastRaiseInflationPct = 0

  for (let year = baseYear; year <= latestHicpYear; year += 1) {
    while (
      entryCursor < parsedEntries.length &&
      parsedEntries[entryCursor].year <= year
    ) {
      activeNominal = parsedEntries[entryCursor].amount
      entryCursor += 1
    }

    const hicpValue = hicpMap.get(year)
    if (hicpValue === undefined || hicpValue <= 0) {
      previousNominal = activeNominal
      continue
    }

    const inflationFactor = hicpValue / baseHicp
    const realSalary = activeNominal / inflationFactor
    const inflationAdjustedSalary = initialSalary * inflationFactor

    let yoyInflationPct: number | null = 0
    if (year > baseYear) {
      const prevHicp = hicpMap.get(year - 1)
      if (prevHicp !== undefined && prevHicp > 0) {
        yoyInflationPct = (hicpValue / prevHicp - 1) * 100
      } else {
        yoyInflationPct = null
      }
    }

    let isSalaryChange = false
    let previousCycleTargetAtChange: number | null = null
    let raiseRecoveryDeltaEur: number | null = null
    let stepTargetSalary: number

    if (year > baseYear && activeNominal !== previousNominal) {
      isSalaryChange = true
      previousCycleTargetAtChange =
        cycleBaseSalary * (hicpValue / cycleBaseHicp)
      raiseRecoveryDeltaEur = activeNominal - previousCycleTargetAtChange

      // Reset del ciclo sull'aumento ricevuto nell'anno corrente.
      cycleBaseYear = year
      cycleBaseSalary = activeNominal
      cycleBaseHicp = hicpValue
      stepTargetSalary = activeNominal
      sinceLastRaiseInflationPct = 0
    } else {
      // Rivalutazione composta da (cycleBaseYear + 1) fino a `year` tramite rapporto HICP.
      const cycleFactor = hicpValue / cycleBaseHicp
      stepTargetSalary = cycleBaseSalary * cycleFactor
      sinceLastRaiseInflationPct = (cycleFactor - 1) * 100
    }

    const deltaEur = activeNominal - stepTargetSalary
    const deltaPct =
      stepTargetSalary > 0 ? (deltaEur / stepTargetSalary) * 100 : 0
    const deltaRange: [number, number] = [
      Math.min(activeNominal, stepTargetSalary),
      Math.max(activeNominal, stepTargetSalary),
    ]

    const nationalAvg = compMap.get(year) ?? null
    const nationalBenchmarkSalary =
      nationalAvg !== null && baseComp !== undefined && baseComp > 0
        ? initialSalary * (nationalAvg / baseComp)
        : null

    points.push({
      year,
      isProjection: false,
      isSalaryChange,
      cycleBaseYear,
      nominalSalary: activeNominal,
      realSalary,
      inflationAdjustedSalary,
      stepTargetSalary,
      previousCycleTargetAtChange,
      raiseRecoveryDeltaEur,
      projectedRecoverySalary: null,
      yoyInflationPct,
      deltaEur,
      deltaPct,
      deltaRange,
      hicpIndex: hicpValue,
      cumulativeInflationPct: (inflationFactor - 1) * 100,
      nationalAvgCompensation: nationalAvg,
      nationalBenchmarkSalary,
    })

    previousNominal = activeNominal
  }

  if (points.length === 0) {
    return {
      result: null,
      error: 'Impossibile costruire la serie storica per il periodo scelto.',
    }
  }

  const latestPoint = points[points.length - 1]
  const safeExpectedInflation = Number.isFinite(expectedNextYearInflationPct)
    ? expectedNextYearInflationPct
    : 0
  const nextYearFactor = 1 + safeExpectedInflation / 100

  const latestStepTarget = latestPoint.stepTargetSalary ?? initialSalary
  const latestNominal = latestPoint.nominalSalary ?? initialSalary
  const latestCumAdj = latestPoint.inflationAdjustedSalary ?? initialSalary

  // Ancora la linea di prospettiva sull'ultimo punto osservato per continuità visiva.
  latestPoint.projectedRecoverySalary = latestStepTarget

  const nextYearRecoveryStepEur = latestStepTarget * nextYearFactor
  const nextYearRecoveryStepRaiseEur = nextYearRecoveryStepEur - latestNominal
  const nextYearRecoveryStepRaisePct =
    latestNominal > 0 ? (nextYearRecoveryStepRaiseEur / latestNominal) * 100 : 0

  const nextYearRecoveryCumulativeEur = latestCumAdj * nextYearFactor
  const nextYearRecoveryCumulativeRaiseEur =
    nextYearRecoveryCumulativeEur - latestNominal
  const nextYearRecoveryCumulativeRaisePct =
    latestNominal > 0
      ? (nextYearRecoveryCumulativeRaiseEur / latestNominal) * 100
      : 0

  const nextYear = latestPoint.year + 1
  points.push({
    year: nextYear,
    isProjection: true,
    isSalaryChange: false,
    cycleBaseYear: null,
    nominalSalary: null,
    realSalary: null,
    inflationAdjustedSalary: null,
    stepTargetSalary: null,
    previousCycleTargetAtChange: null,
    raiseRecoveryDeltaEur: null,
    projectedRecoverySalary: nextYearRecoveryStepEur,
    yoyInflationPct: safeExpectedInflation,
    deltaEur: null,
    deltaPct: null,
    deltaRange: null,
    hicpIndex: null,
    cumulativeInflationPct: null,
    nationalAvgCompensation: null,
    nationalBenchmarkSalary: null,
  })

  const compPoints = points.filter(
    (point) => point.nationalAvgCompensation !== null,
  )
  const firstCompPoint = compPoints[0] ?? null
  const lastCompPoint = compPoints[compPoints.length - 1] ?? null

  const nationalCompensationChangePct =
    firstCompPoint?.nationalAvgCompensation &&
    lastCompPoint?.nationalAvgCompensation
      ? ((lastCompPoint.nationalAvgCompensation -
          firstCompPoint.nationalAvgCompensation) /
          firstCompPoint.nationalAvgCompensation) *
        100
      : null

  return {
    result: {
      points,
      summary: {
        baseYear,
        latestYear: latestPoint.year,
        nextYear,
        latestCycleBaseYear: cycleBaseYear,
        initialSalary,
        latestNominalSalary: latestNominal,
        latestRealSalary: latestPoint.realSalary ?? initialSalary,
        latestInflationAdjustedSalary: latestCumAdj,
        latestStepTargetSalary: latestStepTarget,
        latestYoyInflationPct: latestPoint.yoyInflationPct,
        sinceLastRaiseInflationPct,
        latestDeltaEur: latestPoint.deltaEur ?? 0,
        latestDeltaPct: latestPoint.deltaPct ?? 0,
        cumulativeInflationPct: latestPoint.cumulativeInflationPct ?? 0,
        expectedNextYearInflationPct: safeExpectedInflation,
        nextYearRecoveryStepEur,
        nextYearRecoveryStepRaiseEur,
        nextYearRecoveryStepRaisePct,
        nextYearRecoveryCumulativeEur,
        nextYearRecoveryCumulativeRaiseEur,
        nextYearRecoveryCumulativeRaisePct,
        nationalCompensationStartYear: firstCompPoint?.year ?? null,
        nationalCompensationLatestYear: lastCompPoint?.year ?? null,
        nationalCompensationStartEur:
          firstCompPoint?.nationalAvgCompensation ?? null,
        nationalCompensationLatestEur:
          lastCompPoint?.nationalAvgCompensation ?? null,
        nationalCompensationChangePct,
      },
    },
    error: null,
  }
}

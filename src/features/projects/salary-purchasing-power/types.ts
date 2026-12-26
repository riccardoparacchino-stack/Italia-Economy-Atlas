import type { NormalizedDataset } from '@/data/model'

export type PurchasingPowerDatasets = {
  hicp: NormalizedDataset
  compensation: NormalizedDataset
}

export type SalaryEntry = {
  id: string
  year: number
  amount: string
}

export type CountryOption = {
  code: string
  name: string
}

export type PurchasingPowerPoint = {
  year: number
  isProjection: boolean
  isSalaryChange: boolean
  cycleBaseYear: number | null
  nominalSalary: number | null
  realSalary: number | null
  inflationAdjustedSalary: number | null
  stepTargetSalary: number | null
  previousCycleTargetAtChange: number | null
  raiseRecoveryDeltaEur: number | null
  projectedRecoverySalary: number | null
  yoyInflationPct: number | null
  deltaEur: number | null
  deltaPct: number | null
  deltaRange: [number, number] | null
  hicpIndex: number | null
  cumulativeInflationPct: number | null
  nationalAvgCompensation: number | null
  nationalBenchmarkSalary: number | null
}

export type PurchasingPowerSummary = {
  baseYear: number
  latestYear: number
  nextYear: number
  latestCycleBaseYear: number
  initialSalary: number
  latestNominalSalary: number
  latestRealSalary: number
  latestInflationAdjustedSalary: number
  latestStepTargetSalary: number
  latestYoyInflationPct: number | null
  sinceLastRaiseInflationPct: number
  latestDeltaEur: number
  latestDeltaPct: number
  cumulativeInflationPct: number
  expectedNextYearInflationPct: number
  nextYearRecoveryStepEur: number
  nextYearRecoveryStepRaiseEur: number
  nextYearRecoveryStepRaisePct: number
  nextYearRecoveryCumulativeEur: number
  nextYearRecoveryCumulativeRaiseEur: number
  nextYearRecoveryCumulativeRaisePct: number
  nationalCompensationStartYear: number | null
  nationalCompensationLatestYear: number | null
  nationalCompensationStartEur: number | null
  nationalCompensationLatestEur: number | null
  nationalCompensationChangePct: number | null
}

export type PurchasingPowerResult = {
  points: PurchasingPowerPoint[]
  summary: PurchasingPowerSummary
}

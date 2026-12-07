export type BenchmarkIndicator = 'householdIncome' | 'employeeCompensation'

export type YearRange = {
  from: number
  to: number
}

export type MacroregionSummary = {
  id: string
  name: string
  householdIncome: number | undefined
  employeeCompensation: number | undefined
  referenceYear: number
}

export type TrendPoint = {
  year: number
  householdIncome: number | null
  employeeCompensation: number | null
}

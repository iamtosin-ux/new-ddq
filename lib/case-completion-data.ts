export type CompletionPoint = {
  period: string
  thisPeriod: number
  previousPeriod: number
}

export const completionTrend: CompletionPoint[] = [
  { period: "Wk 1", thisPeriod: 36, previousPeriod: 41 },
  { period: "Wk 2", thisPeriod: 35, previousPeriod: 42 },
  { period: "Wk 3", thisPeriod: 34, previousPeriod: 40 },
  { period: "Wk 4", thisPeriod: 33, previousPeriod: 39 },
  { period: "Wk 5", thisPeriod: 31, previousPeriod: 39 },
  { period: "Wk 6", thisPeriod: 29, previousPeriod: 38 },
  { period: "Wk 7", thisPeriod: 27, previousPeriod: 37 },
  { period: "Wk 8", thisPeriod: 24, previousPeriod: 36 },
]

export const thisPeriodAvgDays = completionTrend[completionTrend.length - 1].thisPeriod
export const previousPeriodAvgDays = completionTrend[completionTrend.length - 1].previousPeriod

export type TeammateCompletionStat = {
  initials: string
  avgDays: number
  casesClosed: number
}

export const teammateCompletionStats: TeammateCompletionStat[] = [
  { initials: "SO", avgDays: 21, casesClosed: 9 },
  { initials: "PK", avgDays: 26, casesClosed: 5 },
  { initials: "AR", avgDays: 32, casesClosed: 6 },
  { initials: "JM", avgDays: 39, casesClosed: 4 },
]

export const teamAvgDays = Math.round(
  teammateCompletionStats.reduce((sum, s) => sum + s.avgDays * s.casesClosed, 0) /
    teammateCompletionStats.reduce((sum, s) => sum + s.casesClosed, 0),
)

export type CaseOutcomePoint = {
  period: string
  early: number
  onTime: number
  overdue: number
}

// Counts of DDQ cases closed each week, by deadline outcome (not percentages —
// the chart derives % share or raw counts from these depending on the selected view).
export const caseOutcomesByWeek: CaseOutcomePoint[] = [
  { period: "Wk 1", early: 12, onTime: 8, overdue: 6 },
  { period: "Wk 2", early: 13, onTime: 7, overdue: 5 },
  { period: "Wk 3", early: 15, onTime: 8, overdue: 5 },
  { period: "Wk 4", early: 14, onTime: 7, overdue: 4 },
  { period: "Wk 5", early: 17, onTime: 8, overdue: 4 },
  { period: "Wk 6", early: 16, onTime: 7, overdue: 3 },
  { period: "Wk 7", early: 18, onTime: 8, overdue: 2 },
  { period: "Wk 8", early: 18, onTime: 6, overdue: 3 },
]

export type BufferBucket = {
  bucket: string
  count: number
  overdue: boolean
}

export const bufferAtClose: BufferBucket[] = [
  { bucket: "−10+", count: 3, overdue: true },
  { bucket: "−9…−5", count: 4, overdue: true },
  { bucket: "−4…−1", count: 4, overdue: true },
  { bucket: "0…2", count: 14, overdue: false },
  { bucket: "3…5", count: 22, overdue: false },
  { bucket: "6…9", count: 27, overdue: false },
  { bucket: "10…14", count: 18, overdue: false },
  { bucket: "15+", count: 9, overdue: false },
]

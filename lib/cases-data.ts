export type CaseStatus = "draft" | "in-progress" | "complete" | "overdue"

export type DdqCase = {
  id: string
  lp: string
  description: string
  fund: string
  team: string
  assignees: string[]
  createdAt: string
  deadline: string
  answered: number
  total: number
  draft?: boolean
}

export const cases: DdqCase[] = [
  {
    id: "ontario-teachers",
    lp: "Ontario Teachers",
    description: "Pension fund onboarding",
    fund: "Apollo Alternatives Fund III",
    team: "Legal",
    assignees: ["SO", "AR"],
    createdAt: "2026-05-12",
    deadline: "2026-06-30",
    answered: 5,
    total: 14,
  },
  {
    id: "calpers",
    lp: "Calpers Pension Trust",
    description: "Institutional LP DDQ — Q2",
    fund: "Apollo Alternatives Fund III",
    team: "Compliance",
    assignees: ["SO"],
    createdAt: "2026-06-01",
    deadline: "2026-08-05",
    answered: 32,
    total: 32,
  },
  {
    id: "norinchukin",
    lp: "Norinchukin Bank",
    description: "Meridian Global Opportunities — LP DDQ",
    fund: "Meridian Growth Fund II",
    team: "Tax",
    assignees: ["SO", "AR", "PK", "JM"],
    createdAt: "2026-06-15",
    deadline: "2026-09-29",
    answered: 0,
    total: 9,
    draft: true,
  },
  {
    id: "cdpq",
    lp: "CDPQ",
    description: "Annual re-underwriting",
    fund: "Meridian Growth Fund II",
    team: "Finance",
    assignees: ["SO", "AR"],
    createdAt: "2026-05-20",
    deadline: "2026-07-10",
    answered: 8,
    total: 15,
  },
  {
    id: "gic",
    lp: "GIC Private Limited",
    description: "Sovereign LP due diligence",
    fund: "Celestial Fund IX",
    team: "Legal",
    assignees: ["SO"],
    createdAt: "2026-07-01",
    deadline: "2026-08-20",
    answered: 10,
    total: 10,
  },
  {
    id: "pggm",
    lp: "PGGM",
    description: "ESG-focused DDQ for co-investment",
    team: "Compliance",
    fund: "Celestial Fund IX",
    assignees: ["SO", "AR", "PK"],
    createdAt: "2026-07-05",
    deadline: "2026-10-15",
    answered: 2,
    total: 11,
    draft: true,
  },
]

export const statusMeta: Record<CaseStatus, { label: string; badgeClass: string }> = {
  draft: {
    label: "Draft",
    badgeClass: "bg-status-neutral text-status-neutral-foreground",
  },
  "in-progress": {
    label: "In progress",
    badgeClass: "bg-status-info/15 text-status-info",
  },
  complete: {
    label: "Completed",
    badgeClass: "bg-status-positive/15 text-status-positive",
  },
  overdue: {
    label: "Overdue",
    badgeClass: "bg-status-critical/15 text-status-critical",
  },
}

export const allStatuses: CaseStatus[] = ["draft", "in-progress", "complete", "overdue"]

export function daysBetween(a: Date, b: Date) {
  const strip = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return Math.round((strip(a) - strip(b)) / 86_400_000)
}

export function getStatus(c: DdqCase, today: Date): CaseStatus {
  if (c.draft) return "draft"
  if (c.answered >= c.total) return "complete"
  if (daysBetween(new Date(c.deadline), today) < 0) return "overdue"
  return "in-progress"
}

export function deadlineTag(deadline: string, today: Date) {
  const diff = daysBetween(new Date(deadline), today)
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, overdue: true }
  if (diff === 0) return { label: "Due today", overdue: false }
  return { label: `${diff} days left`, overdue: false }
}

/** Status pill text: for "overdue", folds in the day count (e.g. "27d overdue"). */
export function statusLabelFor(status: CaseStatus, deadline: string, today: Date) {
  if (status === "overdue") {
    const days = Math.abs(daysBetween(new Date(deadline), today))
    return `${days}d overdue`
  }
  return statusMeta[status].label
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

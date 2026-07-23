export type LpStatus = "Active" | "Archived"

export type Lp = {
  id: string
  name: string
  contactEmail: string
  tags: string[]
  status: LpStatus
}

export const lpTagOptions = [
  "Sovereign Wealth",
  "Pension Fund",
  "Family Office",
  "Insurance",
  "Endowment",
  "Fund of Funds",
] as const

export const initialLps: Lp[] = [
  {
    id: "ontario-teachers",
    name: "Ontario Teachers",
    contactEmail: "ddq@ontarioteachers.example",
    tags: [],
    status: "Active",
  },
  {
    id: "calpers-pension-trust",
    name: "Calpers Pension Trust",
    contactEmail: "diligence@calpers.example",
    tags: [],
    status: "Active",
  },
  {
    id: "norinchukin-bank",
    name: "Norinchukin Bank",
    contactEmail: "ir@norinchukin.example",
    tags: [],
    status: "Active",
  },
  {
    id: "cdpq",
    name: "CDPQ",
    contactEmail: "ddq@cdpq.example",
    tags: [],
    status: "Active",
  },
  {
    id: "gic-private-limited",
    name: "GIC Private Limited",
    contactEmail: "diligence@gic.example",
    tags: [],
    status: "Active",
  },
  {
    id: "pggm",
    name: "PGGM",
    contactEmail: "ir@pggm.example",
    tags: [],
    status: "Active",
  },
]

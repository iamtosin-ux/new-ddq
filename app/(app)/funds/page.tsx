"use client"

import { useMemo, useState } from "react"
import {
  PageWrapper,
  PageContent,
  PageHeader,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderDescription,
  PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Card, CardContent } from "@/components/vui/card"
import { Button } from "@/components/vui/button"
import { Badge } from "@/components/vui/badge"
import { Input } from "@/components/vui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/vui/select"
import { cases } from "@/lib/cases-data"
import { cn } from "@/lib/utils"
import { PlusIcon, SearchIcon } from "lucide-react"

type FundStatus = "published" | "draft"

type Fund = {
  id: string
  name: string
  type: "Closed-ended" | "Open-ended"
  ticker: string
  assetClass: string
  status: FundStatus
  gradient: [string, string]
}

const funds: Fund[] = [
  {
    id: "apollo-alternatives-iii",
    name: "Apollo Alternatives Fund III",
    type: "Closed-ended",
    ticker: "APOLLO-III",
    assetClass: "Private equity",
    status: "published",
    gradient: ["var(--avatar-color-1)", "var(--avatar-color-2)"],
  },
  {
    id: "meridian-growth-ii",
    name: "Meridian Growth Fund II",
    type: "Closed-ended",
    ticker: "MER-GRW-II",
    assetClass: "Growth equity",
    status: "published",
    gradient: ["var(--avatar-color-3)", "var(--avatar-color-4)"],
  },
  {
    id: "celestial-ix",
    name: "Celestial Fund IX",
    type: "Open-ended",
    ticker: "CELEST-IX",
    assetClass: "Private credit",
    status: "draft",
    gradient: ["var(--avatar-color-2)", "var(--avatar-color-4)"],
  },
]

const statusMeta: Record<FundStatus, { label: string; badgeClass: string }> = {
  published: {
    label: "Published",
    badgeClass: "bg-status-positive/15 text-status-positive",
  },
  draft: {
    label: "Draft",
    badgeClass: "bg-status-info/15 text-status-info",
  },
}

function investorCount(fundName: string) {
  return new Set(cases.filter((c) => c.fund === fundName).map((c) => c.lp)).size
}

export default function FundsPage() {
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [assetClassFilter, setAssetClassFilter] = useState("all")

  const assetClasses = useMemo(() => Array.from(new Set(funds.map((f) => f.assetClass))), [])

  const filtered = funds.filter((fund) => {
    const matchesQuery = fund.name.toLowerCase().includes(query.trim().toLowerCase())
    const matchesStatus = statusFilter === "all" || fund.status === statusFilter
    const matchesAssetClass = assetClassFilter === "all" || fund.assetClass === assetClassFilter
    return matchesQuery && matchesStatus && matchesAssetClass
  })

  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>Funds</PageHeaderTitle>
          <PageHeaderDescription>Add and manage your funds</PageHeaderDescription>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button>
            <PlusIcon />
            Add fund
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <PageContent className="border-t-0! pt-0!">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
          <Select value={assetClassFilter} onValueChange={setAssetClassFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All asset classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All asset classes</SelectItem>
              {assetClasses.map((assetClass) => (
                <SelectItem key={assetClass} value={assetClass}>
                  {assetClass}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No funds match these filters.
            </CardContent>
          </Card>
        ) : (
          <Card className="gap-0 border-none py-0 shadow-none">
            <CardContent className="divide-y px-0">
              {filtered.map((fund) => {
                const status = statusMeta[fund.status]
                const investors = investorCount(fund.name)
                return (
                  <div key={fund.id} className="flex items-center gap-4 px-6 py-4">
                    <div
                      className="size-12 shrink-0 rounded-lg"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${fund.gradient[0]}, ${fund.gradient[1]})`,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{fund.name}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary">{fund.type}</Badge>
                        <Badge variant="secondary">{fund.ticker}</Badge>
                        <Badge variant="secondary">{fund.assetClass}</Badge>
                      </div>
                    </div>
                    <Badge variant="secondary" className={cn("shrink-0", status.badgeClass)}>
                      {status.label}
                    </Badge>
                    <div className="w-28 shrink-0 text-right">
                      <p className="text-xs text-muted-foreground">Investors</p>
                      <p className="font-semibold">{investors}</p>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        )}
      </PageContent>
    </PageWrapper>
  )
}

"use client"

import { useState, type ReactNode } from "react"
import { Badge } from "@/components/vui/badge"
import { Button } from "@/components/vui/button"
import { Card, CardContent } from "@/components/vui/card"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/vui/table"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/vui/select"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/vui/dropdown-menu"
import { cn } from "@/lib/utils"
import {
  workloadItems,
  workloadStatusMeta,
  workloadTeams,
  teamMemberNames,
  type WorkloadItem,
} from "@/lib/workload-data"
import { formatDate } from "@/lib/cases-data"
import { AverageCaseTimeChart } from "@/components/case-completion-chart"
import { CaseOutcomesChart, BufferAtCloseChart } from "@/components/case-outcome-charts"
import { TeammateAvatar, AssigneeAvatars } from "@/components/active-cases-table"
import {
  ChevronDownIcon,
  ArrowUpDownIcon,
  FileQuestionIcon,
  ChartColumnIcon,
  BellIcon,
  SearchIcon,
  XIcon,
  PlusIcon,
} from "lucide-react"

type Filter = { type: "all" } | { type: "team"; value: string } | { type: "person"; value: string }
type SortKey = "question" | "lp" | "fund" | "status" | "due"

const dateRangeOptions = [
  { value: "7d", label: "Last 7 days", weeks: 1 },
  { value: "30d", label: "Last 30 days", weeks: 4 },
  { value: "90d", label: "Last 90 days", weeks: 8 },
] as const

function computeTeamStats(items: WorkloadItem[], team: string, today: Date) {
  const teamItems = items.filter((item) => item.team === team)
  const total = teamItems.length
  const signedOff = teamItems.filter((item) => item.status === "Approved").length
  const open = total - signedOff
  const overdue = teamItems.filter(
    (item) => item.status !== "Approved" && new Date(item.due) < today,
  ).length
  const assignees = Array.from(new Set(teamItems.map((item) => item.assignee)))
  const pct = total ? (signedOff / total) * 100 : 0
  return { total, signedOff, open, overdue, assignees, pct }
}

function TeamSidebarCard({
  team,
  stats,
  active,
  onClick,
}: {
  team: string
  stats: ReturnType<typeof computeTeamStats>
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col gap-2 rounded-md px-3 py-3 text-left transition-colors",
        active ? "bg-foreground/5" : "hover:bg-muted/50",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{team}</span>
        {stats.overdue > 0 ? (
          <Badge className="bg-status-critical text-white">{stats.overdue} overdue</Badge>
        ) : (
          <span className="text-sm text-muted-foreground">
            {stats.signedOff}/{stats.total}
          </span>
        )}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${stats.pct}%` }} />
      </div>
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>{stats.open} open</span>
          {stats.assignees.length > 0 && <AssigneeAvatars assignees={stats.assignees} />}
        </div>
        <span>
          {stats.signedOff}/{stats.total} signed off
        </span>
      </div>
    </button>
  )
}

function SidebarRow({
  label,
  count,
  active,
  onClick,
  leading,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
  leading?: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
        active ? "bg-foreground/5 font-medium" : "hover:bg-muted/50",
      )}
    >
      {leading}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <Badge variant="secondary" className="shrink-0 rounded-full px-1.5 text-xs">
        {count}
      </Badge>
    </button>
  )
}

function SortableHead({
  label,
  sortKeyName,
  sortKey,
  sortDir,
  onSort,
}: {
  label: string
  sortKeyName: SortKey
  sortKey: SortKey
  sortDir: "asc" | "desc"
  onSort: (key: SortKey) => void
}) {
  return (
    <TableHead>
      <button
        type="button"
        onClick={() => onSort(sortKeyName)}
        className={cn(
          "flex items-center gap-1 transition-colors hover:text-foreground",
          sortKey === sortKeyName && "text-foreground",
        )}
      >
        {label}
        <ArrowUpDownIcon
          className={cn(
            "size-3 opacity-50 transition-transform",
            sortKey === sortKeyName && sortDir === "desc" && "rotate-180",
          )}
        />
      </button>
    </TableHead>
  )
}

function computeDelta(label: string, current: number) {
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = (hash << 5) - hash + label.charCodeAt(i)
    hash |= 0
  }
  const pctChange = ((((hash % 60) + 60) % 60) - 20) / 100
  const previous = Math.max(0, Math.round(current / (1 + pctChange)))
  return current - previous
}

function StatCard({
  value,
  label,
  delta,
}: {
  value: string
  label: string
  delta: number
}) {
  return (
    <Card className="py-5" style={{ "--card-radius": "1rem" } as React.CSSProperties}>
      <CardContent className="flex items-center justify-between gap-3 px-5">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold">{value}</span>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        {delta !== 0 && (
          <Badge
            variant="secondary"
            className={cn(
              "shrink-0",
              delta > 0
                ? "bg-status-positive/15 text-status-positive"
                : "bg-status-critical/15 text-status-critical",
            )}
          >
            {delta > 0 ? "+" : ""}
            {delta} vs 30d
          </Badge>
        )}
      </CardContent>
    </Card>
  )
}

export default function WorkloadPage() {
  const [view, setView] = useState<"questions" | "analytics">("questions")
  const [dateRange, setDateRange] = useState<string>("30d")
  const rangeWeeks =
    dateRangeOptions.find((option) => option.value === dateRange)?.weeks ?? 4
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<Filter>({ type: "all" })
  const [sortKey, setSortKey] = useState<SortKey>("due")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  function toggleGroup(group: string) {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  const people = Object.keys(teamMemberNames)

  const peopleCounts = Object.fromEntries(
    people.map((initials) => [
      initials,
      workloadItems.filter((i) => i.assignee === initials).length,
    ]),
  )

  const [today] = useState(() => new Date())

  const peopleOverdueCounts = Object.fromEntries(
    people.map((initials) => [
      initials,
      workloadItems.filter(
        (i) => i.assignee === initials && i.status !== "Approved" && new Date(i.due) < today,
      ).length,
    ]),
  )

  const filteredItems = workloadItems.filter((item) => {
    if (filter.type === "team") return item.team === filter.value
    if (filter.type === "person") return item.assignee === filter.value
    return true
  })

  const totalQuestionsCount = filteredItems.length
  const caseCount = new Set(filteredItems.map((item) => item.lp)).size
  const unansweredCount = filteredItems.filter((item) => item.status === "Unanswered").length
  const inProgressCount = filteredItems.filter(
    (item) => item.status === "Revision requested",
  ).length
  const pendingReviewCount = filteredItems.filter(
    (item) => item.status === "Ready for review",
  ).length
  const approvedCount = filteredItems.filter((item) => item.status === "Approved").length

  const searchedItems = searchQuery.trim()
    ? filteredItems.filter(
        (item) =>
          item.question.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.lp.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.fund.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : filteredItems

  const sortedItems = [...searchedItems].sort((a, b) => {
    let result = 0
    if (sortKey === "question") result = a.question.localeCompare(b.question)
    else if (sortKey === "lp") result = a.lp.localeCompare(b.lp)
    else if (sortKey === "fund") result = a.fund.localeCompare(b.fund)
    else if (sortKey === "status") result = a.status.localeCompare(b.status)
    else result = new Date(a.due).getTime() - new Date(b.due).getTime()
    return sortDir === "asc" ? result : -result
  })

  const filterLabel =
    filter.type === "team"
      ? filter.value
      : filter.type === "person"
        ? "Assigned Workload"
        : "All Questions"

  return (
    <div className="flex h-svh">
      <aside className="flex w-[21.6rem] shrink-0 flex-col border-r">
        <div className="flex h-16 shrink-0 items-center border-b px-4">
          <h2 className="font-semibold">Workload</h2>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-3">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-0.5">
              <SidebarRow
                label="All questions"
                count={workloadItems.length}
                active={filter.type === "all"}
                onClick={() => setFilter({ type: "all" })}
              />
            </div>
            <div>
              <button
                type="button"
                onClick={() => toggleGroup("team")}
                className="flex w-full items-center gap-1 px-3 pb-1 text-left"
              >
                <ChevronDownIcon
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform",
                    collapsedGroups.has("team") && "-rotate-90",
                  )}
                />
                <span className="text-xs font-medium text-muted-foreground">By team</span>
              </button>
              {!collapsedGroups.has("team") && (
                <div className="flex flex-col gap-1">
                  {workloadTeams.map((team) => (
                    <TeamSidebarCard
                      key={team}
                      team={team}
                      stats={computeTeamStats(workloadItems, team, today)}
                      active={filter.type === "team" && filter.value === team}
                      onClick={() => setFilter({ type: "team", value: team })}
                    />
                  ))}
                </div>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => toggleGroup("person")}
                className="flex w-full items-center gap-1 px-3 pb-1 text-left"
              >
                <ChevronDownIcon
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform",
                    collapsedGroups.has("person") && "-rotate-90",
                  )}
                />
                <span className="text-xs font-medium text-muted-foreground">
                  Assigned Workload
                </span>
              </button>
              {!collapsedGroups.has("person") && (
                <div className="flex flex-col gap-0.5">
                  {people.map((initials) => {
                    const active = filter.type === "person" && filter.value === initials
                    const overdue = peopleOverdueCounts[initials]
                    return (
                      <button
                        key={initials}
                        type="button"
                        onClick={() => setFilter({ type: "person", value: initials })}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
                          active ? "bg-foreground/5 font-medium" : "hover:bg-muted/50",
                        )}
                      >
                        <TeammateAvatar initials={initials} className="size-6" />
                        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                          <span className="truncate">
                            {teamMemberNames[initials]}{" "}
                            <span className="text-muted-foreground">
                              · {peopleCounts[initials]} questions
                            </span>
                          </span>
                          {overdue > 0 && (
                            <Badge className="shrink-0 bg-status-critical text-white">
                              {overdue} overdue
                            </Badge>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-6">
          <div className="flex items-center gap-2">
            <Button
              variant={view === "questions" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("questions")}
            >
              <FileQuestionIcon />
              Questions
              <Badge variant="secondary" className="rounded-full px-1.5 text-xs">
                {sortedItems.length}
              </Badge>
            </Button>
            <Button
              variant={view === "analytics" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("analytics")}
            >
              <ChartColumnIcon />
              Analytics
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <BellIcon />
              Notifications
            </Button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-6">
            {view === "questions" ? (
              <div className="flex flex-col gap-6">
                <h2 className="text-2xl font-semibold text-foreground">{filterLabel}</h2>

                {searchOpen ? (
                  <div className="flex items-center gap-2">
                    <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search questions, LPs, and funds..."
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Close search"
                      onClick={() => {
                        setSearchOpen(false)
                        setSearchQuery("")
                      }}
                    >
                      <XIcon />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Select
                        value={filter.type === "team" ? filter.value : "all"}
                        onValueChange={(value) =>
                          setFilter(
                            value === "all" ? { type: "all" } : { type: "team", value },
                          )
                        }
                      >
                        <SelectTrigger size="sm" className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          {workloadTeams.map((team) => (
                            <SelectItem key={team} value={team}>
                              {team}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {filter.type !== "person" && (
                        <div className="ml-1 flex items-center -space-x-2">
                          {(filter.type === "team"
                            ? computeTeamStats(workloadItems, filter.value, today).assignees
                            : people
                          ).map((initials) => (
                            <button
                              key={initials}
                              type="button"
                              onClick={() => setFilter({ type: "person", value: initials })}
                              aria-label={teamMemberNames[initials]}
                              className="inline-flex shrink-0 items-center justify-center rounded-full"
                            >
                              <TeammateAvatar
                                initials={initials}
                                showStatus={false}
                                className="size-7 transition-all"
                              />
                            </button>
                          ))}
                          <button
                            type="button"
                            aria-label="Add team member"
                            className="ml-1 flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                          >
                            <PlusIcon className="size-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Search questions"
                        onClick={() => setSearchOpen(true)}
                      >
                        <SearchIcon />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label="Sort">
                            <ArrowUpDownIcon />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSortKey("due")
                              setSortDir("asc")
                            }}
                          >
                            Due date
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSortKey("question")
                              setSortDir("asc")
                            }}
                          >
                            Question
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSortKey("status")
                              setSortDir("asc")
                            }}
                          >
                            Status
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSortKey("lp")
                              setSortDir("asc")
                            }}
                          >
                            LP
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )}

                {sortedItems.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-sm text-muted-foreground">
                      Nothing assigned here right now.
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="gap-0 border-none py-0 shadow-none">
                    <CardContent className="px-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <SortableHead
                              label="Question"
                              sortKeyName="question"
                              sortKey={sortKey}
                              sortDir={sortDir}
                              onSort={toggleSort}
                            />
                            <SortableHead
                              label="LP"
                              sortKeyName="lp"
                              sortKey={sortKey}
                              sortDir={sortDir}
                              onSort={toggleSort}
                            />
                            <SortableHead
                              label="Fund"
                              sortKeyName="fund"
                              sortKey={sortKey}
                              sortDir={sortDir}
                              onSort={toggleSort}
                            />
                            <SortableHead
                              label="Status"
                              sortKeyName="status"
                              sortKey={sortKey}
                              sortDir={sortDir}
                              onSort={toggleSort}
                            />
                            <SortableHead
                              label="Due date"
                              sortKeyName="due"
                              sortKey={sortKey}
                              sortDir={sortDir}
                              onSort={toggleSort}
                            />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedItems.map((item: WorkloadItem) => (
                            <TableRow key={item.id}>
                              <TableCell className="py-4">
                                <p className="font-medium">{item.question}</p>
                                <p className="text-xs text-muted-foreground">{item.qNumber}</p>
                              </TableCell>
                              <TableCell className="py-4 text-muted-foreground">
                                {item.lp}
                              </TableCell>
                              <TableCell className="py-4 text-muted-foreground">
                                {item.fund}
                              </TableCell>
                              <TableCell className="py-4">
                                <Badge
                                  variant="secondary"
                                  className={workloadStatusMeta[item.status].badgeClass}
                                >
                                  {item.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="py-4 text-muted-foreground">
                                {formatDate(item.due)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <div className="mx-auto flex max-w-[62.4rem] flex-col gap-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">Analytics</h3>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger size="sm" className="w-40">
                      <SelectValue placeholder="Date range" />
                    </SelectTrigger>
                    <SelectContent>
                      {dateRangeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <StatCard
                    value={String(totalQuestionsCount)}
                    label="Total questions"
                    delta={computeDelta("Total questions", totalQuestionsCount)}
                  />
                  <StatCard
                    value={String(caseCount)}
                    label="Cases"
                    delta={computeDelta("Cases", caseCount)}
                  />
                  <StatCard
                    value={String(unansweredCount)}
                    label="Unanswered"
                    delta={computeDelta("Unanswered", unansweredCount)}
                  />
                  <StatCard
                    value={String(inProgressCount)}
                    label="In progress"
                    delta={computeDelta("In progress", inProgressCount)}
                  />
                  <StatCard
                    value={String(pendingReviewCount)}
                    label="Pending review"
                    delta={computeDelta("Pending review", pendingReviewCount)}
                  />
                  <StatCard
                    value={String(approvedCount)}
                    label="Approved"
                    delta={computeDelta("Approved", approvedCount)}
                  />
                </div>
                <AverageCaseTimeChart weeks={rangeWeeks} />
                <CaseOutcomesChart weeks={rangeWeeks} />
                <BufferAtCloseChart />
              </div>
            )}
        </div>
      </div>
    </div>
  )
}

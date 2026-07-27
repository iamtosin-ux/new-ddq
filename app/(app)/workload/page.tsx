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
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/vui/dropdown-menu"
import { cn } from "@/lib/utils"
import { solidCategoryClassFor } from "@/lib/category-colors"
import {
  workloadItems,
  workloadStatusMeta,
  workloadTeams,
  teamMemberNames,
  type WorkloadItem,
  type WorkloadStatus,
} from "@/lib/workload-data"
import { formatDate, deadlineTag } from "@/lib/cases-data"
import { TeammateAvatar, AssigneeAvatars } from "@/components/active-cases-table"
import {
  ChevronDownIcon,
  ArrowUpDownIcon,
  BellIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"

type Filter = { type: "all" } | { type: "team"; value: string } | { type: "person"; value: string }
type SortKey = "question" | "team" | "lp" | "fund" | "status" | "due"

const allWorkloadStatuses: WorkloadStatus[] = [
  "Unanswered",
  "Ready for review",
  "Revision requested",
  "Approved",
]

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
          {stats.signedOff}/{stats.total} approved
        </span>
      </div>
    </button>
  )
}

function MetricCard({ value, label }: { value: string; label: string }) {
  return (
    <Card className="gap-1.5 py-5">
      <CardContent className="space-y-1.5 px-5">
        <p className="text-2xl font-semibold">{value}</p>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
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


export default function WorkloadPage() {
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<Filter>({ type: "all" })
  const [statusFilter, setStatusFilter] = useState<Set<WorkloadStatus>>(
    new Set(allWorkloadStatuses),
  )
  const [sortKey, setSortKey] = useState<SortKey>("team")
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

  function toggleStatusFilter(status: WorkloadStatus, checked: boolean) {
    setStatusFilter((prev) => {
      const next = new Set(prev)
      if (checked) next.add(status)
      else next.delete(status)
      return next
    })
  }

  const statusFilterLabel =
    statusFilter.size === allWorkloadStatuses.length
      ? "All statuses"
      : statusFilter.size === 0
        ? "No statuses"
        : `${statusFilter.size} statuses`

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
    if (!statusFilter.has(item.status)) return false
    if (filter.type === "team") return item.team === filter.value
    if (filter.type === "person") return item.assignee === filter.value
    return true
  })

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
    else if (sortKey === "team") result = a.team.localeCompare(b.team)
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
        ? teamMemberNames[filter.value]
        : "All team workload"

  const caseCount = new Set(sortedItems.map((item) => item.lp)).size
  const unansweredCount = sortedItems.filter((item) => item.status === "Unanswered").length
  const overdueCount = sortedItems.filter(
    (item) => item.status !== "Approved" && deadlineTag(item.due, today).overdue,
  ).length

  return (
    <div className="flex h-svh overflow-x-auto">
      <aside className="flex w-64 shrink-0 flex-col border-r lg:w-[21.6rem]">
        <div className="flex h-16 shrink-0 items-center border-b px-4">
          <h2 className="font-semibold">Workload</h2>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-3">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-0.5">
              <SidebarRow
                label="All team workload"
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
                  By Contributors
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

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-6">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-lg font-semibold">{filterLabel}</h1>
            <Badge variant="secondary" className="shrink-0 rounded-full px-1.5 text-xs">
              {sortedItems.length}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-sm" aria-label="Notifications">
              <BellIcon />
            </Button>
          </div>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <MetricCard value={String(caseCount)} label="Cases" />
                  <MetricCard value={String(sortedItems.length)} label="Total questions" />
                  <MetricCard value={String(unansweredCount)} label="Unanswered" />
                  <MetricCard value={String(overdueCount)} label="Overdue" />
                </div>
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
                      {filter.type === "team" ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="w-36 justify-between font-normal">
                              {statusFilterLabel}
                              <ChevronDownIcon className="size-3.5 text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuLabel>Status</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {allWorkloadStatuses.map((status) => (
                              <DropdownMenuCheckboxItem
                                key={status}
                                checked={statusFilter.has(status)}
                                onCheckedChange={(checked) => toggleStatusFilter(status, checked)}
                              >
                                {status}
                              </DropdownMenuCheckboxItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Select
                          value="all"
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
                      )}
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
                            {filter.type === "all" && (
                              <SortableHead
                                label="Team"
                                sortKeyName="team"
                                sortKey={sortKey}
                                sortDir={sortDir}
                                onSort={toggleSort}
                              />
                            )}
                            {filter.type === "all" && <TableHead>Contributor</TableHead>}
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
                          {sortedItems.map((item: WorkloadItem) => {
                            const dueTag = deadlineTag(item.due, today)
                            const isOverdue = item.status !== "Approved" && dueTag.overdue
                            return (
                              <TableRow key={item.id}>
                                <TableCell className="py-4">
                                  <p className="font-medium">{item.question}</p>
                                  <p className="text-xs text-muted-foreground">{item.qNumber}</p>
                                </TableCell>
                                {filter.type === "all" && (
                                  <TableCell className="py-4">
                                    <Badge
                                      variant="secondary"
                                      className={cn(
                                        "border-transparent text-category-foreground",
                                        solidCategoryClassFor(item.team),
                                      )}
                                    >
                                      {item.team}
                                    </Badge>
                                  </TableCell>
                                )}
                                {filter.type === "all" && (
                                  <TableCell className="py-4">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFilter({ type: "person", value: item.assignee })
                                      }
                                      aria-label={`Filter by ${teamMemberNames[item.assignee]}`}
                                      className="rounded-full"
                                    >
                                      <TeammateAvatar initials={item.assignee} className="size-6" />
                                    </button>
                                  </TableCell>
                                )}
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
                                <TableCell className="py-4">
                                  <p className="text-muted-foreground">{formatDate(item.due)}</p>
                                  {isOverdue && (
                                    <Badge
                                      variant="secondary"
                                      className="mt-1 bg-status-critical/15 text-status-critical"
                                    >
                                      {dueTag.label}
                                    </Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </div>
        </div>
      </div>
    </div>
  )
}

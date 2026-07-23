"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { PageWrapper, PageContent } from "@/components/vui/layout/page-layout"
import { usePageHeader } from "@/components/page-header-context"
import { Card, CardContent } from "@/components/vui/card"
import { Button } from "@/components/vui/button"
import { Badge } from "@/components/vui/badge"
import { Progress } from "@/components/vui/progress"
import { AssigneeAvatars } from "@/components/active-cases-table"
import { NewDdqDialog } from "@/components/new-ddq-dialog"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/vui/select"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/vui/table"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/vui/dropdown-menu"
import { cn } from "@/lib/utils"
import {
  cases,
  statusMeta,
  allStatuses,
  getStatus,
  deadlineTag,
  daysBetween,
  formatDate,
  type CaseStatus,
  type DdqCase,
} from "@/lib/cases-data"
import {
  Building2Icon,
  CalendarIcon,
  LayoutGridIcon,
  ListIcon,
  ChevronDownIcon,
} from "lucide-react"

function CaseCard({ item, today }: { item: DdqCase & { status: CaseStatus }; today: Date }) {
  const status = statusMeta[item.status]
  const pct = (item.answered / item.total) * 100
  const diff = daysBetween(new Date(item.deadline), today)
  const countLabel =
    diff < 0
      ? `${Math.abs(diff)} ${Math.abs(diff) === 1 ? "day" : "days"}`
      : diff === 0
        ? "Due today"
        : `${diff} ${diff === 1 ? "day" : "days"} left`
  return (
    <Link href={`/cases/${item.id}`} className="block">
      <Card className="py-5 transition-colors hover:bg-muted/50">
        <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-medium">{item.lp}</p>
            <p className="truncate text-xs text-muted-foreground">{item.description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {diff !== 0 && (
              <span
                className={cn(
                  "text-xs whitespace-nowrap",
                  diff < 0 ? "font-medium text-status-critical" : "text-muted-foreground",
                )}
              >
                {countLabel}
              </span>
            )}
            <Badge variant="secondary" className={status.badgeClass}>
              {status.label}
            </Badge>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-5">
          <span className="flex items-center gap-1">
            <Building2Icon className="size-3 shrink-0" />
            {item.fund}
          </span>
          <span className="flex items-center gap-1">
            <CalendarIcon className="size-3 shrink-0" />
            Created {formatDate(item.createdAt)}
          </span>
        </div>
        <AssigneeAvatars assignees={item.assignees} />
        <div className="flex items-center gap-2">
          <Progress
            value={pct}
            className="h-1.5 *:data-[slot=progress-indicator]:bg-status-positive"
          />
          <span className="shrink-0 text-xs text-muted-foreground">
            {item.answered}/{item.total} done
          </span>
        </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function MultiSelectFilter<T extends string>({
  label,
  options,
  labelFor,
  selected,
  onToggle,
}: {
  label: string
  options: T[]
  labelFor: (value: T) => string
  selected: Record<string, boolean>
  onToggle: (value: T, checked: boolean) => void
}) {
  const selectedCount = options.filter((option) => selected[option]).length
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          {label}
          {selectedCount < options.length && (
            <Badge variant="secondary" className="px-1.5 text-[10px]">
              {selectedCount}
            </Badge>
          )}
          <ChevronDownIcon className="size-3.5 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option}
            checked={selected[option]}
            onCheckedChange={(checked) => onToggle(option, checked)}
          >
            {labelFor(option)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function CasesPage() {
  const router = useRouter()
  const [view, setView] = useState<"grid" | "list">("list")
  const [fundFilter, setFundFilter] = useState("all")
  const [selectedStatuses, setSelectedStatuses] = useState<Record<CaseStatus, boolean>>({
    draft: true,
    "in-progress": true,
    complete: true,
    overdue: true,
  })
  const [sortBy, setSortBy] = useState<"deadline" | "created" | "completion">("deadline")

  const teams = useMemo(() => Array.from(new Set(cases.map((c) => c.team))), [])
  const [selectedTeams, setSelectedTeams] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(teams.map((team) => [team, true])),
  )

  const [today] = useState(() => new Date())
  const funds = useMemo(() => Array.from(new Set(cases.map((c) => c.fund))), [])

  const withStatus = useMemo(
    () => cases.map((c) => ({ ...c, status: getStatus(c, today) })),
    [today],
  )

  const filtered = useMemo(() => {
    return withStatus
      .filter((c) => fundFilter === "all" || c.fund === fundFilter)
      .filter((c) => selectedStatuses[c.status])
      .filter((c) => selectedTeams[c.team])
      .sort((a, b) => {
        if (sortBy === "deadline") {
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        }
        if (sortBy === "created") {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        }
        return a.answered / a.total - b.answered / b.total
      })
  }, [withStatus, fundFilter, selectedStatuses, selectedTeams, sortBy])

  usePageHeader(
    <h1 className="truncate text-lg font-semibold">DDQ Cases</h1>,
    <NewDdqDialog />,
  )

  return (
    <PageWrapper variant="full">
      <PageContent className="border-t-0! pt-0!">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Select value={fundFilter} onValueChange={setFundFilter}>
              <SelectTrigger size="sm">
                <SelectValue placeholder="Fund" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All funds</SelectItem>
                {funds.map((fund) => (
                  <SelectItem key={fund} value={fund}>
                    {fund}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <MultiSelectFilter
              label="Status"
              options={allStatuses}
              labelFor={(status) => statusMeta[status].label}
              selected={selectedStatuses}
              onToggle={(status, checked) =>
                setSelectedStatuses((prev) => ({ ...prev, [status]: checked }))
              }
            />
            <MultiSelectFilter
              label="Team"
              options={teams}
              labelFor={(team) => team}
              selected={selectedTeams}
              onToggle={(team, checked) =>
                setSelectedTeams((prev) => ({ ...prev, [team]: checked }))
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger size="sm">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="deadline">Deadline</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="completion">Completion rate</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex h-8 items-center divide-x overflow-hidden rounded-md border">
              <Button
                variant={view === "grid" ? "secondary" : "ghost"}
                size="icon-sm"
                className="rounded-none"
                aria-label="Grid view"
                onClick={() => setView("grid")}
              >
                <LayoutGridIcon />
              </Button>
              <Button
                variant={view === "list" ? "secondary" : "ghost"}
                size="icon-sm"
                className="rounded-none"
                aria-label="List view"
                onClick={() => setView("list")}
              >
                <ListIcon />
              </Button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No cases match these filters.
            </CardContent>
          </Card>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <CaseCard key={item.id} item={item} today={today} />
            ))}
          </div>
        ) : (
          <Card className="gap-0 border-none py-0 shadow-none">
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Fund</TableHead>
                    <TableHead>Contributors</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Deadline</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => {
                    const tag = deadlineTag(item.deadline, today)
                    const status = statusMeta[item.status]
                    const pct = (item.answered / item.total) * 100
                    return (
                      <TableRow
                        key={item.id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/cases/${item.id}`)}
                      >
                        <TableCell className="py-4">
                          <p className="font-medium">{item.lp}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.description}
                          </p>
                        </TableCell>
                        <TableCell className="py-4">
                          {formatDate(item.createdAt)}
                        </TableCell>
                        <TableCell className="py-4 text-muted-foreground">
                          {item.fund}
                        </TableCell>
                        <TableCell className="py-4">
                          <AssigneeAvatars assignees={item.assignees} />
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex items-center gap-2">
                            <Progress
                      value={pct}
                      className="h-1.5 w-16 *:data-[slot=progress-indicator]:bg-status-positive"
                    />
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                              {item.answered}/{item.total}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant="secondary" className={status.badgeClass}>
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell
                          className={cn(
                            "py-4",
                            tag.overdue && "font-medium text-status-critical",
                          )}
                        >
                          {tag.label}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </PageContent>
    </PageWrapper>
  )
}

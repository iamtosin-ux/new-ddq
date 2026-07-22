"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/vui/card"
import { Badge } from "@/components/vui/badge"
import { Button } from "@/components/vui/button"
import { Progress } from "@/components/vui/progress"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/vui/avatar"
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from "@/components/vui/dropdown-menu"
import { SettingsIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type CaseStatus = "overdue" | "in-progress" | "on-track"

const caseStatusBadgeClass: Record<CaseStatus, string> = {
  overdue: "bg-status-critical/15 text-status-critical",
  "in-progress": "bg-status-info/15 text-status-info",
  "on-track": "bg-status-positive/15 text-status-positive",
}

const caseStatusLabel: Record<CaseStatus, string> = {
  overdue: "Overdue",
  "in-progress": "In progress",
  "on-track": "On track",
}

type CaseDeadline = {
  name: string
  status: CaseStatus
  team: string
  assignees: string[]
  due: string
  dueDate: string
  answered: number
  total: number
}

const caseDeadlines: CaseDeadline[] = [
  {
    name: "Ontario Teachers",
    status: "overdue",
    team: "Legal",
    assignees: ["SO", "AR"],
    due: "30 Jun",
    dueDate: "2026-06-30",
    answered: 3,
    total: 12,
  },
  {
    name: "Calpers Pension Trust",
    status: "in-progress",
    team: "Compliance",
    assignees: ["SO"],
    due: "5 Aug",
    dueDate: "2026-08-05",
    answered: 6,
    total: 12,
  },
  {
    name: "Norinchukin Bank",
    status: "on-track",
    team: "Tax",
    assignees: ["SO", "AR", "PK", "JM"],
    due: "29 Sep",
    dueDate: "2026-09-29",
    answered: 0,
    total: 9,
  },
  {
    name: "CDPQ",
    status: "overdue",
    team: "Finance",
    assignees: ["SO", "AR"],
    due: "10 Jul",
    dueDate: "2026-07-10",
    answered: 8,
    total: 15,
  },
  {
    name: "GIC Private Limited",
    status: "in-progress",
    team: "Legal",
    assignees: ["SO"],
    due: "20 Aug",
    dueDate: "2026-08-20",
    answered: 4,
    total: 10,
  },
  {
    name: "PGGM",
    status: "on-track",
    team: "Compliance",
    assignees: ["SO", "AR", "PK"],
    due: "15 Oct",
    dueDate: "2026-10-15",
    answered: 2,
    total: 11,
  },
]

const caseColumns = [
  { key: "assignees", label: "Contributors" },
  { key: "progress", label: "Progress" },
  { key: "status", label: "Status" },
  { key: "deadline", label: "Deadline" },
] as const

type CaseColumnKey = (typeof caseColumns)[number]["key"]

export const teamMembers: Record<string, { color: string; image?: string; online: boolean }> = {
  SO: { color: "bg-avatar-color-1", image: "https://i.pravatar.cc/64?img=47", online: true },
  AR: { color: "bg-avatar-color-2", online: false },
  PK: { color: "bg-avatar-color-3", online: true },
  JM: { color: "bg-avatar-color-4", image: "https://i.pravatar.cc/64?img=33", online: false },
}

export function TeammateAvatar({
  initials,
  className,
  showStatus = true,
}: {
  initials: string
  className?: string
  showStatus?: boolean
}) {
  const member = teamMembers[initials]
  return (
    <div className="relative inline-flex shrink-0">
      <Avatar className={cn("size-6 border-2 border-background", className)}>
        {member?.image && <AvatarImage src={member.image} alt={initials} />}
        <AvatarFallback className={cn("text-[10px] text-white", member?.color)}>
          {initials}
        </AvatarFallback>
      </Avatar>
      {showStatus && (
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 size-2 rounded-full border-2 border-background",
            member?.online ? "bg-status-positive" : "bg-status-neutral-foreground/40",
          )}
        />
      )}
    </div>
  )
}

export function AssigneeAvatars({ assignees }: { assignees: string[] }) {
  const visible = assignees.slice(0, 2)
  const overflow = assignees.length - visible.length
  return (
    <div className="flex -space-x-2">
      {visible.map((initials, i) => (
        <TeammateAvatar key={i} initials={initials} showStatus={false} />
      ))}
      {overflow > 0 && (
        <Avatar className="size-6 border-2 border-background">
          <AvatarFallback className="text-[10px]">+{overflow}</AvatarFallback>
        </Avatar>
      )}
    </div>
  )
}

function CaseCell({ item, columnKey }: { item: CaseDeadline; columnKey: CaseColumnKey }) {
  switch (columnKey) {
    case "status":
      return (
        <Badge variant="secondary" className={caseStatusBadgeClass[item.status]}>
          {caseStatusLabel[item.status]}
        </Badge>
      )
    case "assignees":
      return <AssigneeAvatars assignees={item.assignees} />
    case "deadline":
      return <span>{item.due}</span>
    case "progress":
      return (
        <div className="flex items-center gap-2">
          <Progress
            value={(item.answered / item.total) * 100}
            className="h-1.5 w-16 bg-muted *:data-[slot=progress-indicator]:bg-status-positive"
          />
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {item.answered}/{item.total}
          </span>
        </div>
      )
  }
}

const sortedCaseDeadlines = [...caseDeadlines].sort(
  (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
)

const defaultVisibleColumns: Record<CaseColumnKey, boolean> = {
  assignees: true,
  progress: true,
  status: true,
  deadline: true,
}

function CaseTable({
  visibleColumns = defaultVisibleColumns,
}: {
  visibleColumns?: Record<CaseColumnKey, boolean>
}) {
  const columns = caseColumns.filter((column) => visibleColumns[column.key])
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Case</TableHead>
          {columns.map((column) => (
            <TableHead key={column.key}>{column.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedCaseDeadlines.map((item) => (
          <TableRow key={item.name}>
            <TableCell className="py-4 font-medium">{item.name}</TableCell>
            {columns.map((column) => (
              <TableCell key={column.key} className="py-4">
                <CaseCell item={item} columnKey={column.key} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function ColumnSettingsMenu({
  visibleColumns,
  onToggle,
}: {
  visibleColumns: Record<CaseColumnKey, boolean>
  onToggle: (key: CaseColumnKey, checked: boolean) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Customize columns">
          <SettingsIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {caseColumns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.key}
            checked={visibleColumns[column.key]}
            onCheckedChange={(checked) => onToggle(column.key, checked)}
          >
            {column.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ActiveCasesToolbarAndTable() {
  return <CaseTable />
}

export function ActiveCasesTable() {
  const [visibleColumns, setVisibleColumns] =
    useState<Record<CaseColumnKey, boolean>>(defaultVisibleColumns)

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center justify-between py-5">
        <CardTitle>Active cases</CardTitle>
        <ColumnSettingsMenu
          visibleColumns={visibleColumns}
          onToggle={(key, checked) =>
            setVisibleColumns((prev) => ({ ...prev, [key]: checked }))
          }
        />
      </CardHeader>
      <CardContent className="px-4">
        <CaseTable visibleColumns={visibleColumns} />
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/vui/card"
import { Badge } from "@/components/vui/badge"
import { cn } from "@/lib/utils"
import { ChevronDownIcon, type LucideIcon } from "lucide-react"

export type QuestionStatus = "unanswered" | "in-progress" | "done"

export const statusBadgeClass: Record<QuestionStatus, string> = {
  unanswered: "bg-status-neutral text-status-neutral-foreground",
  "in-progress": "bg-status-info/15 text-status-info",
  done: "bg-status-positive/15 text-status-positive",
}

export const statusLabel: Record<QuestionStatus, string> = {
  unanswered: "Unanswered",
  "in-progress": "In progress",
  done: "Completed",
}

export function TodayTimerIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.00004 14.6667C11.6819 14.6667 14.6667 11.6819 14.6667 8C14.6667 4.3181 11.6819 1.33333 8.00004 1.33333C4.31814 1.33333 1.33337 4.3181 1.33337 8C1.33337 11.6819 4.31814 14.6667 8.00004 14.6667ZM8.50004 4.66667C8.50004 4.39052 8.27618 4.16667 8.00004 4.16667C7.7239 4.16667 7.50004 4.39052 7.50004 4.66667V8C7.50004 8.21521 7.63776 8.40628 7.84193 8.47434L9.84193 9.14101C10.1039 9.22833 10.3871 9.08675 10.4744 8.82478C10.5617 8.56281 10.4201 8.27965 10.1582 8.19232L8.50004 7.63962V4.66667Z"
        fill="currentColor"
      />
    </svg>
  )
}

function OverdueAlertIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12ZM11 17C11 16.4477 11.4477 16 12 16C12.5523 16 13 16.4477 13 17C13 17.5523 12.5523 18 12 18C11.4477 18 11 17.5523 11 17ZM11.25 14C11.25 14.4142 11.5858 14.75 12 14.75C12.4142 14.75 12.75 14.4142 12.75 14L12.75 7C12.75 6.58579 12.4142 6.25 12 6.25C11.5858 6.25 11.25 6.58579 11.25 7L11.25 14Z"
        fill="currentColor"
      />
    </svg>
  )
}

function CompletedCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
        fill="currentColor"
      />
    </svg>
  )
}

export type GroupIconMeta = {
  Icon: LucideIcon | typeof TodayTimerIcon
  iconClass: string
}

export const groupIconMeta: Record<string, GroupIconMeta> = {
  Today: {
    Icon: TodayTimerIcon,
    iconClass: "text-status-warning",
  },
  Overdue: {
    Icon: OverdueAlertIcon,
    iconClass: "text-status-critical",
  },
  Upcoming: {
    Icon: TodayTimerIcon,
    iconClass: "text-muted-foreground",
  },
  Completed: {
    Icon: CompletedCheckIcon,
    iconClass: "text-status-positive",
  },
}

export const doneIconMeta: GroupIconMeta = groupIconMeta.Completed

export type AssignedItem = {
  case: string
  question: string
  status: QuestionStatus
  due: string
  dueDate?: string
  overdue?: boolean
}

export function daysBetween(a: Date, b: Date) {
  const strip = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return Math.round((strip(a) - strip(b)) / 86_400_000)
}

export const todoGroups: { label: string; items: AssignedItem[] }[] = [
  {
    label: "Today",
    items: [
      {
        case: "Ontario Teachers",
        question: "Provide the fund's AUM as of the most recent quarter.",
        status: "unanswered",
        due: "Today",
      },
      {
        case: "Calpers Pension Trust",
        question: "Confirm the fund's current AUM and investor concentration.",
        status: "unanswered",
        due: "Today",
      },
      {
        case: "Norinchukin Bank",
        question: "Provide the names and titles of key investment personnel.",
        status: "in-progress",
        due: "Today",
      },
    ],
  },
  {
    label: "Overdue",
    items: [
      {
        case: "Ontario Teachers",
        question: "Describe your investment strategy.",
        status: "in-progress",
        due: "15 Jun",
        dueDate: "2026-06-15",
        overdue: true,
      },
    ],
  },
  {
    label: "Upcoming",
    items: [
      {
        case: "Calpers Pension Trust",
        question: "Summarize the fund's key person provisions.",
        status: "in-progress",
        due: "5 Aug",
      },
      {
        case: "Norinchukin Bank",
        question:
          "Provide a brief history of the firm, including its founding date and ownership structure.",
        status: "unanswered",
        due: "29 Sep",
      },
    ],
  },
]

export const doneItems: AssignedItem[] = [
  {
    case: "Ontario Teachers",
    question: "Describe the GP's ESG policy.",
    status: "done",
    due: "18 Jun",
  },
  {
    case: "Norinchukin Bank",
    question: "List the fund's key service providers.",
    status: "done",
    due: "2 Jul",
  },
]

export const questionGroups: { label: string; items: AssignedItem[] }[] = [
  ...todoGroups,
  { label: "Completed", items: doneItems },
]

export function TaskRow({
  item,
  meta,
  today,
}: {
  item: AssignedItem
  meta: GroupIconMeta
  today: Date
}) {
  const overdueDays = item.overdue && item.dueDate ? daysBetween(today, new Date(item.dueDate)) : 0
  return (
    <div className="flex items-center gap-3 py-3">
      <meta.Icon className={cn("size-4 shrink-0", meta.iconClass)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{item.question}</p>
        <p className="truncate text-xs text-muted-foreground">{item.case}</p>
      </div>
      <Badge variant="secondary" className={cn("shrink-0", statusBadgeClass[item.status])}>
        {statusLabel[item.status]}
      </Badge>
      <span
        className={cn(
          "shrink-0 text-xs",
          item.overdue ? "font-medium text-status-critical" : "text-muted-foreground",
        )}
      >
        {item.overdue ? `${overdueDays} days overdue` : item.due}
      </span>
    </div>
  )
}

const tabs = [
  { key: "todo", label: "To Do" },
  { key: "done", label: "Done" },
] as const

export function AssignedToMeCard() {
  const [activeTab, setActiveTab] = useState<"todo" | "done">("todo")
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    Today: true,
    Overdue: false,
    Upcoming: false,
  })
  const [today] = useState(() => new Date())

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-col gap-5 py-5">
        <CardTitle>Assigned to me</CardTitle>
        <div role="tablist" className="flex w-full items-center gap-4 border-b">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "-mb-px border-b-2 pb-2 text-sm font-medium transition-colors",
                activeTab === tab.key
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="max-h-96 overflow-y-auto px-6">
        {activeTab === "todo" ? (
          <div className="flex flex-col gap-4">
            {todoGroups.map((group) => {
              const expanded = expandedGroups[group.label]
              return (
                <div key={group.label}>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedGroups((prev) => ({
                        ...prev,
                        [group.label]: !prev[group.label],
                      }))
                    }
                    className="flex w-full items-center gap-2 py-1 text-left"
                  >
                    <ChevronDownIcon
                      className={cn(
                        "size-3.5 text-muted-foreground transition-transform",
                        !expanded && "-rotate-90",
                      )}
                    />
                    <span className="text-sm font-medium">{group.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {group.items.length}
                    </span>
                  </button>
                  {expanded && (
                    <div className="divide-y">
                      {group.items.map((item, i) => (
                        <TaskRow
                          key={i}
                          item={item}
                          meta={groupIconMeta[group.label]}
                          today={today}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="divide-y">
            {doneItems.map((item, i) => (
              <TaskRow key={i} item={item} meta={doneIconMeta} today={today} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

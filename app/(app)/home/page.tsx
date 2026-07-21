"use client"

import { useState } from "react"
import Link from "next/link"
import {
  PageWrapper,
  PageContent,
  PageHeader,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Card, CardHeader, CardContent } from "@/components/vui/card"
import { Button } from "@/components/vui/button"
import { ActiveCasesToolbarAndTable } from "@/components/active-cases-table"
import {
  todoGroups,
  doneItems,
  groupIconMeta,
  doneIconMeta,
  TaskRow,
} from "@/components/assigned-to-me"
import { cases } from "@/lib/cases-data"
import { cn } from "@/lib/utils"
import {
  PlusIcon,
  ChevronDownIcon,
  ListTodoIcon,
  FolderKanbanIcon,
  LibraryIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

const assignedCount = todoGroups.reduce((sum, group) => sum + group.items.length, 0)

const overviewCards: { title: string; value: string; icon: LucideIcon; href?: string }[] = [
  {
    title: "DDQ Cases",
    value: String(cases.length),
    icon: FolderKanbanIcon,
    href: "/cases",
  },
  { title: "Knowledge Libraries", value: "3", icon: LibraryIcon, href: "/libraries" },
  { title: "My workload", value: String(assignedCount), icon: ListTodoIcon },
  { title: "Team workload", value: "12", icon: UsersIcon },
]

const tabs = [
  { key: "todo", label: "To Do" },
  { key: "done", label: "Done" },
  { key: "active-cases", label: "Active cases" },
] as const

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"todo" | "done" | "active-cases">("todo")
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    Today: true,
    Overdue: false,
    Upcoming: false,
  })
  const [today] = useState(() => new Date())

  return (
    <PageWrapper variant="focused" className="max-w-[66.56rem]!">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>Good morning, Samara</PageHeaderTitle>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button>
            <PlusIcon />
            New DDQ
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-2 gap-4">
          {overviewCards.map((card) => {
            const body = (
              <CardContent className="flex items-center justify-between gap-4 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <card.icon className="size-4 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium">{card.title}</p>
                </div>
                <span className="text-2xl font-semibold">{card.value}</span>
              </CardContent>
            )
            return (
              <Card
                key={card.title}
                className="py-0"
                style={{ "--card-radius": "1rem" } as React.CSSProperties}
              >
                {card.href ? (
                  <Link href={card.href} className="block">
                    {body}
                  </Link>
                ) : (
                  body
                )}
              </Card>
            )
          })}
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium">Assigned to me</h2>
          <Link
            href="/workload"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </Link>
        </div>
        <Card className="gap-0 py-0">
          <CardHeader className="py-5">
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
          <CardContent className={cn("pb-5", activeTab === "active-cases" ? "px-4" : "px-6")}>
            {activeTab === "todo" && (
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
            )}
            {activeTab === "done" && (
              <div className="divide-y">
                {doneItems.map((item, i) => (
                  <TaskRow key={i} item={item} meta={doneIconMeta} today={today} />
                ))}
              </div>
            )}
            {activeTab === "active-cases" && <ActiveCasesToolbarAndTable />}
          </CardContent>
        </Card>
      </PageContent>
    </PageWrapper>
  )
}

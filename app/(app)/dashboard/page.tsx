import Link from "next/link"
import {
  PageWrapper,
  PageContent,
  PageHeader,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Card, CardContent } from "@/components/vui/card"
import { Button } from "@/components/vui/button"
import { ActiveCasesTable } from "@/components/active-cases-table"
import { AssignedToMeCard } from "@/components/assigned-to-me"
import {
  PlusIcon,
  FolderKanbanIcon,
  LibraryIcon,
  UsersIcon,
  ListTodoIcon,
  type LucideIcon,
} from "lucide-react"

const summaryCards: {
  title: string
  description: string
  value: number
  icon: LucideIcon
  href?: string
}[] = [
  {
    title: "Cases",
    description: "6 need attention",
    value: 6,
    icon: FolderKanbanIcon,
    href: "/cases",
  },
  {
    title: "Libraries",
    description: "3 answers added this week",
    value: 3,
    icon: LibraryIcon,
    href: "/libraries",
  },
  {
    title: "Team workload",
    description: "1 overdue item",
    value: 12,
    icon: UsersIcon,
  },
  {
    title: "My workload",
    description: "1 overdue",
    value: 6,
    icon: ListTodoIcon,
    href: "/workload",
  },
]

export default function DashboardPage() {
  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>Good afternoon, Samara</PageHeaderTitle>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button>
            <PlusIcon />
            New DDQ
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <PageContent className="border-t-0! pt-0!">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map((card) => {
            const body = (
              <CardContent className="flex items-center justify-between gap-4 px-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <card.icon className="size-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{card.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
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
                  <Link href={card.href} className="block py-5">
                    {body}
                  </Link>
                ) : (
                  <div className="py-5">{body}</div>
                )}
              </Card>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <AssignedToMeCard />
          <ActiveCasesTable />
        </div>
      </PageContent>
    </PageWrapper>
  )
}

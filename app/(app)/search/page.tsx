"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/vui/badge"
import { Button } from "@/components/vui/button"
import { cn } from "@/lib/utils"
import { cases, statusMeta, getStatus, type DdqCase } from "@/lib/cases-data"
import { SearchIcon, FolderKanbanIcon } from "lucide-react"

const categories = [
  { key: "all", label: "All" },
  { key: "cases", label: "Cases" },
  { key: "libraries", label: "Libraries" },
  { key: "funds", label: "Funds" },
  { key: "lps", label: "LPs" },
] as const

type Category = (typeof categories)[number]["key"]

function SearchEmptyStateGlow() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="196"
      height="188"
      viewBox="0 0 196 188"
      fill="none"
    >
      <circle cx="98" cy="91" r="98" fill="url(#search-empty-state-glow)" />
      <defs>
        <radialGradient
          id="search-empty-state-glow"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(98 91) rotate(90) scale(98)"
        >
          <stop stopColor="#9D9D9D" />
          <stop offset="1" stopColor="white" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function CaseResult({ item, today }: { item: DdqCase; today: Date }) {
  const status = statusMeta[getStatus(item, today)]
  return (
    <div className="flex items-center gap-3 px-6 py-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <FolderKanbanIcon className="size-4 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.lp}</p>
        <p className="truncate text-xs text-muted-foreground">
          {item.fund} · {item.description}
        </p>
      </div>
      <Badge variant="secondary" className={cn("shrink-0", status.badgeClass)}>
        {status.label}
      </Badge>
    </div>
  )
}

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<Category>("all")
  const [today] = useState(() => new Date())

  const results = useMemo(() => {
    if (!query.trim()) return []
    if (category !== "all" && category !== "cases") return []
    const q = query.trim().toLowerCase()
    return cases.filter(
      (c) =>
        c.lp.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.fund.toLowerCase().includes(q),
    )
  }, [query, category])

  const showEmptyState = query.trim().length === 0

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b px-6">
        <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search cases, funds, LPs, and documents..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div className="flex items-center gap-1 border-b px-4 py-2">
        {categories.map((c) => (
          <Button
            key={c.key}
            type="button"
            variant={category === c.key ? "secondary" : "ghost"}
            size="sm"
            className="rounded-full"
            onClick={() => setCategory(c.key)}
          >
            {c.label}
          </Button>
        ))}
      </div>

      {showEmptyState ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 py-24">
          <SearchEmptyStateGlow />
          <div className="text-center">
            <p className="font-medium">Search</p>
            <p className="text-sm text-muted-foreground">
              Find cases, funds, LPs, and documents
            </p>
          </div>
        </div>
      ) : results.length > 0 ? (
        <div className="divide-y">
          {results.map((item) => (
            <CaseResult key={item.id} item={item} today={today} />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center py-24">
          <p className="text-sm text-muted-foreground">
            {category === "all" || category === "cases"
              ? `No results for "${query}"`
              : `Nothing in ${categories.find((c) => c.key === category)?.label} yet`}
          </p>
        </div>
      )}
    </div>
  )
}

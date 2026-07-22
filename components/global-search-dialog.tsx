"use client"

import { useMemo, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/vui/dialog"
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

export function GlobalSearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) {
          setQuery("")
          setCategory("all")
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[32rem] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Search</DialogTitle>
        </DialogHeader>
        <div className="flex h-14 shrink-0 items-center gap-3 border-b px-5">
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

        <div className="min-h-0 flex-1 overflow-y-auto">
          {showEmptyState ? (
            <div className="flex items-center justify-center gap-4 py-16">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted">
                <SearchIcon className="size-6 text-muted-foreground" />
              </div>
              <div>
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
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-muted-foreground">
                {category === "all" || category === "cases"
                  ? `No results for "${query}"`
                  : `Nothing in ${categories.find((c) => c.key === category)?.label} yet`}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

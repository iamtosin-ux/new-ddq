"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/vui/card"
import { cn } from "@/lib/utils"
import { type WorkloadItem } from "@/lib/workload-data"

const statusBuckets = [
  {
    key: "unanswered",
    label: "Unanswered",
    dotClass: "bg-status-neutral-foreground/40",
    match: (item: WorkloadItem) => item.status === "Unanswered",
  },
  {
    key: "in-progress",
    label: "In progress",
    dotClass: "bg-status-info",
    match: (item: WorkloadItem) =>
      item.status === "Ready for review" || item.status === "Revision requested",
  },
  {
    key: "complete",
    label: "Complete",
    dotClass: "bg-status-positive",
    match: (item: WorkloadItem) => item.status === "Approved",
  },
] as const

export function WorkloadByStatusCard({ items }: { items: WorkloadItem[] }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="py-5">
        <CardTitle>Workload by status</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-5 pb-5">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No questions match these filters.
          </p>
        ) : (
          statusBuckets.map((bucket) => {
            const count = items.filter(bucket.match).length
            const pct = items.length ? (count / items.length) * 100 : 0
            return (
              <div key={bucket.key} className="flex items-center gap-3">
                <span className={cn("size-2 shrink-0 rounded-full", bucket.dotClass)} />
                <span className="w-24 shrink-0 text-sm">{bucket.label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", bucket.dotClass)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right text-sm font-medium">{count}</span>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}

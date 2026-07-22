"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts"
import { Bar, BarChart, Cell, ReferenceLine } from "recharts"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/vui/card"
import { Badge } from "@/components/vui/badge"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/vui/chart"
import {
  completionTrend,
  thisPeriodAvgDays,
  previousPeriodAvgDays,
  teammateCompletionStats,
  teamAvgDays,
} from "@/lib/case-completion-data"
import { teamMemberNames } from "@/lib/workload-data"

const trendChartConfig = {
  thisPeriod: {
    label: "This period",
    theme: { light: "#4f46e5", dark: "#818cf8" },
  },
  previousPeriod: {
    label: "Previous period",
    theme: { light: "#9ca3af", dark: "#71717a" },
  },
} satisfies ChartConfig

export function AverageCaseTimeChart({ weeks = 8 }: { weeks?: number }) {
  const delta = previousPeriodAvgDays - thisPeriodAvgDays
  const data = completionTrend.slice(-weeks)

  return (
    <Card className="gap-4 py-5">
      <CardHeader>
        <CardTitle>Average time spent on a case</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-muted-foreground">This period</p>
            <p className="text-2xl font-semibold">{thisPeriodAvgDays} days</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Previous period</p>
            <p className="text-2xl font-semibold text-muted-foreground">
              {previousPeriodAvgDays} days
            </p>
          </div>
          {delta !== 0 && (
            <Badge
              variant="secondary"
              className={
                delta > 0
                  ? "bg-status-positive/15 text-status-positive"
                  : "bg-status-critical/15 text-status-critical"
              }
            >
              {delta > 0 ? `${delta}d faster` : `${Math.abs(delta)}d slower`}
            </Badge>
          )}
        </div>
        <ChartContainer config={trendChartConfig} className="aspect-auto h-72 w-full">
          <AreaChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis
              dataKey="period"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={36}
              fontSize={12}
              tickFormatter={(value) => `${value}d`}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <Area
              dataKey="previousPeriod"
              type="monotone"
              stroke="var(--color-previousPeriod)"
              fill="transparent"
              strokeWidth={2}
            />
            <Area
              dataKey="thisPeriod"
              type="monotone"
              stroke="var(--color-thisPeriod)"
              fill="var(--color-thisPeriod)"
              fillOpacity={0.15}
              strokeWidth={2.5}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

const teammateChartConfig = {
  avgDays: {
    label: "Avg. days to close",
    theme: { light: "#4f46e5", dark: "#818cf8" },
  },
} satisfies ChartConfig

export function TeamCompletionTimeChart() {
  const data = [...teammateCompletionStats]
    .sort((a, b) => b.avgDays - a.avgDays)
    .map((stat) => ({ ...stat, name: teamMemberNames[stat.initials] }))

  const slowest = data[0]
  const fastest = data[data.length - 1]

  return (
    <Card className="gap-4 py-5">
      <CardHeader>
        <CardTitle>Time to close a case, by teammate</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Team average <span className="font-medium text-foreground">{teamAvgDays} days</span>{" "}
          from case creation to sign-off · {fastest.name} is fastest at {fastest.avgDays}d,{" "}
          {slowest.name} is slowest at {slowest.avgDays}d
        </p>
        <ChartContainer config={teammateChartConfig} className="aspect-auto h-72 w-full">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 8, right: 24, top: 4, bottom: 4 }}
            barSize={28}
          >
            <CartesianGrid horizontal={false} strokeDasharray="4 4" />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              fontSize={12}
              tickFormatter={(value) => `${value}d`}
            />
            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              fontSize={12}
              width={96}
            />
            <ReferenceLine
              x={teamAvgDays}
              stroke="var(--color-muted-foreground)"
              strokeDasharray="3 3"
            />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <Bar dataKey="avgDays" radius={4}>
              {data.map((stat) => (
                <Cell
                  key={stat.initials}
                  fill={
                    stat.avgDays > teamAvgDays
                      ? "var(--color-status-critical)"
                      : "var(--color-status-positive)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts"
import { Badge } from "@/components/vui/badge"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/vui/card"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/vui/select"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/vui/chart"
import { caseOutcomesByWeek, bufferAtClose } from "@/lib/case-completion-data"

const outcomeConfig = {
  early: {
    label: "Early (>2d before deadline)",
    theme: { light: "#16a34a", dark: "#4ade80" },
  },
  onTime: {
    label: "On time (±2d)",
    theme: { light: "#d1d5db", dark: "#52525b" },
  },
  overdue: {
    label: "Overdue",
    theme: { light: "#dc2626", dark: "#f87171" },
  },
} satisfies ChartConfig

export function CaseOutcomesChart({ weeks }: { weeks: number }) {
  const [mode, setMode] = useState<"outcome" | "number">("outcome")
  const data = caseOutcomesByWeek.slice(-weeks)

  const last = data[data.length - 1]
  const lastTotal = last.early + last.onTime + last.overdue
  const onTimeOrEarlyPct = lastTotal ? Math.round(((last.early + last.onTime) / lastTotal) * 100) : 0
  const overdueThisPeriod = data.reduce((sum, point) => sum + point.overdue, 0)

  const chartData =
    mode === "outcome"
      ? data.map((point) => {
          const total = point.early + point.onTime + point.overdue
          return {
            period: point.period,
            early: total ? (point.early / total) * 100 : 0,
            onTime: total ? (point.onTime / total) * 100 : 0,
            overdue: total ? (point.overdue / total) * 100 : 0,
          }
        })
      : data

  return (
    <Card className="gap-0 py-5">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Case outcomes vs deadline</CardTitle>
            <CardDescription>
              DDQ cases closed each week, by deadline outcome
            </CardDescription>
          </div>
          <Select value={mode} onValueChange={(value) => setMode(value as typeof mode)}>
            <SelectTrigger size="sm" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="outcome">By deadline outcome</SelectItem>
              <SelectItem value="number">By number of cases</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-3">
        <ChartContainer config={outcomeConfig} className="aspect-auto h-64 w-full">
          <BarChart data={chartData} barSize={36} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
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
              width={40}
              fontSize={12}
              tickFormatter={mode === "outcome" ? (value) => `${value}%` : undefined}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            <Bar dataKey="early" stackId="a" fill="var(--color-early)" />
            <Bar dataKey="onTime" stackId="a" fill="var(--color-onTime)" />
            <Bar dataKey="overdue" stackId="a" fill="var(--color-overdue)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ChartContainer>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="bg-status-positive/15 text-status-positive">
            On-time or early: {onTimeOrEarlyPct}%
          </Badge>
          <Badge variant="secondary" className="bg-status-critical/15 text-status-critical">
            {overdueThisPeriod} cases overdue this period
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

const bufferConfig = {
  count: {
    label: "Cases closed",
    theme: { light: "#16a34a", dark: "#4ade80" },
  },
} satisfies ChartConfig

export function BufferAtCloseChart() {
  return (
    <Card className="gap-0 py-5">
      <CardHeader>
        <CardTitle>Buffer at close</CardTitle>
        <CardDescription>
          Days before (+) or after (−) deadline each DDQ case closed · this period
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <ChartContainer config={bufferConfig} className="aspect-auto h-64 w-full">
          <BarChart data={bufferAtClose} margin={{ left: 0, right: 8, top: 24, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis
              dataKey="bucket"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <YAxis tickLine={false} axisLine={false} width={32} fontSize={12} />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" hideLabel />} />
            <Bar dataKey="count" radius={4}>
              <LabelList dataKey="count" position="top" fontSize={12} />
              {bufferAtClose.map((bucket) => (
                <Cell
                  key={bucket.bucket}
                  fill={
                    bucket.overdue
                      ? "var(--color-status-critical)"
                      : "var(--color-status-positive)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
        <p className="text-center text-xs text-muted-foreground">← overdue · early →</p>
      </CardContent>
    </Card>
  )
}

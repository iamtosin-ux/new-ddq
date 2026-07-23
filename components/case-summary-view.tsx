"use client"

import { useMemo, useState } from "react"
import { Cell, Pie, PieChart } from "recharts"
import { UserIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/vui/card"
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from "@/components/vui/chart"
import { TeammateAvatar } from "@/components/active-cases-table"
import { cn } from "@/lib/utils"
import { daysBetween, formatDate } from "@/lib/cases-data"
import { teamMembers, type DdqCaseDetail, type DdqQuestion } from "@/lib/ddq"
import { activityKindMeta, timeAgo, type ActivityEntry } from "@/lib/activity"

const statusChartConfig = {
	unanswered: { label: "Unanswered", theme: { light: "#9ca3af", dark: "#71717a" } },
	"in-progress": { label: "In progress", theme: { light: "#3b82f6", dark: "#60a5fa" } },
	"ready-for-review": { label: "Ready for review", theme: { light: "#f59e0b", dark: "#fbbf24" } },
	approved: { label: "Approved", theme: { light: "#22c55e", dark: "#4ade80" } },
} satisfies ChartConfig

function StatCard({
	value,
	label,
	sub,
}: {
	value: string
	label: string
	sub?: string
}) {
	return (
		<Card className="gap-1.5 py-5">
			<CardContent className="space-y-1.5 px-5">
				<p className="text-2xl font-semibold">{value}</p>
				<p className="text-sm font-medium">{label}</p>
				{sub && <p className="text-xs text-muted-foreground">{sub}</p>}
			</CardContent>
		</Card>
	)
}

export function CaseSummaryView({
	ddqCase,
	questions,
	activityByQuestion,
}: {
	ddqCase: DdqCaseDetail
	questions: DdqQuestion[]
	activityByQuestion: Record<string, ActivityEntry[]>
}) {
	const [today] = useState(() => new Date())

	const total = questions.length
	const answeredCount = questions.filter((q) => q.answerText.trim().length > 0).length
	const inReviewCount = questions.filter((q) => q.answerStatus === "ready-for-review").length
	const signedOffCount = questions.filter((q) => q.answerStatus === "approved").length
	const answeredPct = total ? Math.round((answeredCount / total) * 100) : 0
	const daysToDeadline = daysBetween(new Date(ddqCase.deadline), today)
	const overdue = daysToDeadline < 0

	const statusChartData = useMemo(() => {
		const counts: Record<string, number> = {
			unanswered: 0,
			"in-progress": 0,
			"ready-for-review": 0,
			approved: 0,
		}
		for (const q of questions) counts[q.answerStatus] += 1
		return (Object.keys(statusChartConfig) as Array<keyof typeof statusChartConfig>).map(
			(key) => ({ key, value: counts[key] }),
		)
	}, [questions])

	const workloadByAssignee = useMemo(() => {
		const map = new Map<string, { count: number; done: number }>()
		for (const q of questions) {
			const key = q.assignee ?? "unassigned"
			const entry = map.get(key) ?? { count: 0, done: 0 }
			entry.count += 1
			if (q.answerStatus === "approved") entry.done += 1
			map.set(key, entry)
		}
		return [...map.entries()]
			.map(([key, { count, done }]) => ({
				key,
				count,
				done,
				pct: count ? Math.round((done / count) * 100) : 0,
			}))
			.sort((a, b) => b.count - a.count)
	}, [questions])

	const recentActivity = useMemo(() => {
		const items: Array<{ questionId: string; entry: ActivityEntry }> = []
		for (const [questionId, entries] of Object.entries(activityByQuestion)) {
			for (const entry of entries) items.push({ questionId, entry })
		}
		return items.sort((a, b) => b.entry.at.getTime() - a.entry.at.getTime()).slice(0, 8)
	}, [activityByQuestion])

	return (
		<div className="h-full overflow-y-auto px-6 py-5">
			<div className="mx-auto flex max-w-5xl flex-col gap-4">
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
					<StatCard
						value={`${answeredPct}%`}
						label="Answered"
						sub={`${answeredCount} of ${total} answered`}
					/>
					<StatCard value={String(inReviewCount)} label="In review" />
					<StatCard value={String(signedOffCount)} label="Approved" />
					<StatCard
						value={overdue ? "Overdue" : `${daysToDeadline}d`}
						label={overdue ? "Days overdue" : "Days left before overdue"}
						sub={`Due ${formatDate(ddqCase.deadline)}`}
					/>
				</div>

				<div className="grid gap-4 lg:grid-cols-2">
					<Card className="gap-4 py-5">
						<CardHeader>
							<CardTitle>Status overview</CardTitle>
							<CardDescription>A snapshot of where every question stands.</CardDescription>
						</CardHeader>
						<CardContent className="flex items-center gap-6 px-5">
							<ChartContainer
								config={statusChartConfig}
								className="aspect-square h-36 w-36 shrink-0"
							>
								<PieChart>
									<ChartTooltip content={<ChartTooltipContent hideLabel />} />
									<Pie
										data={statusChartData}
										dataKey="value"
										nameKey="key"
										innerRadius={44}
										outerRadius={68}
										strokeWidth={2}
									>
										{statusChartData.map((entry) => (
											<Cell key={entry.key} fill={`var(--color-${entry.key})`} />
										))}
									</Pie>
								</PieChart>
							</ChartContainer>
							<div className="flex min-w-0 flex-1 flex-col gap-2">
								{statusChartData.map((entry) => (
									<div key={entry.key} className="flex items-center gap-2 text-sm">
										<span
											className="size-2.5 shrink-0 rounded-full"
											style={{ background: `var(--color-${entry.key})` }}
										/>
										<span className="min-w-0 flex-1 truncate">
											{statusChartConfig[entry.key].label}
										</span>
										<span className="font-medium">{entry.value}</span>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					<Card className="gap-4 py-5">
						<CardHeader>
							<CardTitle>Team workload</CardTitle>
							<CardDescription>How questions are distributed across the team.</CardDescription>
						</CardHeader>
						<CardContent className="flex flex-col gap-3 px-5">
							{workloadByAssignee.map(({ key, count, done, pct }) => {
								const member = teamMembers.find((m) => m.initials === key)
								return (
									<div key={key} className="flex items-center gap-3">
										{member ? (
											<TeammateAvatar initials={member.initials} showStatus={false} />
										) : (
											<span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground">
												<UserIcon className="size-3" />
											</span>
										)}
										<span className="w-28 shrink-0 truncate text-sm">
											{member ? member.name : "Unassigned"}
										</span>
										<div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
											<div
												className="h-full rounded-full bg-primary"
												style={{ width: `${pct}%` }}
											/>
										</div>
										<span className="w-12 shrink-0 text-right text-xs text-muted-foreground">
											{done}/{count}
										</span>
									</div>
								)
							})}
						</CardContent>
					</Card>
				</div>

				<Card className="gap-4 py-5">
					<CardHeader>
						<CardTitle>Recent activity</CardTitle>
						<CardDescription>The latest changes across every question in this case.</CardDescription>
					</CardHeader>
					<CardContent className="px-5">
						{recentActivity.length === 0 ? (
							<p className="py-6 text-center text-sm text-muted-foreground">No activity yet.</p>
						) : (
							<div className="flex flex-col divide-y">
								{recentActivity.map(({ questionId, entry }) => {
									const question = questions.find((q) => q.id === questionId)
									const meta = activityKindMeta[entry.kind]
									return (
										<div key={entry.id} className="flex items-start gap-2 py-2.5">
											<span
												className={cn(
													"flex size-5 shrink-0 items-center justify-center rounded-full",
													meta.badgeClass,
												)}
											>
												<meta.Icon className="size-3" />
											</span>
											<p className="min-w-0 flex-1 text-sm">
												{question && (
													<span className="text-muted-foreground">{question.number} · </span>
												)}
												{entry.text}{" "}
												<span className="text-muted-foreground">· {timeAgo(entry.at)}</span>
											</p>
										</div>
									)
								})}
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	)
}

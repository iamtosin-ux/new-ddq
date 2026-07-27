"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Cell, Pie, PieChart } from "recharts"
import {
	ChevronDownIcon,
	DownloadIcon,
	PlusIcon,
	SearchIcon,
	SendIcon,
	UserIcon,
	XIcon,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/vui/card"
import { Badge } from "@/components/vui/badge"
import { Button } from "@/components/vui/button"
import { Input } from "@/components/vui/input"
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
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/vui/dropdown-menu"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/vui/dialog"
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
import { TeammateAvatar } from "@/components/active-cases-table"
import { cn } from "@/lib/utils"
import { daysBetween, formatDate } from "@/lib/cases-data"
import { teamMembers, type DdqCaseDetail, type DdqQuestion } from "@/lib/ddq"
import { activityKindMeta, timeAgo, type ActivityEntry } from "@/lib/activity"

type AccessRole = "Case manager" | "Team member" | "Approver"
type AccessRow = { initials: string; roles: AccessRole[] }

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

function DetailField({ label, value }: { label: string; value: string }) {
	return (
		<div className="space-y-1">
			<p className="text-sm font-medium">{label}</p>
			<p className="text-sm text-muted-foreground">{value}</p>
		</div>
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
	const [owners, setOwners] = useState(ddqCase.ownerInitials)
	const [approvers, setApprovers] = useState(ddqCase.approverInitials)
	const [inviteOpen, setInviteOpen] = useState(false)
	const [inviteRole, setInviteRole] = useState<"Case manager" | "Approver">("Case manager")
	const [invitePerson, setInvitePerson] = useState("")

	const total = questions.length
	const answeredCount = questions.filter((q) => q.answerText.trim().length > 0).length
	const inReviewCount = questions.filter((q) => q.answerStatus === "ready-for-review").length
	const signedOffCount = questions.filter((q) => q.answerStatus === "approved").length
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

	const accessRows = useMemo(() => {
		const map = new Map<string, AccessRole[]>()
		const add = (initials: string, role: AccessRole) => {
			map.set(initials, [...(map.get(initials) ?? []), role])
		}
		for (const initials of owners) add(initials, "Case manager")
		for (const initials of ddqCase.teamInitials) add(initials, "Team member")
		for (const initials of approvers) add(initials, "Approver")
		return [...map.entries()].map(([initials, roles]): AccessRow => ({ initials, roles }))
	}, [owners, approvers, ddqCase.teamInitials])

	const [accessSearch, setAccessSearch] = useState("")
	const filteredAccessRows = useMemo(() => {
		const q = accessSearch.trim().toLowerCase()
		if (!q) return accessRows
		return accessRows.filter((row) => {
			const member = teamMembers.find((m) => m.initials === row.initials)
			return member?.name.toLowerCase().includes(q)
		})
	}, [accessRows, accessSearch])

	function removeRole(initials: string, role: AccessRole) {
		if (role === "Case manager") setOwners((prev) => prev.filter((i) => i !== initials))
		else if (role === "Approver") setApprovers((prev) => prev.filter((i) => i !== initials))
	}

	function addRole(initials: string, role: "Case manager" | "Approver") {
		if (role === "Case manager") setOwners((prev) => [...prev, initials])
		else setApprovers((prev) => [...prev, initials])
	}

	const inviteCandidates = teamMembers.filter((m) =>
		inviteRole === "Case manager" ? !owners.includes(m.initials) : !approvers.includes(m.initials),
	)

	function submitInvite() {
		if (!invitePerson) return
		const member = teamMembers.find((m) => m.initials === invitePerson)
		if (inviteRole === "Case manager") setOwners((prev) => [...prev, invitePerson])
		else setApprovers((prev) => [...prev, invitePerson])
		toast.success("User invited", {
			description: `${member?.name} was added as ${inviteRole.toLowerCase()}.`,
		})
		setInviteOpen(false)
		setInvitePerson("")
	}

	return (
		<div className="h-full overflow-y-auto px-6 py-5">
			<div className="mx-auto flex max-w-5xl flex-col gap-4">
				<div className="flex flex-wrap items-center justify-end gap-2">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" size="sm">
								Audit report
								<ChevronDownIcon className="size-3.5 text-muted-foreground" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem
								onClick={() =>
									toast.success("Audit report exported", {
										description: "The PDF report is downloading.",
									})
								}
							>
								Export as PDF
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() =>
									toast.success("Audit report exported", {
										description: "The CSV report is downloading.",
									})
								}
							>
								Export as CSV
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<Button
						variant="outline"
						size="sm"
						onClick={() =>
							toast.success("Export started", {
								description: "Your export will be ready shortly.",
							})
						}
					>
						<DownloadIcon />
						Export
					</Button>
					<Button
						size="sm"
						onClick={() =>
							toast.success("Sent to LP", {
								description: `The case summary was sent to ${ddqCase.lp}.`,
							})
						}
					>
						<SendIcon />
						Send to LP
					</Button>
				</div>

				<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
					<StatCard value={`${answeredCount}/${total}`} label="Answered" />
					<StatCard value={String(inReviewCount)} label="In review" />
					<StatCard value={String(signedOffCount)} label="Approved" />
					<StatCard
						value={`${Math.abs(daysToDeadline)}d`}
						label={overdue ? "Overdue" : "Days left before overdue"}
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

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Card className="gap-4 py-5">
						<CardHeader>
							<CardTitle>Case details</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4 px-5">
							<DetailField label="Title" value={ddqCase.title} />
							<div className="grid grid-cols-2 gap-4">
								<DetailField label="Fund" value={ddqCase.fund} />
								<DetailField label="LP name" value={ddqCase.lp} />
								<DetailField label="LP email" value={ddqCase.lpEmail} />
								<DetailField label="Received date" value={formatDate(ddqCase.receivedDate)} />
								<DetailField label="DDQ deadline" value={formatDate(ddqCase.deadline)} />
								<DetailField label="Created" value={formatDate(ddqCase.createdAt)} />
							</div>
						</CardContent>
					</Card>

					<Card className="gap-4 py-5">
						<CardHeader>
							<CardTitle>Recent activity</CardTitle>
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

				<Card className="gap-4 py-5">
					<CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<CardTitle>Manage access</CardTitle>
						<div className="flex flex-wrap items-center gap-2">
							<div className="relative">
								<SearchIcon className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									value={accessSearch}
									onChange={(e) => setAccessSearch(e.target.value)}
									placeholder="Search people"
									className="h-8 w-44 pl-8"
								/>
							</div>
							<Button size="sm" onClick={() => setInviteOpen(true)}>
								Invite user
							</Button>
						</div>
					</CardHeader>
					<CardContent className="px-5">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Name</TableHead>
									<TableHead>Role</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredAccessRows.length === 0 ? (
									<TableRow>
										<TableCell colSpan={2} className="py-8 text-center text-sm text-muted-foreground">
											No matches.
										</TableCell>
									</TableRow>
								) : (
									filteredAccessRows.map((row) => {
										const member = teamMembers.find((m) => m.initials === row.initials)
										if (!member) return null
										return (
											<TableRow key={row.initials}>
												<TableCell className="py-3">
													<div className="flex items-center gap-2">
														<TeammateAvatar
															initials={member.initials}
															showStatus={false}
															className="size-6"
														/>
														{member.name}
													</div>
												</TableCell>
												<TableCell className="py-3">
													<div className="flex flex-wrap items-center gap-1.5">
														{row.roles.map((role) => (
															<Badge key={role} variant="secondary" className="gap-1">
																{role}
																{role !== "Team member" && (
																	<button
																		type="button"
																		onClick={() => removeRole(row.initials, role)}
																		aria-label={`Remove ${role} role from ${member.name}`}
																		className="text-muted-foreground hover:text-foreground"
																	>
																		<XIcon className="size-3" />
																	</button>
																)}
															</Badge>
														))}
													{(() => {
														const addableRoles = (
															["Case manager", "Approver"] as const
														).filter((role) => !row.roles.includes(role))
														if (addableRoles.length === 0) return null
														return (
															<DropdownMenu>
																<DropdownMenuTrigger asChild>
																	<button
																		type="button"
																		aria-label={`Add a role for ${member.name}`}
																		className="flex size-5 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
																	>
																		<PlusIcon className="size-3" />
																	</button>
																</DropdownMenuTrigger>
																<DropdownMenuContent align="start">
																	{addableRoles.map((role) => (
																		<DropdownMenuItem
																			key={role}
																			onClick={() => addRole(row.initials, role)}
																		>
																			{role}
																		</DropdownMenuItem>
																	))}
																</DropdownMenuContent>
															</DropdownMenu>
														)
													})()}
												</div>
											</TableCell>
										</TableRow>
									)
								})
							)}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			</div>

			<Dialog
				open={inviteOpen}
				onOpenChange={(open) => {
					setInviteOpen(open)
					if (!open) setInvitePerson("")
				}}
			>
				<DialogContent className="sm:max-w-sm">
					<DialogHeader>
						<DialogTitle>Invite user</DialogTitle>
						<DialogDescription>Grant a team member access to this case.</DialogDescription>
					</DialogHeader>
					<div className="space-y-3">
						<div className="space-y-1.5">
							<p className="text-sm font-medium">Role</p>
							<Select
								value={inviteRole}
								onValueChange={(v) => {
									setInviteRole(v as "Case manager" | "Approver")
									setInvitePerson("")
								}}
							>
								<SelectTrigger className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="Case manager">Case manager</SelectItem>
									<SelectItem value="Approver">Approver</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-1.5">
							<p className="text-sm font-medium">Person</p>
							<Select value={invitePerson} onValueChange={setInvitePerson}>
								<SelectTrigger className="w-full">
									<SelectValue placeholder="Select a person" />
								</SelectTrigger>
								<SelectContent>
									{inviteCandidates.map((m) => (
										<SelectItem key={m.initials} value={m.initials}>
											{m.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setInviteOpen(false)}>
							Cancel
						</Button>
						<Button disabled={!invitePerson} onClick={submitInvite}>
							Send invite
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}

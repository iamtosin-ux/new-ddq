"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
	PageWrapper,
	PageContent,
	PageHeader,
	PageHeaderBack,
	PageHeaderContent,
	PageHeaderTitle,
	PageHeaderDescription,
	PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Button } from "@/components/vui/button"
import { Badge } from "@/components/vui/badge"
import { Input } from "@/components/vui/input"
import { Textarea } from "@/components/vui/textarea"
import { Avatar, AvatarFallback } from "@/components/vui/avatar"
import {
	Select,
	SelectTrigger,
	SelectValue,
	SelectContent,
	SelectItem,
} from "@/components/vui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/vui/tabs"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/cases-data"
import {
	functionTags,
	teamMembers,
	type AnswerStatus,
	type DdqCaseDetail,
	type DdqQuestion,
	type DdqQuestionPatch,
} from "@/lib/ddq"
import { ChevronLeftIcon, ChevronRightIcon, SendIcon } from "lucide-react"

const ANSWER_LIMIT = 50000

const answerStatusMeta: Record<AnswerStatus, { label: string; badgeClass: string }> = {
	unanswered: {
		label: "Unanswered",
		badgeClass: "bg-status-neutral text-status-neutral-foreground",
	},
	"in-progress": {
		label: "In progress",
		badgeClass: "bg-status-info/15 text-status-info",
	},
	"ready-for-review": {
		label: "Ready for review",
		badgeClass: "bg-status-warning/15 text-status-warning",
	},
	approved: {
		label: "Approved",
		badgeClass: "bg-status-positive/15 text-status-positive",
	},
}

function AnswerStatusBadge({
	status,
	className,
}: {
	status: AnswerStatus
	className?: string
}) {
	const meta = answerStatusMeta[status]
	return (
		<Badge variant="secondary" className={cn(meta.badgeClass, className)}>
			<span className="size-1.5 rounded-full bg-current" />
			{meta.label}
		</Badge>
	)
}

type PatchFn = (questionId: string, patch: DdqQuestionPatch) => void

function AnswerPanel({
	question,
	index,
	count,
	onNavigate,
	onPatch,
}: {
	question: DdqQuestion
	index: number
	count: number
	onNavigate: (offset: -1 | 1) => void
	onPatch: PatchFn
}) {
	const [draft, setDraft] = useState(question.answerText)

	function commitDraft(status?: AnswerStatus) {
		const patch: DdqQuestionPatch = {}
		if (draft !== question.answerText) patch.answerText = draft
		if (status) {
			patch.answerStatus = status
		} else if (question.answerStatus === "unanswered" && draft.trim()) {
			patch.answerStatus = "in-progress"
		}
		if (Object.keys(patch).length > 0) onPatch(question.id, patch)
	}

	return (
		<div className="space-y-4">
			<div className="mb-8 flex items-center gap-2 rounded-lg text-sm text-muted-foreground border bg-muted">
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Previous question"
					disabled={index === 0}
					onClick={() => onNavigate(-1)}
				>
					<ChevronLeftIcon />
				</Button>
				<span>
					Question {index + 1} / {count}
				</span>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Next question"
					disabled={index === count - 1}
					onClick={() => onNavigate(1)}
				>
					<ChevronRightIcon />
				</Button>
			</div>

			<h2 className="text-xl font-medium">{question.text}</h2>
			<AnswerStatusBadge status={question.answerStatus} />

			<div className="space-y-1.5">
				<p className="text-sm text-muted-foreground">Answer</p>
				<Textarea
					value={draft}
					maxLength={ANSWER_LIMIT}
					onChange={(e) => setDraft(e.target.value)}
					onBlur={() => commitDraft()}
					placeholder="Write the answer, or pull one in from a match on the right"
					className="min-h-48"
				/>
				<p className="text-right text-xs text-muted-foreground">
					{draft.length} / {ANSWER_LIMIT}
				</p>
			</div>

			<div className="flex items-center gap-2">
				{(question.answerStatus === "unanswered" ||
					question.answerStatus === "in-progress") && (
					<Button
						size="sm"
						disabled={!draft.trim()}
						onClick={() => commitDraft("ready-for-review")}
					>
						Submit for review
					</Button>
				)}
				{question.answerStatus === "ready-for-review" && (
					<>
						<Button size="sm" onClick={() => commitDraft("approved")}>
							Approve
						</Button>
						<Button
							size="sm"
							variant="outline"
							onClick={() => commitDraft("in-progress")}
						>
							Request changes
						</Button>
					</>
				)}
				{question.answerStatus === "approved" && (
					<Button
						size="sm"
						variant="outline"
						onClick={() => commitDraft("in-progress")}
					>
						Reopen answer
					</Button>
				)}
			</div>
		</div>
	)
}

function AssignmentPanel({
	question,
	deadline,
	onPatch,
}: {
	question: DdqQuestion
	deadline: string
	onPatch: PatchFn
}) {
	return (
		<div className="space-y-5">
			<h3 className="text-sm font-medium">Assignment</h3>

			<div className="space-y-1.5">
				<p className="text-xs font-medium text-muted-foreground">Team</p>
				<Select
					value={question.functionTag ?? "none"}
					onValueChange={(v) =>
						onPatch(question.id, { functionTag: v === "none" ? null : v })
					}
				>
					<SelectTrigger size="sm" className="w-full">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="none">
							<span className="text-muted-foreground">No team assigned</span>
						</SelectItem>
						{functionTags.map((tag) => (
							<SelectItem key={tag} value={tag}>
								{tag}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<p className="text-xs text-muted-foreground">
					The team this question is routed to
				</p>
			</div>

			<div className="space-y-1.5">
				<p className="text-xs font-medium text-muted-foreground">Assignee</p>
				<Select
					value={question.assignee ?? "unassigned"}
					onValueChange={(v) =>
						onPatch(question.id, { assignee: v === "unassigned" ? null : v })
					}
				>
					<SelectTrigger size="sm" className="w-full">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="unassigned">
							<span className="text-muted-foreground">Unassigned</span>
						</SelectItem>
						{teamMembers.map((member) => (
							<SelectItem key={member.initials} value={member.initials}>
								<Avatar className="size-5">
									<AvatarFallback className="text-[9px]">
										{member.initials.slice(0, 1)}
									</AvatarFallback>
								</Avatar>
								{member.name}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			<div className="space-y-1.5">
				<p className="text-xs font-medium text-muted-foreground">Deadline</p>
				<Input readOnly value={formatDate(deadline)} className="h-8" />
				<p className="text-xs text-muted-foreground">Inheriting case deadline</p>
			</div>

			<Tabs defaultValue="matches">
				<TabsList className="w-full">
					<TabsTrigger value="matches" className="flex-1">
						Matches
					</TabsTrigger>
					<TabsTrigger value="search" className="flex-1">
						Search Q&A
					</TabsTrigger>
				</TabsList>
				<TabsContent value="matches">
					<p className="pt-2 text-sm text-muted-foreground">
						No matches found for this question.
					</p>
				</TabsContent>
				<TabsContent value="search" className="space-y-2 pt-2">
					<Input placeholder="Search the answer library" className="h-8" />
					<p className="text-sm text-muted-foreground">
						Type to search approved answers.
					</p>
				</TabsContent>
			</Tabs>
		</div>
	)
}

export function CaseAnswerWorkspace({
	ddqCase,
	questions,
	onPatch,
	onBack,
}: {
	ddqCase: DdqCaseDetail
	questions: DdqQuestion[]
	onPatch: PatchFn
	onBack: () => void
}) {
	const [activeId, setActiveId] = useState<string | null>(null)
	const active = questions.find((q) => q.id === activeId) ?? questions[0]
	const activeIndex = active ? questions.findIndex((q) => q.id === active.id) : -1

	const grouped = useMemo(() => {
		const map = new Map<string, DdqQuestion[]>()
		for (const q of questions) {
			const list = map.get(q.section) ?? []
			list.push(q)
			map.set(q.section, list)
		}
		return [...map.entries()]
	}, [questions])

	const approvedCount = questions.filter(
		(q) => q.answerStatus === "approved",
	).length
	const allApproved = questions.length > 0 && approvedCount === questions.length

	function navigate(offset: -1 | 1) {
		const next = questions[activeIndex + offset]
		if (next) setActiveId(next.id)
	}

	function sendDdq() {
		toast.success("DDQ sent", {
			description: `The completed questionnaire is on its way to ${ddqCase.lp}.`,
		})
	}

	return (
		<PageWrapper
			variant="full"
			className="pb-0! flex h-[calc(100svh-4rem)] flex-col overflow-hidden py-4!"
		>
			<PageHeader className="shrink-0 mb-3!">
				<PageHeaderBack onClick={onBack} aria-label="Back to cases" />
				<PageHeaderContent>
					<PageHeaderTitle>{ddqCase.title}</PageHeaderTitle>
					<PageHeaderDescription>
						In progress · {ddqCase.owner} · due {formatDate(ddqCase.deadline)} ·{" "}
						{ddqCase.fund}
					</PageHeaderDescription>
				</PageHeaderContent>
				<PageHeaderActions>
					<span className="text-sm text-muted-foreground">
						{approvedCount} of {questions.length} approved
					</span>
					<Button disabled={!allApproved} onClick={sendDdq}>
						<SendIcon />
						Send DDQ
					</Button>
				</PageHeaderActions>
			</PageHeader>
			<PageContent className="px-0! pt-0! pb-0! flex min-h-0 flex-1 flex-col overflow-hidden">
				<div className="flex min-h-0 flex-1 flex-col lg:flex-row">
					<nav className="shrink-0 space-y-4 overflow-y-auto border-r px-0 py-0 lg:w-72">
						{grouped.map(([section, sectionQuestions]) => (
							<div key={section}>
								<p className="truncate border-b sticky top-0 bg-muted px-2 py-2 text-xs font-medium text-muted-foreground">
									{section}
								</p>
								<div className="space-y-0.5">
									{sectionQuestions.map((q) => (
										<button
											key={q.id}
											type="button"
											onClick={() => setActiveId(q.id)}
											className={cn(
												"flex w-full items-start gap-2 rounded-md px-2 py-2 text-left hover:bg-muted",
												active?.id === q.id && "bg-muted/50",
											)}
										>
											<span className="w-9 shrink-0 pt-px text-xs text-muted-foreground">
												{q.number}
											</span>
											<span className="min-w-0 flex-1 space-y-1">
												<span className="line-clamp-2 text-xs">{q.text}</span>
												{/* <AnswerStatusBadge
													status={q.answerStatus}
													className="text-[11px]"
												/> */}
											</span>
										</button>
									))}
								</div>
							</div>
						))}
					</nav>

					<div className="min-w-0 flex-1 overflow-y-auto px-6 py-5">
						{active ? (
							<AnswerPanel
								key={active.id}
								question={active}
								index={activeIndex}
								count={questions.length}
								onNavigate={navigate}
								onPatch={onPatch}
							/>
						) : (
							<p className="py-24 text-center text-sm text-muted-foreground">
								No questions on this case yet.
							</p>
						)}
					</div>

					<aside className="shrink-0 overflow-y-auto border-l px-4 py-5 lg:w-80">
						{active && (
							<AssignmentPanel
								key={active.id}
								question={active}
								deadline={ddqCase.deadline}
								onPatch={onPatch}
							/>
						)}
					</aside>
				</div>
			</PageContent>
		</PageWrapper>
	)
}

"use client"

import { useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import {
	PageWrapper,
	PageContent,
	PageHeader,
	PageHeaderBack,
	PageHeaderContent,
	PageHeaderTitle,
	PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Button } from "@/components/vui/button"
import { Card, CardContent } from "@/components/vui/card"
import { Checkbox } from "@/components/vui/checkbox"
import { Input } from "@/components/vui/input"
import { Textarea } from "@/components/vui/textarea"
import { Avatar, AvatarFallback } from "@/components/vui/avatar"
import { Skeleton } from "@/components/vui/skeleton"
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
	Table,
	TableHeader,
	TableBody,
	TableRow,
	TableHead,
	TableCell,
} from "@/components/vui/table"
import { ChipsComboboxCell } from "@/components/cell-renderers/chips-combobox-cell"
import { CaseAnswerWorkspace } from "@/components/case-answer-workspace"
import { cn } from "@/lib/utils"
import {
	addDdqQuestion,
	confirmDdqCase,
	deleteDdqQuestion,
	functionTags,
	getDdqCase,
	ingestPhases,
	listDdqQuestions,
	patchDdqQuestion,
	teamMembers,
	type DdqQuestion,
	type DdqQuestionPatch,
	type IngestPhase,
} from "@/lib/ddq"
import {
	CircleCheckIcon,
	CircleIcon,
	LoaderCircleIcon,
	PlusIcon,
	Trash2Icon,
} from "lucide-react"

const phaseLabels: Record<(typeof ingestPhases)[number], string> = {
	extracting: "Extract",
	tagging: "Tag",
	matching: "Match",
	assigning: "Assign",
}

const phaseStatusText: Record<(typeof ingestPhases)[number], string> = {
	extracting: "Extracting questions from the questionnaire...",
	tagging: "Tagging your questions...",
	matching: "Matching questions against your answer library...",
	assigning: "Assigning questions to your team...",
}

function IngestStepper({ phase }: { phase: IngestPhase }) {
	if (phase === "ready") return null
	const activeIndex = ingestPhases.indexOf(
		phase as (typeof ingestPhases)[number],
	)
	return (
		<div className="space-y-1.5 rounded-lg border bg-muted/30 px-4 py-3">
			<div className="flex items-center gap-2">
				{ingestPhases.map((step, i) => {
					const state =
						i < activeIndex ? "done" : i === activeIndex ? "active" : "upcoming"
					return (
						<div key={step} className="flex items-center gap-2">
							{i > 0 && <div className="h-px w-8 bg-border" />}
							<span
								className={cn(
									"flex items-center gap-1.5 text-sm",
									state === "active" && "font-medium",
									state === "upcoming" && "text-muted-foreground",
								)}
							>
								{state === "done" ? (
									<CircleCheckIcon className="size-4 text-status-positive" />
								) : state === "active" ? (
									<LoaderCircleIcon className="size-4 animate-spin text-primary" />
								) : (
									<CircleIcon className="size-4 text-muted-foreground/50" />
								)}
								{phaseLabels[step]}
							</span>
						</div>
					)
				})}
			</div>
			<p className="text-xs text-muted-foreground">
				{phaseStatusText[phase as (typeof ingestPhases)[number]]}
			</p>
		</div>
	)
}

function AssigneeSelect({
	value,
	onChange,
}: {
	value: string | null
	onChange: (value: string | null) => void
}) {
	return (
		<Select
			value={value ?? "unassigned"}
			onValueChange={(v) => onChange(v === "unassigned" ? null : v)}
		>
			<SelectTrigger size="sm" className="w-40">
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
	)
}

function NumberInput({
	question,
	onCommit,
}: {
	question: DdqQuestion
	onCommit: (value: string) => void
}) {
	return (
		<Input
			key={`${question.id}-${question.number}`}
			defaultValue={question.number}
			aria-label="Question number"
			className="h-8 w-16 text-sm border-background shadow-none hover:bg-muted"
			onBlur={(e) => {
				const next = e.target.value.trim()
				if (next !== question.number) onCommit(next)
			}}
		/>
	)
}

function AddQuestionDialog({
	open,
	onOpenChange,
	sections,
	defaultSection,
	onAdd,
	adding,
}: {
	open: boolean
	onOpenChange: (open: boolean) => void
	sections: string[]
	defaultSection: string
	onAdd: (input: { section: string; text: string }) => void
	adding: boolean
}) {
	const [section, setSection] = useState(defaultSection)
	const [text, setText] = useState("")
	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				onOpenChange(next)
				if (next) {
					setSection(defaultSection)
					setText("")
				}
			}}
		>
			<DialogContent showCloseButton={false} className="sm:max-w-lg ring-4 ring-muted border">
				<DialogHeader className="sr-only">
					<DialogTitle>Add question</DialogTitle>
					<DialogDescription>
						Add a question the extraction missed. It lands in the section you
						pick.
					</DialogDescription>
				</DialogHeader>
				<div className="space-y-4">
					<Select value={section} onValueChange={setSection}>
						<SelectTrigger className="w-full">
							<SelectValue placeholder="Section" />
						</SelectTrigger>
						<SelectContent>
							{sections.map((s) => (
								<SelectItem key={s} value={s}>
									{s}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Textarea
						value={text}
						onChange={(e) => setText(e.target.value)}
						placeholder="Question text"
						rows={8}
						className="min-h-32"
					/>
				</div>
				<DialogFooter>
					<Button size={"sm"} variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button size={"sm"}
						disabled={adding}
						onClick={() => onAdd({ section, text: text.trim() })}
					>
						{adding ? "Adding..." : "Add question"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}

export default function CaseDetailPage() {
	const { caseId } = useParams<{ caseId: string }>()
	const router = useRouter()
	const queryClient = useQueryClient()

	const [activeSection, setActiveSection] = useState<string>("all")
	const [selected, setSelected] = useState<Set<string>>(new Set())
	const [addOpen, setAddOpen] = useState(false)

	const caseQuery = useQuery({
		queryKey: ["ddq-case", caseId],
		queryFn: () => getDdqCase(caseId),
		refetchInterval: (query) =>
			query.state.data && query.state.data.ingestPhase !== "ready"
				? 2000
				: false,
		retry: 1,
		meta: { silent: true },
	})
	const ddqCase = caseQuery.data
	const ingesting = !!ddqCase && ddqCase.ingestPhase !== "ready"

	const questionsQuery = useQuery({
		queryKey: ["ddq-case", caseId, "questions"],
		queryFn: () => listDdqQuestions(caseId),
		enabled: !!ddqCase,
		refetchInterval: ingesting ? 2000 : false,
		meta: { silent: true },
	})
	const questions = useMemo(
		() => questionsQuery.data ?? [],
		[questionsQuery.data],
	)

	function invalidate() {
		queryClient.invalidateQueries({ queryKey: ["ddq-case", caseId] })
	}

	const patchQuestion = useMutation({
		mutationFn: ({
			questionId,
			patch,
		}: {
			questionId: string
			patch: DdqQuestionPatch
		}) => patchDdqQuestion(caseId, questionId, patch),
		onSuccess: invalidate,
	})
	const removeQuestion = useMutation({
		mutationFn: (questionId: string) => deleteDdqQuestion(caseId, questionId),
		onSuccess: invalidate,
	})
	const addQuestion = useMutation({
		mutationFn: (input: { section: string; text: string }) =>
			addDdqQuestion(caseId, input),
		onSuccess: () => {
			invalidate()
			setAddOpen(false)
		},
	})

	const sections = useMemo(() => {
		const seen: string[] = []
		for (const q of questions)
			if (!seen.includes(q.section)) seen.push(q.section)
		return seen
	}, [questions])

	const sectionCounts = useMemo(() => {
		const counts = new Map<string, { total: number; reviewed: number }>()
		for (const q of questions) {
			const entry = counts.get(q.section) ?? { total: 0, reviewed: 0 }
			entry.total += 1
			if (q.reviewed) entry.reviewed += 1
			counts.set(q.section, entry)
		}
		return counts
	}, [questions])

	const visible = useMemo(
		() =>
			activeSection === "all"
				? questions
				: questions.filter((q) => q.section === activeSection),
		[questions, activeSection],
	)

	const reviewedCount = questions.filter((q) => q.reviewed).length
	const fundOptions = useMemo(() => {
		const base = [
			"Apollo Alternatives Fund III",
			"Meridian Growth Fund II",
			"Celestial Fund IX",
		]
		return ddqCase && !base.includes(ddqCase.fund)
			? [ddqCase.fund, ...base]
			: base
	}, [ddqCase])

	const allVisibleSelected =
		visible.length > 0 && visible.every((q) => selected.has(q.id))
	const someSelected = selected.size > 0

	function toggleSelectAll(checked: boolean) {
		setSelected(checked ? new Set(visible.map((q) => q.id)) : new Set())
	}

	function toggleSelected(id: string, checked: boolean) {
		setSelected((prev) => {
			const next = new Set(prev)
			if (checked) next.add(id)
			else next.delete(id)
			return next
		})
	}

	async function bulkReview() {
		await Promise.all(
			[...selected].map((id) =>
				patchDdqQuestion(caseId, id, { reviewed: true }).catch(() => null),
			),
		)
		setSelected(new Set())
		invalidate()
	}

	async function bulkDelete() {
		await Promise.all(
			[...selected].map((id) =>
				deleteDdqQuestion(caseId, id).catch(() => null),
			),
		)
		setSelected(new Set())
		invalidate()
	}

	const confirmCase = useMutation({
		mutationFn: () => confirmDdqCase(caseId),
		onSuccess: () => {
			toast.success("DDQ created", {
				description:
					"Contributors have been notified. The case is ready to answer.",
			})
			invalidate()
		},
	})

	if (caseQuery.isError) {
		return (
			<PageWrapper variant="full">
				<PageHeader>
					<PageHeaderBack
						onClick={() => router.push("/cases")}
						aria-label="Back to cases"
					/>
					<PageHeaderContent>
						<PageHeaderTitle>Case not found</PageHeaderTitle>
					</PageHeaderContent>
				</PageHeader>
				<PageContent>
					<Card>
						<CardContent className="py-12 text-center text-sm text-muted-foreground">
							This case isn&apos;t available. Mock data lives in memory, so
							cases disappear on reload — and the mock API only runs under{" "}
							<code>npm run msw</code>. Start a new DDQ from the Cases page.
						</CardContent>
					</Card>
				</PageContent>
			</PageWrapper>
		)
	}

	if (ddqCase && ddqCase.status === "in-progress") {
		return (
			<CaseAnswerWorkspace
				ddqCase={ddqCase}
				questions={questions}
				onBack={() => router.push("/cases")}
				onPatch={(questionId, patch) =>
					patchQuestion.mutate({ questionId, patch })
				}
			/>
		)
	}

	return (
		<PageWrapper
			variant="full"
			className="pb-0! flex h-[calc(100svh-4rem)] flex-col overflow-hidden py-4!"
		>
			<PageHeader className="shrink-0 mb-3!">
				<PageHeaderBack
					onClick={() => router.push("/cases")}
					aria-label="Back to cases"
				/>
				<PageHeaderContent>
					<PageHeaderTitle>
						{ddqCase?.title ?? <Skeleton className="h-6 w-48" />}
					</PageHeaderTitle>
					{/* {ddqCase && (
						<PageHeaderDescription>
							Draft review · {ddqCase.owner} · due{" "}
							{formatDate(ddqCase.deadline)}
						</PageHeaderDescription>
					)} */}
				</PageHeaderContent>
				<PageHeaderActions>
					<span className="text-sm text-muted-foreground">
						{reviewedCount} of {questions.length} reviewed
					</span>
					<Button
						disabled={!ddqCase || ingesting || confirmCase.isPending}
						onClick={() => confirmCase.mutate()}
					>
						<CircleCheckIcon />
						{confirmCase.isPending ? "Creating..." : "Create DDQ"}
					</Button>
				</PageHeaderActions>
			</PageHeader>
			<PageContent className="px-0! pt-0! pb-0! flex min-h-0 flex-1 flex-col overflow-hidden">
				{ddqCase && <IngestStepper phase={ddqCase.ingestPhase} />}

				<div className="flex min-h-0 flex-1 flex-col gap-0 lg:flex-row">
					<nav className="shrink-0 space-y-0.5 overflow-y-auto lg:w-64 border-r px-2 py-2.5">
						<p className="px-2 pb-1 text-xs font-medium text-muted-foreground sr-only">
							Sections
						</p>
						<button
							type="button"
							onClick={() => setActiveSection("all")}
							className={cn(
								"flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
								activeSection === "all" && "bg-muted font-medium",
							)}
						>
							All sections
							<span className="text-xs text-muted-foreground">
								{questions.length}
							</span>
						</button>
						{sections.map((section) => {
							const count = sectionCounts.get(section)
							return (
								<button
									key={section}
									type="button"
									onClick={() => setActiveSection(section)}
									className={cn(
										"flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
										activeSection === section && "bg-muted font-medium",
									)}
								>
									<span className="min-w-0 flex-1 truncate">{section}</span>
									<span className="shrink-0 text-xs text-muted-foreground">
										{count ? `${count.reviewed}/${count.total}` : ""}
									</span>
								</button>
							)
						})}
					</nav>

					<div className="flex min-h-0 min-w-0 flex-1 flex-col 0 px-0 py-4">
						<div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-2 border-b pb-4!">
							<div className="flex items-center gap-2 ">
								<Checkbox
									id="select-all"
									checked={allVisibleSelected}
									onCheckedChange={(checked) =>
										toggleSelectAll(checked === true)
									}
									disabled={visible.length === 0}
								/>
								<label htmlFor="select-all" className="text-sm">
									{someSelected ? `${selected.size} selected` : "Select all"}
								</label>
								{someSelected && (
									<>
										<Button variant="outline" size="sm" onClick={bulkReview}>
											<CircleCheckIcon className="size-3.5" />
											Mark reviewed
										</Button>
										<Button
											variant="outline"
											size="sm"
											className="text-status-critical"
											onClick={bulkDelete}
										>
											<Trash2Icon className="size-3.5" />
											Delete
										</Button>
									</>
								)}
							</div>
							<div className="flex items-center gap-3">
								{ingesting && ddqCase && (
									<span className="flex items-center gap-1.5 text-sm text-muted-foreground">
										<LoaderCircleIcon className="size-3.5 animate-spin" />
										{
											phaseStatusText[
												ddqCase.ingestPhase as (typeof ingestPhases)[number]
											]
										}
									</span>
								)}
								<Button
									variant="outline"
									size="sm"
									disabled={!ddqCase || ddqCase.ingestPhase === "extracting"}
									onClick={() => setAddOpen(true)}
								>
									<PlusIcon />
									Add question
								</Button>
							</div>
						</div>

						{questionsQuery.isPending && !ddqCase ? (
							<div className="space-y-2">
								{Array.from({ length: 6 }, (_, i) => (
									<Skeleton key={i} className="h-12 w-full" />
								))}
							</div>
						) : questions.length === 0 ? (
							<Card className="border-none shadow-none">
								<CardContent className="py-24 text-center text-sm text-muted-foreground">
									Questions will appear here as soon as extraction finishes.
								</CardContent>
							</Card>
						) : (
							<Card className="flex min-h-0 flex-1 flex-col gap-0 border-none py-0 shadow-none">
								<CardContent className="min-h-0 flex-1 overflow-hidden px-0 **:data-[slot=table-container]:h-full **:data-[slot=table-container]:overflow-y-auto">
									<Table>
										<TableHeader className="sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_0_var(--border)] [&_tr]:border-b-0">
											<TableRow>
												<TableHead className="w-8" />
												<TableHead className="w-20">#</TableHead>
												<TableHead className="w-44">Section</TableHead>
												<TableHead>Question</TableHead>
												<TableHead className="w-20">Function tag</TableHead>
												<TableHead className="w-44">Assignee</TableHead>
												<TableHead className="w-12">Done</TableHead>
												<TableHead className="w-10" />
											</TableRow>
										</TableHeader>
										<TableBody>
											{visible.map((q) => (
												<TableRow
													key={q.id}
													data-state={
														selected.has(q.id) ? "selected" : undefined
													}
												>
													<TableCell>
														<Checkbox
															checked={selected.has(q.id)}
															onCheckedChange={(checked) =>
																toggleSelected(q.id, checked === true)
															}
															aria-label={`Select question ${q.number || q.id}`}
														/>
													</TableCell>
													<TableCell>
														<NumberInput
															question={q}
															onCommit={(number) =>
																patchQuestion.mutate({
																	questionId: q.id,
																	patch: { number },
																})
															}
														/>
													</TableCell>
													<TableCell>
														<Select
															value={q.section}
															onValueChange={(section) =>
																patchQuestion.mutate({
																	questionId: q.id,
																	patch: { section },
																})
															}
														>
															<SelectTrigger size="sm" className="w-40 shadow-none! border-background hover:bg-muted">
																<SelectValue />
															</SelectTrigger>
															<SelectContent>
																{sections.map((s) => (
																	<SelectItem key={s} value={s}>
																		{s}
																	</SelectItem>
																))}
															</SelectContent>
														</Select>
													</TableCell>
													<TableCell className="max-w-md whitespace-normal">
														<p className="text-sm">{q.text}</p>
													</TableCell>
													<TableCell>
														<div className="flex flex-wrap items-center gap-1.5">
															<ChipsComboboxCell
																value={q.functionTag ? [q.functionTag] : []}
																options={functionTags}
																maxSelected={1}
																placeholder="Set function tag"
																searchPlaceholder="Search functions"
																onChange={(next) =>
																	patchQuestion.mutate({
																		questionId: q.id,
																		patch: { functionTag: next[0] ?? null },
																	})
																}
															/>
															<ChipsComboboxCell
																value={q.fundTags}
																options={fundOptions}
																placeholder="Add fund tag"
																searchPlaceholder="Search funds"
																onChange={(fundTags) =>
																	patchQuestion.mutate({
																		questionId: q.id,
																		patch: { fundTags },
																	})
																}
															/>
														</div>
													</TableCell>
													<TableCell>
														<AssigneeSelect
															value={q.assignee}
															onChange={(assignee) =>
																patchQuestion.mutate({
																	questionId: q.id,
																	patch: { assignee },
																})
															}
														/>
													</TableCell>
													<TableCell>
														<Button
															variant="ghost"
															size="icon-sm"
															aria-label={
																q.reviewed
																	? "Mark as not reviewed"
																	: "Mark as reviewed"
															}
															onClick={() =>
																patchQuestion.mutate({
																	questionId: q.id,
																	patch: { reviewed: !q.reviewed },
																})
															}
														>
															{q.reviewed ? (
																<CircleCheckIcon className="size-4.5 text-status-positive" />
															) : (
																<CircleIcon className="size-4.5 text-muted-foreground/60" />
															)}
														</Button>
													</TableCell>
													<TableCell>
														<Button
															variant="ghost"
															size="icon-sm"
															aria-label="Delete question"
															onClick={() => removeQuestion.mutate(q.id)}
														>
															<Trash2Icon className="size-4 text-muted-foreground" />
														</Button>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</CardContent>
							</Card>
						)}
					</div>
				</div>
			</PageContent>

			<AddQuestionDialog
				open={addOpen}
				onOpenChange={setAddOpen}
				sections={sections}
				defaultSection={
					activeSection === "all" ? (sections[0] ?? "") : activeSection
				}
				onAdd={(input) => addQuestion.mutate(input)}
				adding={addQuestion.isPending}
			/>
		</PageWrapper>
	)
}

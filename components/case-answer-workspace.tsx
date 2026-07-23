"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { FlickerSpinner } from "flicker-dot"
import { PageWrapper, PageContent } from "@/components/vui/layout/page-layout"
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from "@/components/vui/resizable"
import { Button } from "@/components/vui/button"
import { Badge } from "@/components/vui/badge"
import { Input } from "@/components/vui/input"
import { Skeleton } from "@/components/vui/skeleton"
import { Textarea } from "@/components/vui/textarea"
import { Avatar, AvatarFallback } from "@/components/vui/avatar"
import {
	Select,
	SelectTrigger,
	SelectValue,
	SelectContent,
	SelectItem,
} from "@/components/vui/select"
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/vui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/vui/popover"
import { Calendar } from "@/components/vui/calendar"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/vui/dialog"
import { TagPicker } from "@/components/tag-picker"
import { CaseSummaryView } from "@/components/case-summary-view"
import { SectionNavHeader } from "@/components/section-nav-header"
import { QuestionStepper } from "@/components/question-stepper"
import { QuestionTableGrid } from "@/components/question-table-grid"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/cases-data"
import { aiActionVerb, aiThinkingGrids, type AiEditAction } from "@/lib/ai-thinking"
import { solidCategoryClassFor } from "@/lib/category-colors"
import {
	answerStatusMeta,
	activityKindMeta,
	describePatch,
	timeAgo,
	type ActivityEntry,
} from "@/lib/activity"
import {
	searchAnswers,
	suggestAnswers,
	type AnswerLibraryEntry,
} from "@/lib/answer-library-data"
import {
	functionTags,
	teamMembers,
	type AnswerStatus,
	type DdqCaseDetail,
	type DdqQuestion,
	type DdqQuestionPatch,
} from "@/lib/ddq"
import {
	ArrowDownIcon,
	ArrowUpIcon,
	BoldIcon,
	CalendarIcon,
	CornerUpRightIcon,
	CornerUpLeftIcon,
	FileTextIcon,
	HeadingIcon,
	ImagePlusIcon,
	ItalicIcon,
	LinkIcon,
	ListIcon,
	ListOrderedIcon,
	MessageSquareIcon,
	MicIcon,
	PaperclipIcon,
	SearchIcon,
	SendIcon,
	SparklesIcon,
	TableIcon,
	UserIcon,
	XIcon,
} from "lucide-react"

const ANSWER_LIMIT = 50000

function ActivityFeed({ entries }: { entries: ActivityEntry[] }) {
	if (entries.length === 0) {
		return (
			<p className="py-8 text-center text-sm text-muted-foreground">
				No activity yet for this question.
			</p>
		)
	}
	return (
		<div className="flex flex-col divide-y">
			{entries.map((entry) => {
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
							{entry.text} <span className="text-muted-foreground">· {timeAgo(entry.at)}</span>
						</p>
					</div>
				)
			})}
		</div>
	)
}

type PatchFn = (questionId: string, patch: DdqQuestionPatch) => void

type Attachment = { id: string; name: string; size: string }

function formatFileSize(bytes: number) {
	if (bytes < 1024) return `${bytes} B`
	const kb = bytes / 1024
	if (kb < 1024) return `${kb.toFixed(2)} KB`
	return `${(kb / 1024).toFixed(2)} MB`
}

function AnswerPanel({
	question,
	index,
	count,
	onNavigate,
	onPatch,
	activity,
	onAddNote,
}: {
	question: DdqQuestion
	index: number
	count: number
	onNavigate: (offset: -1 | 1) => void
	onPatch: PatchFn
	activity: ActivityEntry[]
	onAddNote: (text: string) => void
}) {
	const [draft, setDraft] = useState(question.answerText)
	const textareaRef = useRef<HTMLTextAreaElement>(null)
	const [generating, setGenerating] = useState(false)
	const [revealing, setRevealing] = useState(false)
	const [revealText, setRevealText] = useState("")
	const [aiStatusText, setAiStatusText] = useState("Thinking...")
	const [askAiOpen, setAskAiOpen] = useState(false)
	const [askAiPrompt, setAskAiPrompt] = useState("")
	const [requestChangesOpen, setRequestChangesOpen] = useState(false)
	const [requestChangesNote, setRequestChangesNote] = useState("")
	const [attachments, setAttachments] = useState<Attachment[]>([])
	const [noteDraft, setNoteDraft] = useState("")

	function addAttachment(file: File | undefined) {
		if (!file) return
		setAttachments((prev) => [
			...prev,
			{ id: `${file.name}-${prev.length}`, name: file.name, size: formatFileSize(file.size) },
		])
	}

	function submitNote() {
		const text = noteDraft.trim()
		if (!text) return
		onAddNote(text)
		setNoteDraft("")
	}

	const aiBusy = generating || revealing
	const hasContent = draft.trim().length > 0
	const askAiReferenceText = hasContent ? draft : question.text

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

	function runAiAction(action: AiEditAction, prompt?: string) {
		setGenerating(true)
		setAiStatusText("Thinking...")
		const current = draft
		const verbTimer = setTimeout(() => setAiStatusText(`${aiActionVerb[action]}...`), 400)
		setTimeout(() => {
			clearTimeout(verbTimer)
			let result = current
			if (action === "generate") {
				result = `Drafted answer for "${question.text}" — please review and refine before submitting.`
			} else if (action === "shorten") {
				const firstSentence = current.split(/(?<=[.!?])\s+/)[0]
				result = firstSentence && firstSentence.length < current.length ? firstSentence : current
			} else if (action === "lengthen") {
				result = `${current} Further detail is available in the supporting documentation referenced for this answer.`
			} else if (action === "improve") {
				result = current.trim().replace(/\s+/g, " ")
				result = result.charAt(0).toUpperCase() + result.slice(1)
			} else if (action === "ask") {
				const base = current.trim() ? current : `Drafted answer for "${question.text}"`
				result = `${base} Updated based on your request${prompt ? ` — "${prompt}"` : ""}.`
			}
			setAiStatusText("Generating answer...")
			setGenerating(false)
			setRevealText(result)
			setRevealing(true)
			setTimeout(
				() => {
					setDraft(result)
					setRevealing(false)
				},
				Math.min(result.length * 12, 1800) + 300,
			)
		}, 900)
	}

	function applyFormatting(wrap: (selected: string) => string) {
		const el = textareaRef.current
		if (!el) return
		const { selectionStart, selectionEnd, value } = el
		const before = value.slice(0, selectionStart)
		const selected = value.slice(selectionStart, selectionEnd)
		const after = value.slice(selectionEnd)
		const wrapped = wrap(selected)
		setDraft(before + wrapped + after)
		requestAnimationFrame(() => {
			el.focus()
			el.selectionStart = before.length
			el.selectionEnd = before.length + wrapped.length
		})
	}

	function submitAskAi() {
		const prompt = askAiPrompt.trim()
		setAskAiOpen(false)
		setAskAiPrompt("")
		runAiAction("ask", prompt || undefined)
	}

	function submitRequestChanges() {
		setRequestChangesOpen(false)
		commitDraft("in-progress")
		toast.info("Changes requested", {
			description: requestChangesNote.trim() || "No note was added.",
		})
		setRequestChangesNote("")
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-1 text-sm text-muted-foreground">
				<span>
					Question {index + 1} of {count}
				</span>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Next question"
					disabled={index === count - 1}
					onClick={() => onNavigate(1)}
				>
					<ArrowDownIcon />
				</Button>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Previous question"
					disabled={index === 0}
					onClick={() => onNavigate(-1)}
				>
					<ArrowUpIcon />
				</Button>
			</div>

			<div className="flex flex-col overflow-hidden rounded-card border">
				<div className="space-y-3 px-5 py-4">
					<h2 className="text-base font-medium">{question.text}</h2>
					{question.table && <QuestionTableGrid table={question.table} />}
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 border-y px-5 py-1.5">
					{aiBusy ? (
						<div className="flex items-center gap-2 py-1 text-sm text-muted-foreground">
							<FlickerSpinner
								grids={aiThinkingGrids}
								variant="5x5"
								size={16}
								onColor="#262626"
								offColor="#E5E5E5"
							/>
							{aiStatusText}
						</div>
					) : (
						<>
							<div className="flex items-center gap-0.5">
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Bold"
									onClick={() => applyFormatting((s) => `**${s || "bold text"}**`)}
								>
									<BoldIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Italic"
									onClick={() => applyFormatting((s) => `*${s || "italic text"}*`)}
								>
									<ItalicIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Heading"
									onClick={() => applyFormatting((s) => `## ${s || "Heading"}`)}
								>
									<HeadingIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Bullet list"
									onClick={() =>
										applyFormatting((s) =>
											s
												? s
														.split("\n")
														.map((line) => `- ${line}`)
														.join("\n")
												: "- ",
										)
									}
								>
									<ListIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Numbered list"
									onClick={() =>
										applyFormatting((s) =>
											s
												? s
														.split("\n")
														.map((line, i) => `${i + 1}. ${line}`)
														.join("\n")
												: "1. ",
										)
									}
								>
									<ListOrderedIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Table"
									onClick={() =>
										applyFormatting(
											() => "| Column 1 | Column 2 |\n| --- | --- |\n| Cell | Cell |",
										)
									}
								>
									<TableIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Link"
									onClick={() => applyFormatting((s) => `[${s || "link text"}](url)`)}
								>
									<LinkIcon />
								</Button>
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label="Image"
									onClick={() => applyFormatting((s) => `![${s || "alt text"}](url)`)}
								>
									<ImagePlusIcon />
								</Button>
							</div>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="outline"
										size="xs"
										className="gap-1 rounded-full text-primary hover:text-primary"
									>
										<SparklesIcon className="size-3" />
										Edit with AI
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end">
									{hasContent ? (
										<DropdownMenuItem onClick={() => runAiAction("improve")}>
											<SparklesIcon />
											Improve
										</DropdownMenuItem>
									) : (
										<DropdownMenuItem onClick={() => runAiAction("generate")}>
											<SparklesIcon />
											Generate with AI
										</DropdownMenuItem>
									)}
									<DropdownMenuItem onClick={() => setAskAiOpen(true)}>
										<MessageSquareIcon />
										Ask AI
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						</>
					)}
				</div>

				<div className="relative">
					<Textarea
						ref={textareaRef}
						value={draft}
						maxLength={ANSWER_LIMIT}
						readOnly={aiBusy}
						onChange={(e) => setDraft(e.target.value)}
						onBlur={() => commitDraft()}
						placeholder="Write the answer, or pull one in from a match on the right"
						style={
							{
								"--textarea-radius": "0",
								"--textarea-shadow": "none",
							} as React.CSSProperties
						}
						className={cn(
							"min-h-48 resize-none border-0 px-5 py-3 focus-visible:ring-0 md:text-base",
							aiBusy && "opacity-40",
						)}
					/>
					{generating && (
						<div className="pointer-events-none absolute inset-0 overflow-hidden opacity-50">
							<div className="absolute inset-0 -translate-x-full animate-[shimmer-sweep_1.2s_ease-in-out_infinite] bg-linear-to-r from-transparent via-foreground/25 to-transparent" />
						</div>
					)}
					{revealing && (
						<div className="pointer-events-none absolute inset-0 min-h-48 overflow-auto bg-textarea-background px-5 py-3 text-base whitespace-pre-wrap text-foreground md:text-base">
							{revealText.split("").map((char, i) => (
								<span
									key={i}
									style={{ animationDelay: `${Math.min(i * 12, 1800)}ms` }}
									className="animate-[char-reveal_0.3s_ease-out_forwards] opacity-0"
								>
									{char}
								</span>
							))}
						</div>
					)}
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3">
					<p className="text-xs text-muted-foreground">
						{draft.length} / {ANSWER_LIMIT}
					</p>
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
									onClick={() => setRequestChangesOpen(true)}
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
			</div>

			<div className="space-y-3">
				<h3 className="text-sm font-medium">Attachments</h3>
				{attachments.length > 0 && (
					<div className="space-y-2">
						{attachments.map((file) => (
							<div key={file.id} className="flex items-center gap-3">
								<FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
								<div className="min-w-0 flex-1">
									<p className="truncate text-sm font-medium">{file.name}</p>
									<p className="text-xs text-muted-foreground">{file.size}</p>
								</div>
							</div>
						))}
					</div>
				)}
				<label className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
					<PaperclipIcon className="size-4" />
					Add attachment
					<input
						type="file"
						className="hidden"
						onChange={(e) => {
							addAttachment(e.target.files?.[0])
							e.target.value = ""
						}}
					/>
				</label>
			</div>

			<div className="space-y-3 border-t pt-4">
				<h3 className="text-sm font-medium">Activity</h3>
				<ActivityFeed entries={activity} />
			</div>

			<div className="border-t pt-4">
				<div className="rounded-2xl border">
					<Textarea
						value={noteDraft}
						onChange={(e) => setNoteDraft(e.target.value)}
						placeholder="Leave a note..."
						style={
							{
								"--textarea-radius": "0",
								"--textarea-shadow": "none",
							} as React.CSSProperties
						}
						className="min-h-16 resize-none border-0 px-4 py-3 focus-visible:ring-0"
					/>
					<div className="flex justify-end px-3 pb-2.5">
						<Button
							size="icon-sm"
							className="rounded-full"
							aria-label="Add note"
							disabled={!noteDraft.trim()}
							onClick={submitNote}
						>
							<SendIcon className="size-3.5" />
						</Button>
					</div>
				</div>
			</div>

			{askAiOpen && (
				<>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-44"
					>
						{[2, 5, 10, 18].map((blur, i) => (
							<div
								key={blur}
								className="absolute inset-0"
								style={{
									backdropFilter: `blur(${blur}px)`,
									WebkitBackdropFilter: `blur(${blur}px)`,
									maskImage: `linear-gradient(to top, black, transparent ${30 + i * 20}%)`,
									WebkitMaskImage: `linear-gradient(to top, black, transparent ${30 + i * 20}%)`,
								}}
							/>
						))}
						<div className="absolute inset-0 bg-linear-to-t from-background/80 via-background/40 to-transparent" />
					</div>
					<div className="absolute inset-x-0 bottom-6 z-50 flex justify-center px-4">
						<div className="w-full max-w-xl overflow-hidden rounded-3xl border bg-background shadow-lg">
							<div className="flex items-center gap-2 bg-muted/50 px-4 py-2.5">
								<CornerUpLeftIcon className="size-3.5 shrink-0 text-muted-foreground" />
								<p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
									&quot;{askAiReferenceText.slice(0, 60)}
									{askAiReferenceText.length > 60 ? "…" : ""}&quot;
								</p>
								<button
									type="button"
									onClick={() => {
										setAskAiOpen(false)
										setAskAiPrompt("")
									}}
									aria-label="Remove reference"
									className="shrink-0 text-muted-foreground hover:text-foreground"
								>
									<XIcon className="size-3.5" />
								</button>
							</div>
							<div className="flex items-center gap-3 px-4 py-3">
								<input
									autoFocus
									value={askAiPrompt}
									onChange={(e) => setAskAiPrompt(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter") {
											submitAskAi()
										} else if (e.key === "Escape") {
											setAskAiOpen(false)
											setAskAiPrompt("")
										}
									}}
									placeholder="Ask anything"
									className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
								/>
								<MicIcon className="size-4 shrink-0 text-muted-foreground" />
								<Button
									size="icon-sm"
									className="rounded-full"
									aria-label="Send"
									onClick={submitAskAi}
								>
									<ArrowUpIcon />
								</Button>
							</div>
						</div>
					</div>
				</>
			)}

			<Dialog
				open={requestChangesOpen}
				onOpenChange={(open) => {
					setRequestChangesOpen(open)
					if (!open) setRequestChangesNote("")
				}}
			>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Request changes</DialogTitle>
						<DialogDescription>
							Let the assignee know what needs to change. A note is optional.
						</DialogDescription>
					</DialogHeader>
					<Textarea
						autoFocus
						value={requestChangesNote}
						onChange={(e) => setRequestChangesNote(e.target.value)}
						placeholder="Add a note for the assignee (optional)"
						className="min-h-24"
					/>
					<DialogFooter>
						<Button variant="outline" onClick={() => setRequestChangesOpen(false)}>
							Cancel
						</Button>
						<Button onClick={submitRequestChanges}>Request changes</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div className="grid grid-cols-[76px_1fr] items-start gap-3">
			<p className="pt-1.5 text-sm text-muted-foreground">{label}</p>
			<div className="min-w-0 space-y-1">{children}</div>
		</div>
	)
}

const plainSelectTriggerClass =
	"h-auto w-full justify-start gap-1.5 rounded-md border-0! bg-transparent! pl-0! pr-1.5 py-1 shadow-none! hover:bg-accent [&>svg:last-child]:hidden"

function DetailsPanel({
	question,
	deadline,
	onPatch,
	createdAt,
	lastUpdatedAt,
}: {
	question: DdqQuestion
	deadline: string
	onPatch: PatchFn
	createdAt: string
	lastUpdatedAt: Date | null
}) {
	const [deadlineDraft, setDeadlineDraft] = useState("")
	const parsedDeadline = useMemo(() => {
		if (!deadlineDraft) return undefined
		const parsed = new Date(deadlineDraft)
		return Number.isNaN(parsed.getTime()) ? undefined : parsed
	}, [deadlineDraft])
	const isDeadlineSet = deadlineDraft.trim().length > 0
	const [editingDeadline, setEditingDeadline] = useState(false)

	const suggestions = useMemo(() => suggestAnswers(question.id), [question.id])
	const [searchOpen, setSearchOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState("")
	const [searching, setSearching] = useState(false)
	const [searchResults, setSearchResults] = useState<AnswerLibraryEntry[]>([])

	const trimmedSearchQuery = searchQuery.trim()

	useEffect(() => {
		if (!trimmedSearchQuery) return
		const startTimer = setTimeout(() => setSearching(true), 0)
		const resultsTimer = setTimeout(() => {
			setSearchResults(searchAnswers(trimmedSearchQuery))
			setSearching(false)
		}, 500)
		return () => {
			clearTimeout(startTimer)
			clearTimeout(resultsTimer)
		}
	}, [trimmedSearchQuery])

	const [pendingSuggestion, setPendingSuggestion] = useState<AnswerLibraryEntry | null>(null)
	const hasExistingAnswer = question.answerText.trim().length > 0

	function insertPendingSuggestion() {
		if (!pendingSuggestion) return
		onPatch(question.id, { answerText: pendingSuggestion.answer })
		setPendingSuggestion(null)
	}

	return (
		<>
		<div className="space-y-5 px-4 py-5">
			<h2 className="text-sm font-medium">Details</h2>
			<div className="space-y-3">
				<DetailRow label="Team">
					<TagPicker
						tags={question.functionTag ? [question.functionTag] : []}
						options={functionTags}
						onChange={(next) => onPatch(question.id, { functionTag: next[0] ?? null })}
						emptyLabel="No team assigned"
					/>
				</DetailRow>

				<DetailRow label="Assignee">
					<Select
						value={question.assignee ?? "unassigned"}
						onValueChange={(v) =>
							onPatch(question.id, { assignee: v === "unassigned" ? null : v })
						}
					>
						<SelectTrigger size="sm" className={plainSelectTriggerClass}>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="unassigned">
								<span className="flex items-center gap-1.5 text-muted-foreground">
									<span className="flex size-5 items-center justify-center rounded-full border border-dashed border-muted-foreground/50">
										<UserIcon className="size-3" />
									</span>
									Assign
								</span>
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
				</DetailRow>

				<DetailRow label="Deadline">
					<div className="flex items-center gap-1">
						<span
							className={cn(
								"flex size-5 shrink-0 items-center justify-center rounded-full",
								isDeadlineSet
									? "bg-status-info/15 text-status-info"
									: "bg-muted text-muted-foreground",
							)}
						>
							<CalendarIcon className="size-3" />
						</span>
						{editingDeadline ? (
							<Input
								autoFocus
								value={deadlineDraft}
								onChange={(e) => setDeadlineDraft(e.target.value)}
								onBlur={() => setEditingDeadline(false)}
								onKeyDown={(e) => {
									if (e.key === "Enter") e.currentTarget.blur()
								}}
								placeholder="e.g. 30 Jun 2026"
								className="h-8 min-w-0 flex-1"
							/>
						) : isDeadlineSet ? (
							<button
								type="button"
								onClick={() => setEditingDeadline(true)}
								className="min-w-0 truncate rounded-md px-1.5 py-1 text-left text-sm hover:bg-accent"
							>
								{deadlineDraft}
							</button>
						) : (
							<button
								type="button"
								onClick={() => setEditingDeadline(true)}
								className="min-w-0 truncate rounded-md px-1.5 py-1 text-left text-sm text-muted-foreground hover:bg-accent"
							>
								Set deadline
							</button>
						)}
						<Popover>
							<PopoverTrigger asChild>
								<Button variant="ghost" size="icon-sm" aria-label="Pick a deadline">
									<CalendarIcon />
								</Button>
							</PopoverTrigger>
							<PopoverContent align="end" className="w-auto p-0">
								<Calendar
									mode="single"
									selected={parsedDeadline}
									defaultMonth={parsedDeadline ?? new Date(deadline)}
									onSelect={(date) => {
										if (date) setDeadlineDraft(formatDate(date.toISOString()))
										setEditingDeadline(false)
									}}
								/>
							</PopoverContent>
						</Popover>
					</div>
				</DetailRow>

				<DetailRow label="Last updated">
					<p className="px-1.5 py-1 text-sm text-muted-foreground">
						{lastUpdatedAt ? timeAgo(lastUpdatedAt) : formatDate(createdAt)}
					</p>
				</DetailRow>
			</div>

			<div className="border-t pt-4">
				{searchOpen ? (
					<div className="space-y-3">
						<div className="flex items-center gap-1.5">
							<div className="relative min-w-0 flex-1">
								<SearchIcon className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									autoFocus
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									placeholder="Search the answer library"
									className="h-8 pl-8"
								/>
							</div>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label="Close search"
								onClick={() => {
									setSearchOpen(false)
									setSearchQuery("")
								}}
							>
								<XIcon />
							</Button>
						</div>
						{!trimmedSearchQuery ? (
							<p className="py-6 text-center text-sm text-muted-foreground">
								Type to search approved answers.
							</p>
						) : searching ? (
							<div className="space-y-4">
								{Array.from({ length: 3 }, (_, i) => (
									<div key={i} className="space-y-2 rounded-lg border p-3">
										<Skeleton className="h-4 w-3/4" />
										<Skeleton className="h-3 w-full" />
										<Skeleton className="h-5 w-28 rounded-full" />
									</div>
								))}
							</div>
						) : searchResults.length === 0 ? (
							<p className="py-6 text-center text-sm text-muted-foreground">
								No answers match your search.
							</p>
						) : (
							<div className="space-y-4">
								{searchResults.map((entry) => (
									<button
										key={entry.id}
										type="button"
										onClick={() => setPendingSuggestion(entry)}
										className="w-full space-y-1 rounded-lg border p-3 text-left hover:bg-accent"
									>
										<p className="truncate text-sm font-medium">{entry.question}</p>
										<p className="line-clamp-2 text-xs text-muted-foreground">{entry.answer}</p>
										<div className="flex flex-wrap items-center gap-1.5 pt-1">
											<Badge variant="secondary" className="min-w-0 max-w-full gap-1">
												<FileTextIcon className="size-3 shrink-0" />
												<span className="truncate">{entry.sourceDocument}</span>
											</Badge>
											<span className="shrink-0 text-xs text-muted-foreground">
												Updated {formatDate(entry.updatedAt)}
											</span>
										</div>
									</button>
								))}
							</div>
						)}
					</div>
				) : (
					<div className="space-y-3">
						<div className="flex items-center justify-between gap-2">
							<h3 className="text-sm font-medium">Suggestions</h3>
							<Button
								variant="ghost"
								size="icon-sm"
								aria-label="Search the answer library"
								onClick={() => {
									setSearchQuery(question.text)
									setSearchOpen(true)
								}}
							>
								<SearchIcon />
							</Button>
						</div>
						<div className="space-y-5">
							{suggestions.map((entry) => (
								<button
									key={entry.id}
									type="button"
									onClick={() => setPendingSuggestion(entry)}
									className="flex w-full items-start gap-2 text-left"
								>
									<CornerUpRightIcon className="mt-0.5 size-3.5 shrink-0 -scale-y-100 text-muted-foreground" />
									<div className="min-w-0 flex-1 space-y-1.5">
										<p className="truncate text-sm">{entry.answer}</p>
										<Badge variant="secondary" className="min-w-0 max-w-full gap-1">
											<FileTextIcon className="size-3 shrink-0" />
											<span className="truncate">{entry.sourceDocument}</span>
										</Badge>
									</div>
								</button>
							))}
						</div>
					</div>
				)}
			</div>
		</div>

		<Dialog open={!!pendingSuggestion} onOpenChange={(open) => !open && setPendingSuggestion(null)}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Insert suggested answer</DialogTitle>
					<DialogDescription>
						{hasExistingAnswer
							? "This will replace the current answer to this question. It will be overwritten."
							: "This will be inserted as the answer to this question."}
					</DialogDescription>
				</DialogHeader>
				{pendingSuggestion && (
					<div className="space-y-2 rounded-lg border p-3">
						<p className="text-sm">{pendingSuggestion.answer}</p>
						<Badge variant="secondary" className="min-w-0 max-w-full gap-1">
							<FileTextIcon className="size-3 shrink-0" />
							<span className="truncate">{pendingSuggestion.sourceDocument}</span>
						</Badge>
					</div>
				)}
				<DialogFooter>
					<Button variant="outline" onClick={() => setPendingSuggestion(null)}>
						Cancel
					</Button>
					<Button onClick={insertPendingSuggestion}>Insert as answer</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
		</>
	)
}

const mainTabs = [
	{ key: "summary", label: "Summary" },
	{ key: "questions", label: "Questions" },
] as const

export function CaseAnswerWorkspace({
	ddqCase,
	questions,
	onPatch,
}: {
	ddqCase: DdqCaseDetail
	questions: DdqQuestion[]
	onPatch: PatchFn
}) {
	const [activeId, setActiveId] = useState<string | null>(null)
	const active = questions.find((q) => q.id === activeId) ?? questions[0]
	const activeIndex = active ? questions.findIndex((q) => q.id === active.id) : -1
	const [activityByQuestion, setActivityByQuestion] = useState<Record<string, ActivityEntry[]>>({})
	const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set())
	const [mainTab, setMainTab] = useState<"summary" | "questions">("questions")

	function toggleSection(section: string) {
		setCollapsedSections((prev) => {
			const next = new Set(prev)
			if (next.has(section)) next.delete(section)
			else next.add(section)
			return next
		})
	}

	const grouped = useMemo(() => {
		const map = new Map<string, DdqQuestion[]>()
		for (const q of questions) {
			const list = map.get(q.section) ?? []
			list.push(q)
			map.set(q.section, list)
		}
		return [...map.entries()]
	}, [questions])

	function navigate(offset: -1 | 1) {
		const next = questions[activeIndex + offset]
		if (next) setActiveId(next.id)
	}

	function handlePatch(questionId: string, patch: DdqQuestionPatch) {
		const newEntries = describePatch(patch)
		if (newEntries.length > 0) {
			const at = new Date()
			setActivityByQuestion((prev) => ({
				...prev,
				[questionId]: [
					...newEntries.map((entry, i) => ({
						...entry,
						id: `${questionId}-${at.getTime()}-${i}`,
						at,
					})),
					...(prev[questionId] ?? []),
				],
			}))
		}
		onPatch(questionId, patch)
	}

	function handleAddNote(questionId: string, text: string) {
		const at = new Date()
		setActivityByQuestion((prev) => ({
			...prev,
			[questionId]: [
				{ id: `${questionId}-${at.getTime()}-note`, kind: "note", text, at },
				...(prev[questionId] ?? []),
			],
		}))
	}

	return (
		<PageWrapper
			variant="full"
			className="py-0! flex h-[calc(100svh-4rem)] flex-col overflow-hidden"
		>
			<PageContent className="border-t-0! px-0! pt-0! pb-0! space-y-0! flex min-h-0 flex-1 flex-col overflow-hidden">
				<div role="tablist" className="flex shrink-0 items-center gap-4 overflow-x-auto border-b px-6 pt-2.5">
					{mainTabs.map((tab) => (
						<button
							key={tab.key}
							type="button"
							role="tab"
							aria-selected={mainTab === tab.key}
							onClick={() => setMainTab(tab.key)}
							className={cn(
								"-mb-px border-b-2 py-2.5 text-sm font-medium transition-colors",
								mainTab === tab.key
									? "border-primary text-foreground"
									: "border-transparent text-muted-foreground hover:text-foreground",
							)}
						>
							{tab.label}
						</button>
					))}
					{mainTab === "questions" && active && (
						<QuestionStepper status={active.answerStatus} className="ml-auto" />
					)}
				</div>

				{mainTab === "summary" ? (
					<CaseSummaryView
						ddqCase={ddqCase}
						questions={questions}
						activityByQuestion={activityByQuestion}
					/>
				) : (
					<>
				<ResizablePanelGroup direction="horizontal" className="min-h-0 flex-1">
					<ResizablePanel defaultSize={20} minSize={14} maxSize={35} className="min-w-0">
						<nav className="h-full min-w-0 overflow-x-hidden overflow-y-auto px-0 py-0">
							{grouped.map(([section, sectionQuestions]) => {
								const sectionCollapsed = collapsedSections.has(section)
								return (
								<div key={section}>
									<SectionNavHeader
										label={section}
										expanded={!sectionCollapsed}
										onClick={() => toggleSection(section)}
										className="sticky top-0 z-10"
									/>
									{!sectionCollapsed && (
									<div className="space-y-0.5 pb-3">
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
												<span className="min-w-0 flex-1 space-y-1.5">
													<span className="line-clamp-2 text-xs">{q.text}</span>
													<span className="flex flex-wrap items-center gap-1">
														<Badge
															variant="secondary"
															className={cn(
																"px-1.5 py-0 text-[10px]",
																answerStatusMeta[q.answerStatus].badgeClass,
															)}
														>
															{answerStatusMeta[q.answerStatus].label}
														</Badge>
														{q.functionTag ? (
															<Badge
																variant="secondary"
																className={cn(
																	"border-transparent px-1.5 py-0 text-[10px] text-category-foreground",
																	solidCategoryClassFor(q.functionTag),
																)}
															>
																{q.functionTag}
															</Badge>
														) : (
															<Badge
																variant="secondary"
																className="gap-1 px-1.5 py-0 text-[10px] text-muted-foreground"
															>
																Unassigned
															</Badge>
														)}
													</span>
												</span>
											</button>
										))}
									</div>
									)}
								</div>
								)
							})}
						</nav>
					</ResizablePanel>

					<ResizableHandle />

					<ResizablePanel defaultSize={55} minSize={30} className="min-w-0">
						<div className="relative h-full min-w-0 overflow-hidden">
							<div className="h-full min-w-0 overflow-x-hidden overflow-y-auto px-6 py-5">
								{active ? (
									<AnswerPanel
										key={active.id}
										question={active}
										index={activeIndex}
										count={questions.length}
										onNavigate={navigate}
										onPatch={handlePatch}
										activity={
											activityByQuestion[active.id] ?? [
												{
													id: "created",
													kind: "created",
													text: "Question added to case",
													at: new Date(ddqCase.createdAt),
												},
											]
										}
										onAddNote={(text) => handleAddNote(active.id, text)}
									/>
								) : (
									<p className="py-24 text-center text-sm text-muted-foreground">
										No questions on this case yet.
									</p>
								)}
							</div>
						</div>
					</ResizablePanel>

					<ResizableHandle />

					<ResizablePanel defaultSize={25} minSize={18} maxSize={40} className="min-w-0">
						<aside className="h-full min-w-0 overflow-x-auto overflow-y-auto">
							{active && (
								<DetailsPanel
									key={active.id}
									question={active}
									deadline={ddqCase.deadline}
									onPatch={handlePatch}
									createdAt={ddqCase.createdAt}
									lastUpdatedAt={activityByQuestion[active.id]?.[0]?.at ?? null}
								/>
							)}
						</aside>
					</ResizablePanel>
				</ResizablePanelGroup>
				</>
				)}
			</PageContent>
		</PageWrapper>
	)
}

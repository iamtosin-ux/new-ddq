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
  PageHeaderDescription,
  PageHeaderActions,
} from "@/components/vui/layout/page-layout"
import { Button } from "@/components/vui/button"
import { Badge } from "@/components/vui/badge"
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
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/vui/dropdown-menu"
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
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/cases-data"
import {
  addDdqQuestion,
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
  CheckIcon,
  CircleCheckIcon,
  CircleIcon,
  LoaderCircleIcon,
  PlusIcon,
  TagIcon,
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
  const activeIndex = ingestPhases.indexOf(phase as (typeof ingestPhases)[number])
  return (
    <div className="space-y-1.5 rounded-lg border bg-muted/30 px-4 py-3">
      <div className="flex items-center gap-2">
        {ingestPhases.map((step, i) => {
          const state = i < activeIndex ? "done" : i === activeIndex ? "active" : "upcoming"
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

function FunctionTagMenu({
  value,
  onChange,
}: {
  value: string | null
  onChange: (value: string | null) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="font-normal">
          <TagIcon className="size-3.5 text-muted-foreground" />
          {value ?? <span className="text-muted-foreground">Set function tag</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {functionTags.map((tag) => (
          <DropdownMenuItem key={tag} onSelect={() => onChange(tag)}>
            <CheckIcon className={cn("size-4", tag === value ? "opacity-100" : "opacity-0")} />
            {tag}
          </DropdownMenuItem>
        ))}
        {value && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onChange(null)}>Clear tag</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function FundTagMenu({
  value,
  options,
  onChange,
}: {
  value: string[]
  options: string[]
  onChange: (value: string[]) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {value.length > 0 ? (
          <button type="button" className="flex flex-wrap items-center gap-1 text-left">
            {value.map((fund) => (
              <Badge key={fund} variant="secondary" className="font-normal">
                {fund}
              </Badge>
            ))}
          </button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="border-dashed font-normal text-muted-foreground"
          >
            <PlusIcon className="size-3.5" />
            Fund tag
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {options.map((fund) => (
          <DropdownMenuCheckboxItem
            key={fund}
            checked={value.includes(fund)}
            onCheckedChange={(checked) =>
              onChange(checked ? [...value, fund] : value.filter((f) => f !== fund))
            }
          >
            {fund}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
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
              <AvatarFallback className="text-[9px]">{member.initials}</AvatarFallback>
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
      className="h-8 w-16 text-sm"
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add question</DialogTitle>
          <DialogDescription>
            Add a question the extraction missed. It lands in the section you pick.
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
            rows={3}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!text.trim() || !section || adding}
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
      query.state.data && query.state.data.ingestPhase !== "ready" ? 2000 : false,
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
  const questions = useMemo(() => questionsQuery.data ?? [], [questionsQuery.data])

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["ddq-case", caseId] })
  }

  const patchQuestion = useMutation({
    mutationFn: ({ questionId, patch }: { questionId: string; patch: DdqQuestionPatch }) =>
      patchDdqQuestion(caseId, questionId, patch),
    onSuccess: invalidate,
  })
  const removeQuestion = useMutation({
    mutationFn: (questionId: string) => deleteDdqQuestion(caseId, questionId),
    onSuccess: invalidate,
  })
  const addQuestion = useMutation({
    mutationFn: (input: { section: string; text: string }) => addDdqQuestion(caseId, input),
    onSuccess: () => {
      invalidate()
      setAddOpen(false)
    },
  })

  const sections = useMemo(() => {
    const seen: string[] = []
    for (const q of questions) if (!seen.includes(q.section)) seen.push(q.section)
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
    () => (activeSection === "all" ? questions : questions.filter((q) => q.section === activeSection)),
    [questions, activeSection],
  )

  const reviewedCount = questions.filter((q) => q.reviewed).length
  const fundOptions = useMemo(() => {
    const base = ["Apollo Alternatives Fund III", "Meridian Growth Fund II", "Celestial Fund IX"]
    return ddqCase && !base.includes(ddqCase.fund) ? [ddqCase.fund, ...base] : base
  }, [ddqCase])

  const allVisibleSelected = visible.length > 0 && visible.every((q) => selected.has(q.id))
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
      [...selected].map((id) => deleteDdqQuestion(caseId, id).catch(() => null)),
    )
    setSelected(new Set())
    invalidate()
  }

  function confirmCase() {
    toast.success("DDQ created", {
      description: "Contributors have been notified of their assigned questions.",
    })
    router.push("/cases")
  }

  if (caseQuery.isError) {
    return (
      <PageWrapper variant="full">
        <PageHeader>
          <PageHeaderBack onClick={() => router.push("/cases")} aria-label="Back to cases" />
          <PageHeaderContent>
            <PageHeaderTitle>Case not found</PageHeaderTitle>
          </PageHeaderContent>
        </PageHeader>
        <PageContent>
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              This case isn&apos;t available. Mock data lives in memory, so cases disappear on
              reload — and the mock API only runs under <code>npm run msw</code>. Start a new
              DDQ from the Cases page.
            </CardContent>
          </Card>
        </PageContent>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper variant="full">
      <PageHeader>
        <PageHeaderBack onClick={() => router.push("/cases")} aria-label="Back to cases" />
        <PageHeaderContent>
          <PageHeaderTitle>{ddqCase?.title ?? <Skeleton className="h-6 w-48" />}</PageHeaderTitle>
          {ddqCase && (
            <PageHeaderDescription>
              Draft review · {ddqCase.owner} · due {formatDate(ddqCase.deadline)}
            </PageHeaderDescription>
          )}
        </PageHeaderContent>
        <PageHeaderActions>
          <span className="text-sm text-muted-foreground">
            {reviewedCount} of {questions.length} reviewed
          </span>
          <Button disabled={!ddqCase || ingesting} onClick={confirmCase}>
            <CircleCheckIcon />
            Create DDQ
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <PageContent className="border-t-0! pt-0!">
        {ddqCase && <IngestStepper phase={ddqCase.ingestPhase} />}

        <div className="flex flex-col gap-6 lg:flex-row">
          <nav className="shrink-0 space-y-0.5 lg:w-56">
            <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">Sections</p>
            <button
              type="button"
              onClick={() => setActiveSection("all")}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
                activeSection === "all" && "bg-muted font-medium",
              )}
            >
              All sections
              <span className="text-xs text-muted-foreground">{questions.length}</span>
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
                  <span className="min-w-0 flex-1">{section}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {count ? `${count.reviewed}/${count.total}` : ""}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="select-all"
                  checked={allVisibleSelected}
                  onCheckedChange={(checked) => toggleSelectAll(checked === true)}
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
                    {phaseStatusText[ddqCase.ingestPhase as (typeof ingestPhases)[number]]}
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
              <Card className="gap-0 border-none py-0 shadow-none">
                <CardContent className="px-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-8" />
                        <TableHead className="w-20">#</TableHead>
                        <TableHead className="w-44">Section</TableHead>
                        <TableHead>Question</TableHead>
                        <TableHead>Function tag</TableHead>
                        <TableHead className="w-44">Assignee</TableHead>
                        <TableHead className="w-12">Done</TableHead>
                        <TableHead className="w-10" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visible.map((q) => (
                        <TableRow key={q.id} data-state={selected.has(q.id) ? "selected" : undefined}>
                          <TableCell>
                            <Checkbox
                              checked={selected.has(q.id)}
                              onCheckedChange={(checked) => toggleSelected(q.id, checked === true)}
                              aria-label={`Select question ${q.number || q.id}`}
                            />
                          </TableCell>
                          <TableCell>
                            <NumberInput
                              question={q}
                              onCommit={(number) =>
                                patchQuestion.mutate({ questionId: q.id, patch: { number } })
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={q.section}
                              onValueChange={(section) =>
                                patchQuestion.mutate({ questionId: q.id, patch: { section } })
                              }
                            >
                              <SelectTrigger size="sm" className="w-40">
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
                              <FunctionTagMenu
                                value={q.functionTag}
                                onChange={(functionTag) =>
                                  patchQuestion.mutate({ questionId: q.id, patch: { functionTag } })
                                }
                              />
                              <FundTagMenu
                                value={q.fundTags}
                                options={fundOptions}
                                onChange={(fundTags) =>
                                  patchQuestion.mutate({ questionId: q.id, patch: { fundTags } })
                                }
                              />
                            </div>
                          </TableCell>
                          <TableCell>
                            <AssigneeSelect
                              value={q.assignee}
                              onChange={(assignee) =>
                                patchQuestion.mutate({ questionId: q.id, patch: { assignee } })
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={q.reviewed ? "Mark as not reviewed" : "Mark as reviewed"}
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
        defaultSection={activeSection === "all" ? (sections[0] ?? "") : activeSection}
        onAdd={(input) => addQuestion.mutate(input)}
        adding={addQuestion.isPending}
      />
    </PageWrapper>
  )
}

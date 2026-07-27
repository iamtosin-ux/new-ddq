import { http, HttpResponse, delay } from "msw"
import type {
  AnswerStatus,
  DdqCaseDetail,
  DdqCaseStatus,
  DdqQuestion,
  DdqQuestionPatch,
  IngestPhase,
  QuestionTable,
} from "@/lib/ddq"
import { cases as caseSeeds } from "@/lib/cases-data"
import { functionTagAssignee, questionTemplate } from "../data/ddq-questions"

/**
 * In-memory DDQ case store with a simulated ingest pipeline. Phases are
 * derived from time elapsed since case creation, so progress "just happens"
 * as the UI polls:
 *
 *   0–4s      extracting   (questions endpoint returns [])
 *   4–9s      tagging      (function/fund tags trickle in per question)
 *   9–12s     matching
 *   12–15s    assigning    (assignees trickle in)
 *   15s+      ready
 *
 * Manual edits always win over AI suggestions. State resets on page reload.
 */

const EXTRACT_DONE = 4_000
const TAG_DONE = 9_000
const MATCH_DONE = 12_000
const ASSIGN_DONE = 15_000

type StoredQuestion = {
  id: string
  number: string
  section: string
  text: string
  reviewed: boolean
  answerText: string
  answerStatus: AnswerStatus
  table: QuestionTable | null
  // undefined = untouched by the user; null = explicitly cleared
  manualFunctionTag?: string | null
  manualAssignee?: string | null
  manualFundTags?: string[]
  suggestedFunctionTag: string | null
  suggestedAssignee: string | null
  suggestFundTag: boolean
}

type StoredCase = {
  id: string
  title: string
  fund: string
  lp: string
  lpEmail: string
  owner: string
  status: DdqCaseStatus
  receivedDate: string
  deadline: string
  createdAtMs: number
  ownerInitials: string[]
  teamInitials: string[]
  approverInitials: string[]
  questions: StoredQuestion[]
}

function lpEmailFor(lp: string) {
  const slug = lp
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return `diligence@${slug || "lp"}.example`
}

const cases = new Map<string, StoredCase>()

function templateQuestions(): StoredQuestion[] {
  return questionTemplate.map((q, i) => ({
    id: `q-${i + 1}`,
    number: q.number,
    section: q.section,
    text: q.text,
    reviewed: false,
    answerText: "",
    answerStatus: "unanswered",
    table: q.table ?? null,
    suggestedFunctionTag: q.functionTag,
    suggestedAssignee: functionTagAssignee[q.functionTag] ?? null,
    suggestFundTag: i % 3 === 0,
  }))
}

const CANNED_ANSWER =
  "Yes. This is governed by our firm-wide policy framework, which is reviewed " +
  "annually by the compliance function and approved by the board. Supporting " +
  "documentation, including the relevant policy extract and most recent review " +
  "date, is available on request."

function seedCase(input: Omit<StoredCase, "questions">, questions?: StoredQuestion[]) {
  cases.set(input.id, { ...input, questions: questions ?? templateQuestions() })
}

/**
 * Evenly sample `total` questions from the template (so several sections are
 * represented). The first `answered` are approved with a canned answer; the
 * next two get in-flight answer states so seeded cases have some texture.
 */
function sampledQuestions(total: number, answered: number): StoredQuestion[] {
  const all = templateQuestions()
  const count = Math.min(total, all.length)
  const indices = new Set<number>()
  for (let i = 0; i < count; i++) {
    let idx = Math.round((i * (all.length - 1)) / Math.max(1, count - 1))
    while (indices.has(idx)) idx++
    indices.add(idx)
  }
  return [...indices]
    .sort((a, b) => a - b)
    .map((idx, i) => {
      const q = { ...all[idx], reviewed: i < answered }
      if (i < answered) {
        q.answerStatus = "approved"
        q.answerText = CANNED_ANSWER
      } else if (i === answered && answered < count) {
        q.answerStatus = "ready-for-review"
        q.answerText = CANNED_ANSWER
      } else if (i === answered + 1 && answered + 1 < count) {
        q.answerStatus = "in-progress"
        q.answerText = "Draft response pending confirmation from the compliance team —"
      }
      return q
    })
}

// A finished draft case so the review flow has a stable demo after reload.
seedCase({
  id: "calpers-q2",
  title: "Calpers annual DDQ",
  fund: "Apollo Alternatives Fund III",
  lp: "Calpers Pension Trust",
  lpEmail: lpEmailFor("Calpers Pension Trust"),
  owner: "George",
  status: "draft",
  receivedDate: "2026-07-14",
  deadline: "2026-08-05",
  createdAtMs: Date.now() - 60_000,
  ownerInitials: ["SO"],
  teamInitials: ["SO", "AR"],
  approverInitials: [],
})

// Every case on the Cases list resolves here too. They're active cases, so
// they arrive confirmed (in-progress) with answer progress matching the list.
for (const [i, seed] of caseSeeds.entries()) {
  seedCase(
    {
      id: seed.id,
      title: seed.description,
      fund: seed.fund,
      lp: seed.lp,
      lpEmail: lpEmailFor(seed.lp),
      owner: "George",
      status: seed.draft ? "draft" : "in-progress",
      receivedDate: seed.createdAt,
      deadline: seed.deadline,
      createdAtMs: Date.now() - 60_000,
      ownerInitials: seed.assignees.slice(0, 1),
      teamInitials: seed.assignees,
      approverInitials: i === 0 ? ["AR"] : [],
    },
    sampledQuestions(seed.total, seed.answered),
  )
}

function phaseFor(elapsed: number): IngestPhase {
  if (elapsed < EXTRACT_DONE) return "extracting"
  if (elapsed < TAG_DONE) return "tagging"
  if (elapsed < MATCH_DONE) return "matching"
  if (elapsed < ASSIGN_DONE) return "assigning"
  return "ready"
}

function toCaseDetail(c: StoredCase): DdqCaseDetail {
  return {
    id: c.id,
    title: c.title,
    fund: c.fund,
    lp: c.lp,
    lpEmail: c.lpEmail,
    owner: c.owner,
    status: c.status,
    receivedDate: c.receivedDate,
    deadline: c.deadline,
    createdAt: new Date(c.createdAtMs).toISOString(),
    ingestPhase: phaseFor(Date.now() - c.createdAtMs),
    ownerInitials: c.ownerInitials,
    teamInitials: c.teamInitials,
    approverInitials: c.approverInitials,
  }
}

function toQuestion(c: StoredCase, q: StoredQuestion, index: number): DdqQuestion {
  const elapsed = Date.now() - c.createdAtMs
  const n = c.questions.length
  const tagRevealed = elapsed >= EXTRACT_DONE + ((index + 1) / n) * (TAG_DONE - EXTRACT_DONE)
  const assigneeRevealed = elapsed >= MATCH_DONE + ((index + 1) / n) * (ASSIGN_DONE - MATCH_DONE)
  return {
    id: q.id,
    number: q.number,
    section: q.section,
    text: q.text,
    reviewed: q.reviewed,
    answerText: q.answerText,
    answerStatus: q.answerStatus,
    table: q.table,
    functionTag:
      q.manualFunctionTag !== undefined
        ? q.manualFunctionTag
        : tagRevealed
          ? q.suggestedFunctionTag
          : null,
    fundTags: q.manualFundTags ?? (tagRevealed && q.suggestFundTag ? [c.fund] : []),
    assignee:
      q.manualAssignee !== undefined
        ? q.manualAssignee
        : assigneeRevealed
          ? q.suggestedAssignee
          : null,
  }
}

function notFound() {
  return HttpResponse.json({ message: "Case not found" }, { status: 404 })
}

export const ddqCasesHandlers = [
  http.post("/api/ddq/cases", async ({ request }) => {
    const form = await request.formData()
    const file = form.get("file")
    // Duck-typed: `instanceof File` fails across realms (undici vs jsdom).
    const fileName = file && typeof file !== "string" ? file.name : ""
    const id = crypto.randomUUID()
    const lp = String(form.get("lp") ?? "")
    seedCase({
      id,
      title: String(form.get("title") ?? "") || fileName.replace(/\.[^.]+$/, "") || "Untitled DDQ",
      fund: String(form.get("fund") ?? ""),
      lp,
      lpEmail: lpEmailFor(lp),
      owner: "George",
      status: "draft",
      receivedDate: String(form.get("receivedDate") ?? ""),
      deadline: String(form.get("deadline") ?? ""),
      createdAtMs: Date.now(),
      ownerInitials: [],
      teamInitials: [],
      approverInitials: [],
    })
    await delay(500)
    return HttpResponse.json({ id }, { status: 201 })
  }),

  http.get("/api/ddq/cases/:caseId", ({ params }) => {
    const c = cases.get(String(params.caseId))
    if (!c) return notFound()
    return HttpResponse.json(toCaseDetail(c))
  }),

  // "Create DDQ": confirm the draft; the case moves into answering.
  http.post("/api/ddq/cases/:caseId/confirm", ({ params }) => {
    const c = cases.get(String(params.caseId))
    if (!c) return notFound()
    if (phaseFor(Date.now() - c.createdAtMs) !== "ready") {
      return HttpResponse.json(
        { message: "Ingest still running" },
        { status: 409 },
      )
    }
    c.status = "in-progress"
    return HttpResponse.json(toCaseDetail(c))
  }),

  http.get("/api/ddq/cases/:caseId/questions", ({ params }) => {
    const c = cases.get(String(params.caseId))
    if (!c) return notFound()
    const elapsed = Date.now() - c.createdAtMs
    if (elapsed < EXTRACT_DONE) return HttpResponse.json([])
    return HttpResponse.json(c.questions.map((q, i) => toQuestion(c, q, i)))
  }),

  http.post("/api/ddq/cases/:caseId/questions", async ({ params, request }) => {
    const c = cases.get(String(params.caseId))
    if (!c) return notFound()
    const body = (await request.json()) as { section: string; text: string }
    const q: StoredQuestion = {
      id: crypto.randomUUID(),
      number: "",
      section: body.section,
      text: body.text,
      reviewed: false,
      answerText: "",
      answerStatus: "unanswered",
      table: null,
      manualFunctionTag: null,
      manualAssignee: null,
      manualFundTags: [],
      suggestedFunctionTag: null,
      suggestedAssignee: null,
      suggestFundTag: false,
    }
    c.questions.push(q)
    return HttpResponse.json(toQuestion(c, q, c.questions.length - 1), { status: 201 })
  }),

  http.patch("/api/ddq/cases/:caseId/questions/:questionId", async ({ params, request }) => {
    const c = cases.get(String(params.caseId))
    if (!c) return notFound()
    const index = c.questions.findIndex((q) => q.id === params.questionId)
    if (index === -1) return notFound()
    const q = c.questions[index]
    const patch = (await request.json()) as DdqQuestionPatch
    if (patch.number !== undefined) q.number = patch.number
    if (patch.section !== undefined) q.section = patch.section
    if (patch.text !== undefined) q.text = patch.text
    if (patch.reviewed !== undefined) q.reviewed = patch.reviewed
    if (patch.answerText !== undefined) q.answerText = patch.answerText
    if (patch.answerStatus !== undefined) q.answerStatus = patch.answerStatus
    if (patch.functionTag !== undefined) q.manualFunctionTag = patch.functionTag
    if (patch.assignee !== undefined) q.manualAssignee = patch.assignee
    if (patch.fundTags !== undefined) q.manualFundTags = patch.fundTags
    return HttpResponse.json(toQuestion(c, q, index))
  }),

  http.delete("/api/ddq/cases/:caseId/questions/:questionId", ({ params }) => {
    const c = cases.get(String(params.caseId))
    if (!c) return notFound()
    const before = c.questions.length
    c.questions = c.questions.filter((q) => q.id !== params.questionId)
    if (c.questions.length === before) return notFound()
    return HttpResponse.json({ ok: true })
  }),
]

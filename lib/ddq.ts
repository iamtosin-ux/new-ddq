export const ingestPhases = ["extracting", "tagging", "matching", "assigning"] as const

export type IngestPhase = (typeof ingestPhases)[number] | "ready"

/** draft = questions under review; in-progress = confirmed, being answered. */
export type DdqCaseStatus = "draft" | "in-progress"

export const answerStatuses = [
  "unanswered",
  "in-progress",
  "ready-for-review",
  "approved",
] as const

export type AnswerStatus = (typeof answerStatuses)[number]

export type DdqCaseDetail = {
  id: string
  title: string
  fund: string
  lp: string
  lpEmail: string
  owner: string
  status: DdqCaseStatus
  receivedDate: string
  deadline: string
  createdAt: string
  ingestPhase: IngestPhase
  ownerInitials: string[]
  teamInitials: string[]
  approverInitials: string[]
}

export type QuestionTable = {
  columns: [string, string]
  rows: string[][]
}

export type DdqQuestion = {
  id: string
  number: string
  section: string
  text: string
  functionTag: string | null
  fundTags: string[]
  assignee: string | null
  reviewed: boolean
  answerText: string
  answerStatus: AnswerStatus
  table: QuestionTable | null
}

export type DdqQuestionPatch = Partial<
  Pick<
    DdqQuestion,
    | "number"
    | "section"
    | "text"
    | "functionTag"
    | "fundTags"
    | "assignee"
    | "reviewed"
    | "answerText"
    | "answerStatus"
  >
>

export const functionTags = [
  "Compliance",
  "Legal",
  "Distribution",
  "Operations",
  "Finance",
  "Tax",
] as const

export const teamMembers = [
  { initials: "SO", name: "Sofia Ortiz", team: "Compliance" },
  { initials: "AR", name: "Alex Romano", team: "Legal" },
  { initials: "PK", name: "Priya Kapoor", team: "Distribution" },
  { initials: "JM", name: "James Miller", team: "Operations" },
] as const

const BASE = "/api/ddq"

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init)
  if (!res.ok) {
    const body = await res.text().catch(() => "")
    throw new Error(body || `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export function createDdqCase(form: FormData) {
  return request<{ id: string }>("/cases", { method: "POST", body: form })
}

export function getDdqCase(caseId: string) {
  return request<DdqCaseDetail>(`/cases/${caseId}`)
}

export function confirmDdqCase(caseId: string) {
  return request<DdqCaseDetail>(`/cases/${caseId}/confirm`, { method: "POST" })
}

export function listDdqQuestions(caseId: string) {
  return request<DdqQuestion[]>(`/cases/${caseId}/questions`)
}

export function addDdqQuestion(caseId: string, input: { section: string; text: string }) {
  return request<DdqQuestion>(`/cases/${caseId}/questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
}

export function patchDdqQuestion(caseId: string, questionId: string, patch: DdqQuestionPatch) {
  return request<DdqQuestion>(`/cases/${caseId}/questions/${questionId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  })
}

export function deleteDdqQuestion(caseId: string, questionId: string) {
  return request<{ ok: true }>(`/cases/${caseId}/questions/${questionId}`, {
    method: "DELETE",
  })
}

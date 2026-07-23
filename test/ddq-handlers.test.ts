import { describe, expect, it } from "vitest"
import type { DdqCaseDetail, DdqQuestion } from "@/lib/ddq"
import { cases as listCases } from "@/lib/cases-data"

// Exercises the MSW DDQ handlers through real fetch calls (the node server
// is booted in test/setup.ts). Uses the seeded case, which was created 60s
// ago and is therefore past every ingest phase.
const BASE = new URL("/api/ddq", window.location.href).toString()
const CASE = "calpers-q2"

describe("ddq case handlers", () => {
  it("serves the seeded case as ready", async () => {
    const res = await fetch(`${BASE}/cases/${CASE}`)
    expect(res.status).toBe(200)
    const detail = (await res.json()) as DdqCaseDetail
    expect(detail.title).toBe("Calpers annual DDQ")
    expect(detail.ingestPhase).toBe("ready")
  })

  it("returns 66 fully tagged and assigned questions", async () => {
    const res = await fetch(`${BASE}/cases/${CASE}/questions`)
    const questions = (await res.json()) as DdqQuestion[]
    expect(questions).toHaveLength(66)
    expect(questions.every((q) => q.functionTag && q.assignee)).toBe(true)
    expect(new Set(questions.map((q) => q.section)).size).toBe(7)
  })

  it("patches, adds, and deletes questions", async () => {
    const list = async () =>
      (await (await fetch(`${BASE}/cases/${CASE}/questions`)).json()) as DdqQuestion[]

    const [first] = await list()
    const patched = await fetch(`${BASE}/cases/${CASE}/questions/${first.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewed: true, functionTag: "Tax" }),
    })
    const updated = (await patched.json()) as DdqQuestion
    expect(updated.reviewed).toBe(true)
    expect(updated.functionTag).toBe("Tax")

    const added = await fetch(`${BASE}/cases/${CASE}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "Declarations and Execution", text: "Extra question" }),
    })
    expect(added.status).toBe(201)
    const newQuestion = (await added.json()) as DdqQuestion
    expect((await list()).map((q) => q.id)).toContain(newQuestion.id)

    const deleted = await fetch(`${BASE}/cases/${CASE}/questions/${newQuestion.id}`, {
      method: "DELETE",
    })
    expect(deleted.status).toBe(200)
    expect((await list()).map((q) => q.id)).not.toContain(newQuestion.id)
  })

  it("seeds every Cases-list case with matching progress", async () => {
    for (const seed of listCases) {
      const res = await fetch(`${BASE}/cases/${seed.id}`)
      expect(res.status, `case ${seed.id}`).toBe(200)
      const questions = (await (
        await fetch(`${BASE}/cases/${seed.id}/questions`)
      ).json()) as DdqQuestion[]
      expect(questions, `case ${seed.id}`).toHaveLength(seed.total)
      expect(questions.filter((q) => q.reviewed), `case ${seed.id}`).toHaveLength(seed.answered)
    }
  })

  it("confirms a ready draft into answering, and saves answers", async () => {
    const confirmed = await fetch(`${BASE}/cases/${CASE}/confirm`, { method: "POST" })
    expect(confirmed.status).toBe(200)
    const detail = (await confirmed.json()) as DdqCaseDetail
    expect(detail.status).toBe("in-progress")

    const [first] = (await (
      await fetch(`${BASE}/cases/${CASE}/questions`)
    ).json()) as DdqQuestion[]
    const patched = await fetch(`${BASE}/cases/${CASE}/questions/${first.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answerText: "Our fund is a Luxembourg RAIF.", answerStatus: "ready-for-review" }),
    })
    const updated = (await patched.json()) as DdqQuestion
    expect(updated.answerText).toBe("Our fund is a Luxembourg RAIF.")
    expect(updated.answerStatus).toBe("ready-for-review")
  })

  it("rejects confirming a case whose ingest is still running", async () => {
    const form = new FormData()
    form.set("title", "too-early")
    form.set("fund", "Celestial Fund IX")
    form.set("lp", "PGGM")
    form.set("file", new File(["x"], "too-early.pdf"))
    const { id } = (await (
      await fetch(`${BASE}/cases`, { method: "POST", body: form })
    ).json()) as { id: string }

    const confirmed = await fetch(`${BASE}/cases/${id}/confirm`, { method: "POST" })
    expect(confirmed.status).toBe(409)
  })

  it("creates a case from form data and starts in the extracting phase", async () => {
    const form = new FormData()
    form.set("title", "pggm-ddq-2026")
    form.set("fund", "Meridian Growth Fund II")
    form.set("lp", "PGGM")
    form.set("receivedDate", "2026-07-20")
    form.set("deadline", "2026-09-01")
    form.set("file", new File(["dummy"], "pggm-ddq-2026.pdf", { type: "application/pdf" }))

    const created = await fetch(`${BASE}/cases`, { method: "POST", body: form })
    expect(created.status).toBe(201)
    const { id } = (await created.json()) as { id: string }

    const detail = (await (await fetch(`${BASE}/cases/${id}`)).json()) as DdqCaseDetail
    expect(detail.title).toBe("pggm-ddq-2026")
    expect(detail.ingestPhase).toBe("extracting")

    // While extracting, no questions are visible yet.
    const questions = (await (await fetch(`${BASE}/cases/${id}/questions`)).json()) as DdqQuestion[]
    expect(questions).toHaveLength(0)
  })
})

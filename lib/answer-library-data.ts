export type AnswerLibraryEntry = {
  id: string
  question: string
  answer: string
  sourceDocument: string
  updatedAt: string
}

export const answerLibraryEntries: AnswerLibraryEntry[] = [
  {
    id: "al-1",
    question: "What is the firm's total AUM?",
    answer:
      "As of the most recent quarter, the Firm manages approximately $4.2B in committed capital across all active funds.",
    sourceDocument: "Firm_ADV_Part_2A.pdf",
    updatedAt: "2026-07-06",
  },
  {
    id: "al-2",
    question: "Provide the firm's regulatory registrations.",
    answer:
      "The Firm is registered as an investment adviser with the SEC and is a signatory to the UN Principles for Responsible Investment.",
    sourceDocument: "Firm_ADV_Part_2A.pdf",
    updatedAt: "2026-07-03",
  },
  {
    id: "al-3",
    question: "Describe the GP's key person provisions.",
    answer:
      "The fund's key person provision is triggered if fewer than two of the three named principals remain actively involved in the fund's management.",
    sourceDocument: "Apollo_Alternatives_III_LPA.pdf",
    updatedAt: "2026-07-09",
  },
  {
    id: "al-4",
    question: "What is the fund's target IRR?",
    answer:
      "The fund targets a net IRR of 18-22% over the fund's life, consistent with prior vintages in the strategy.",
    sourceDocument: "Apollo_Alternatives_III_LPA.pdf",
    updatedAt: "2026-07-09",
  },
  {
    id: "al-5",
    question: "Describe the Family Leave policy.",
    answer:
      "The Firm provides 26 weeks of fully paid family leave for primary caregivers regardless of gender, and 8 weeks for secondary caregivers.",
    sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report.pdf",
    updatedAt: "2026-07-13",
  },
  {
    id: "al-6",
    question: "Confirm compliance with applicable sanctions regimes.",
    answer:
      "The Firm screens all investors and counterparties against OFAC, UN, EU, and UK sanctions lists prior to onboarding and on an ongoing basis.",
    sourceDocument: "Firm_Compliance_Manual.pdf",
    updatedAt: "2026-06-28",
  },
  {
    id: "al-7",
    question: "Describe your business continuity and disaster recovery arrangements.",
    answer:
      "The Firm maintains a documented business continuity plan covering data backup, alternate work sites, and annual tabletop testing.",
    sourceDocument: "Firm_BCP_Policy.pdf",
    updatedAt: "2026-05-30",
  },
]

/** Deterministic per-question pick so the same question always suggests the same entries. */
export function suggestAnswers(seed: string, count = 3): AnswerLibraryEntry[] {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  const start = Math.abs(hash) % answerLibraryEntries.length
  return Array.from({ length: Math.min(count, answerLibraryEntries.length) }, (_, i) =>
    answerLibraryEntries[(start + i) % answerLibraryEntries.length],
  )
}

export function searchAnswers(query: string): AnswerLibraryEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return answerLibraryEntries.filter(
    (entry) =>
      entry.question.toLowerCase().includes(q) || entry.answer.toLowerCase().includes(q),
  )
}

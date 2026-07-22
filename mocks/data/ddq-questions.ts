/**
 * Template questionnaire used by the mock extraction pipeline. Mirrors a
 * typical intermediary / distributor due-diligence questionnaire: 74
 * questions across 7 sections. `functionTag` is the AI suggestion that
 * surfaces during the tagging phase.
 */
export type QuestionTemplate = {
  number: string
  section: string
  text: string
  functionTag: string
}

const s1 = "Section 1: General Information"
const s2 = "Section 2: Business Model and Operations"
const s3 = "Section 3: Distribution, Suitability, and Marketing"
const s4 = "Section 4: Oversight of Sub-Distribution"
const s5 = "Section 5: Legal and Regulatory Oversight"
const s6 = "Section 6: Risk Management and Controls"
const s7 = "Declarations and Execution"

export const questionTemplate: QuestionTemplate[] = [
  // Section 1 — 14 questions
  { number: "1.1", section: s1, text: "Financial institution / intermediary legal name", functionTag: "Legal" },
  { number: "1.2", section: s1, text: "Registered address", functionTag: "Legal" },
  { number: "1.3", section: s1, text: "Country of incorporation", functionTag: "Legal" },
  { number: "1.4", section: s1, text: "Are you a regulated entity?", functionTag: "Compliance" },
  { number: "1.4.a", section: s1, text: "If yes, what is your registration number / regulatory license?", functionTag: "Compliance" },
  { number: "1.4.b", section: s1, text: "If yes, what type of licenses do you hold? Please include the name of the regulator.", functionTag: "Compliance" },
  { number: "1.4.c", section: s1, text: "Does the firm's regulatory structure cover anti–money laundering (AML) and counterterrorism financing (CTF)?", functionTag: "Compliance" },
  { number: "1.4.d", section: s1, text: "If yes, are you a MiFID entity? (Applicable only when registered in EU / EEA.)", functionTag: "Compliance" },
  { number: "1.5", section: s1, text: "Are you a wholly owned subsidiary of a regulated entity?", functionTag: "Legal" },
  { number: "1.6", section: s1, text: "List corporate events (mergers or acquisitions) over the past three years that are relevant to the investment fund distribution business.", functionTag: "Legal" },
  { number: "1.7", section: s1, text: "Ultimate beneficial owner (UBO). Do you have any shareholder directly or indirectly owning 25 percent or more of the firm?", functionTag: "Legal" },
  { number: "1.8", section: s1, text: "Provide an ownership structure chart, including all intermediate holding entities and their jurisdictions.", functionTag: "Legal" },
  { number: "1.9", section: s1, text: "Who is the primary contact responsible for the fund distribution relationship? Provide name, role, and contact details.", functionTag: "Distribution" },
  { number: "1.10", section: s1, text: "How many employees are engaged in the distribution of investment funds, and in which locations?", functionTag: "Operations" },

  // Section 2 — 7 questions
  { number: "2.1", section: s2, text: "Describe your business model and primary client base for investment fund distribution.", functionTag: "Distribution" },
  { number: "2.2", section: s2, text: "What categories of clients do you serve (retail, professional, eligible counterparties)? Provide an approximate split.", functionTag: "Distribution" },
  { number: "2.3", section: s2, text: "In which jurisdictions do you actively distribute investment funds?", functionTag: "Distribution" },
  { number: "2.4", section: s2, text: "Through which channels do you distribute (branch network, online platform, tied agents, independent advisers)?", functionTag: "Distribution" },
  { number: "2.5", section: s2, text: "Do you provide execution-only services, investment advice, or discretionary portfolio management? Describe each.", functionTag: "Distribution" },
  { number: "2.6", section: s2, text: "Which key functions, if any, are outsourced (e.g. IT, custody, client onboarding)? Name the providers and their jurisdictions.", functionTag: "Operations" },
  { number: "2.7", section: s2, text: "Describe your remuneration model for fund distribution, including any inducements, retrocessions, or platform fees received.", functionTag: "Finance" },

  // Section 3 — 17 questions
  { number: "3.1", section: s3, text: "Describe your target market assessment process for new investment fund products.", functionTag: "Distribution" },
  { number: "3.2", section: s3, text: "How are MiFID II product governance requirements implemented in your distribution process?", functionTag: "Compliance" },
  { number: "3.3", section: s3, text: "Describe your suitability assessment process for advised sales, including the client information collected.", functionTag: "Compliance" },
  { number: "3.4", section: s3, text: "Where advice is not given, how is appropriateness assessed for complex products?", functionTag: "Compliance" },
  { number: "3.5", section: s3, text: "Describe your internal approval process for marketing materials prior to distribution.", functionTag: "Compliance" },
  { number: "3.6", section: s3, text: "Do you use fund manufacturer marketing materials as provided, or do you modify them? If modified, describe the approval workflow.", functionTag: "Distribution" },
  { number: "3.7", section: s3, text: "How do you ensure financial promotions are fair, clear, and not misleading in each jurisdiction of distribution?", functionTag: "Compliance" },
  { number: "3.8", section: s3, text: "What controls prevent sales outside the identified target market (including the negative target market)?", functionTag: "Compliance" },
  { number: "3.9", section: s3, text: "Describe your complaints-handling process for fund investors, including escalation and regulatory reporting.", functionTag: "Operations" },
  { number: "3.10", section: s3, text: "How do you report sales volumes and target market feedback to fund manufacturers?", functionTag: "Distribution" },
  { number: "3.11", section: s3, text: "Describe your process for periodic product reviews and how findings are actioned.", functionTag: "Distribution" },
  { number: "3.12", section: s3, text: "What training do sales and advisory staff receive on the funds you distribute? How often is it refreshed?", functionTag: "Operations" },
  { number: "3.13", section: s3, text: "For digital / online distribution, what controls ensure clients receive required disclosures before subscribing?", functionTag: "Compliance" },
  { number: "3.14", section: s3, text: "Describe how cross-border marketing is passported or licensed in each jurisdiction where funds are offered.", functionTag: "Legal" },
  { number: "3.15", section: s3, text: "How are retrocessions and other third-party payments disclosed to clients?", functionTag: "Finance" },
  { number: "3.16", section: s3, text: "Describe the periodic reporting clients receive on their fund holdings (frequency, content, channel).", functionTag: "Operations" },
  { number: "3.17", section: s3, text: "How long are records of advice, suitability assessments, and client communications retained?", functionTag: "Compliance" },

  // Section 4 — 9 questions
  { number: "4.1", section: s4, text: "Do you appoint sub-distributors or other intermediaries to distribute the funds? If yes, provide an overview.", functionTag: "Distribution" },
  { number: "4.2", section: s4, text: "Describe the initial due diligence performed on sub-distributors before appointment.", functionTag: "Compliance" },
  { number: "4.3", section: s4, text: "What contractual arrangements govern sub-distribution, and do they flow down the manufacturer's distribution terms?", functionTag: "Legal" },
  { number: "4.4", section: s4, text: "Describe your ongoing monitoring of sub-distributors, including frequency and scope of reviews.", functionTag: "Compliance" },
  { number: "4.5", section: s4, text: "How is AML / KYC responsibility allocated between you and your sub-distributors?", functionTag: "Compliance" },
  { number: "4.6", section: s4, text: "Describe the internal approval process for onboarding a new sub-distributor.", functionTag: "Operations" },
  { number: "4.7", section: s4, text: "List the jurisdictions in which your sub-distributors operate.", functionTag: "Distribution" },
  { number: "4.8", section: s4, text: "Under what circumstances would you terminate a sub-distribution relationship? Provide examples of triggers.", functionTag: "Legal" },
  { number: "4.9", section: s4, text: "What liability and indemnity provisions apply to sub-distributor misconduct?", functionTag: "Legal" },

  // Section 5 — 9 questions
  { number: "5.1", section: s5, text: "Have you been subject to regulatory inspections or thematic reviews in the past five years? Summarise outcomes.", functionTag: "Compliance" },
  { number: "5.2", section: s5, text: "Disclose any enforcement actions, fines, or public censures against the firm or its senior management in the past ten years.", functionTag: "Legal" },
  { number: "5.3", section: s5, text: "Is the firm party to any material litigation relevant to its fund distribution activities?", functionTag: "Legal" },
  { number: "5.4", section: s5, text: "Have any licenses or registrations been refused, suspended, or revoked in any jurisdiction?", functionTag: "Legal" },
  { number: "5.5", section: s5, text: "Describe the structure and reporting lines of your compliance function, including headcount.", functionTag: "Compliance" },
  { number: "5.6", section: s5, text: "Describe your internal audit arrangements and the most recent audit coverage of distribution activities.", functionTag: "Operations" },
  { number: "5.7", section: s5, text: "Describe your conflicts of interest policy as it applies to fund distribution, and how conflicts are recorded.", functionTag: "Compliance" },
  { number: "5.8", section: s5, text: "Describe your whistleblowing arrangements and how reports are investigated.", functionTag: "Compliance" },
  { number: "5.9", section: s5, text: "How do you monitor and implement regulatory change affecting fund distribution?", functionTag: "Compliance" },

  // Section 6 — 17 questions
  { number: "6.1", section: s6, text: "Describe your overall risk management framework and its governance.", functionTag: "Compliance" },
  { number: "6.2", section: s6, text: "How is the three-lines-of-defence model implemented within the firm?", functionTag: "Compliance" },
  { number: "6.3", section: s6, text: "Describe your AML program, including the role and seniority of the MLRO.", functionTag: "Compliance" },
  { number: "6.4", section: s6, text: "Describe your KYC procedures at client onboarding, including identity verification standards.", functionTag: "Compliance" },
  { number: "6.5", section: s6, text: "How are politically exposed persons (PEPs) and sanctioned parties screened, and how often are screenings refreshed?", functionTag: "Compliance" },
  { number: "6.6", section: s6, text: "Describe your transaction monitoring arrangements and the escalation path for suspicious activity.", functionTag: "Compliance" },
  { number: "6.7", section: s6, text: "Confirm compliance with applicable sanctions regimes (UN, EU, OFAC, UK) and describe how updates are operationalised.", functionTag: "Compliance" },
  { number: "6.8", section: s6, text: "Describe your fraud prevention controls relevant to client subscriptions and redemptions.", functionTag: "Operations" },
  { number: "6.9", section: s6, text: "What market abuse surveillance is in place for personal account dealing and order handling?", functionTag: "Compliance" },
  { number: "6.10", section: s6, text: "Describe how personal data is protected and how you comply with GDPR or equivalent data protection regimes.", functionTag: "Legal" },
  { number: "6.11", section: s6, text: "Describe your cybersecurity program, including penetration testing frequency and incident response.", functionTag: "Operations" },
  { number: "6.12", section: s6, text: "Describe your business continuity and disaster recovery arrangements, including the last test date and results.", functionTag: "Operations" },
  { number: "6.13", section: s6, text: "How are operational incidents affecting fund distribution recorded, escalated, and reported to counterparties?", functionTag: "Operations" },
  { number: "6.14", section: s6, text: "What professional indemnity and other insurance cover does the firm maintain? State limits and insurers.", functionTag: "Finance" },
  { number: "6.15", section: s6, text: "Describe your record retention policy for distribution-related records, including storage medium and retrieval.", functionTag: "Operations" },
  { number: "6.16", section: s6, text: "What pre-employment screening is performed on staff engaged in fund distribution?", functionTag: "Operations" },
  { number: "6.17", section: s6, text: "Describe the compliance training program, including AML refresher frequency and completion tracking.", functionTag: "Compliance" },

  // Declarations — 1 question
  { number: "7.1", section: s7, text: "The undersigned confirms that the information provided in this questionnaire is accurate and complete as at the date of signature, and undertakes to notify the fund manufacturer of any material changes. Provide the name, title, and signature of an authorised signatory.", functionTag: "Legal" },
]

/** Deterministic assignee suggestion: route by function tag. */
export const functionTagAssignee: Record<string, string> = {
  Compliance: "SO",
  Legal: "AR",
  Distribution: "PK",
  Operations: "JM",
  Finance: "JM",
  Tax: "PK",
}

"use client"

import { useEffect, useRef, useState } from "react"
import { FlickerSpinner, type FlickerGrids } from "flicker-dot"
import { Card } from "@/components/vui/card"
import { Button } from "@/components/vui/button"
import { Badge } from "@/components/vui/badge"
import { Input } from "@/components/vui/input"
import { Label } from "@/components/vui/label"
import { Textarea } from "@/components/vui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/vui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/vui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/vui/tooltip"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  SearchIcon,
  PlusIcon,
  UploadIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  PencilIcon,
  EllipsisIcon,
  HistoryIcon,
  ArchiveIcon,
  Trash2Icon,
  ArrowUpDownIcon,
  FileTextIcon,
  FileQuestionIcon,
  FilesIcon,
  BellIcon,
  XIcon,
  SparklesIcon,
  DownloadIcon,
  RefreshCwIcon,
  BoldIcon,
  ItalicIcon,
  HeadingIcon,
  ListIcon,
  ListOrderedIcon,
  TableIcon,
  LinkIcon,
  ImagePlusIcon,
  MessageSquareIcon,
  ArrowUpIcon,
  CornerUpLeftIcon,
  MicIcon,
  CheckCircle2Icon,
} from "lucide-react"

type Library = {
  id: string
  name: string
  group: "Global" | "Fund-specific"
  funds: string[]
  archived?: boolean
}

const initialLibraries: Library[] = [
  {
    id: "general",
    name: "Central library",
    group: "Global",
    funds: [],
  },
  {
    id: "apollo-iii",
    name: "Apollo Alternatives Fund III",
    group: "Fund-specific",
    funds: ["Apollo Alternatives Fund III"],
  },
  {
    id: "meridian-ii",
    name: "Meridian Growth Fund II",
    group: "Fund-specific",
    funds: ["Meridian Growth Fund II"],
  },
  {
    id: "celestial-ix",
    name: "Celestial Fund IX",
    group: "Fund-specific",
    funds: ["Celestial Fund IX"],
  },
]

const libraryGroups = ["Global", "Fund-specific"] as const

const availableFundNames = [
  "Apollo Alternatives Fund III",
  "Meridian Growth Fund II",
  "Celestial Fund IX",
]

type AnswerHistoryEntry = {
  answer: string
  updatedAt: string
  source: "human" | "ai"
  prompt?: string
}

type LibraryQuestion = {
  question: string
  answer: string
  categories: string[]
  status: string
  source: "human" | "ai"
  updatedAt: string
  sourceDocument: string
  additionalSourceDocuments?: string[]
  archived?: boolean
  history?: AnswerHistoryEntry[]
}

const allCategories = ["General", "Compliance", "ESG", "Finance", "Legal", "Tax"]

const aiActionVerb: Record<"improve" | "shorten" | "lengthen" | "ask", string> = {
  improve: "Improving",
  shorten: "Shortening",
  lengthen: "Lengthening",
  ask: "Answering",
}

// Made with Flicker · flicker.laurie.fyi
const aiThinkingGrids: FlickerGrids = [
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    true, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    true, true, false, false, false, false, false, true,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    true, true, true, false, false, false, false, true,
    true, false, false, false, false, false, true, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    true, true, true, false, false, false, false, true,
    true, true, false, false, false, false, true, true,
    true, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, true, false, false, false, false, false,
    true, true, false, false, false, false, true, true,
    true, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, true, false, false, false, false, false, true,
    true, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    true, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
  [
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false, false, false, false, false, false, false, false,
    false,
  ],
]

const processingDocuments: { name: string; status: "processing" | "done" }[] = [
  { name: "09_Vega_Capital_Fund_X_Side_Letter__Sample_.pdf", status: "done" },
  { name: "10_Vega_Capital_Fund_X_Subscription_Docs__Sample_.pdf", status: "done" },
  { name: "11_Vega_Capital_Fund_X_Tax_Opinion__Sample_.pdf", status: "processing" },
  { name: "12_Vega_Capital_Fund_X_Co_Investment_Terms__Sample_.pdf", status: "processing" },
  { name: "13_Vega_Capital_Fund_X_Regulatory_Filings__Sample_.pdf", status: "processing" },
  { name: "14_Vega_Capital_Fund_X_Insurance_Certificates__Sample_.pdf", status: "processing" },
]

const initialQuestionsByLibrary: Record<string, LibraryQuestion[]> = {
  general: [
    {
      question: "What is the firm's total AUM?",
      answer:
        "As of the most recent quarter, the Firm manages approximately $4.2B in committed capital across all active funds.",
      categories: ["Finance"],
      status: "Approved",
      source: "human",
      updatedAt: "6 Jul 2026",
      sourceDocument: "Firm_ADV_Part_2A.pdf",
    },
    {
      question: "Provide the firm's regulatory registrations.",
      answer:
        "The Firm is registered as an investment adviser with the SEC and is a signatory to the UN Principles for Responsible Investment.",
      categories: ["Compliance"],
      status: "Approved",
      source: "human",
      updatedAt: "3 Jul 2026",
      sourceDocument: "Firm_ADV_Part_2A.pdf",
    },
  ],
  "apollo-iii": [
    {
      question: "Describe the GP's key person provisions.",
      answer:
        "The fund's key person provision is triggered if fewer than two of the three named principals remain actively involved in the fund's management.",
      categories: ["Legal"],
      status: "Approved",
      source: "human",
      updatedAt: "9 Jul 2026",
      sourceDocument: "Apollo_Alternatives_III_LPA.pdf",
    },
    {
      question: "What is the fund's target IRR?",
      answer:
        "The fund targets a net IRR of 18-22% over the fund's life, consistent with prior vintages in the strategy.",
      categories: ["Finance"],
      status: "Approved",
      source: "human",
      updatedAt: "9 Jul 2026",
      sourceDocument: "Apollo_Alternatives_III_LPA.pdf",
    },
  ],
  "meridian-ii": [
    {
      question: "Describe the Family Leave policy.",
      answer:
        "The Firm provides 26 weeks of fully paid family leave for primary caregivers regardless of gender, and 8 weeks for secondary caregivers, applying equally to birth, adoption and surrogacy. Full salary is maintained during paid leave with no impact on bonus consideration, carried interest vesting or appraisal timing.",
      categories: ["Compliance", "ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
      history: [
        {
          answer:
            "The Firm provides 26 weeks of fully paid family leave for primary caregivers regardless of gender, and 8 weeks for secondary caregivers, applying equally to birth, adoption and surrogacy. Full salary is maintained during paid leave with no impact on bonus consideration, carried interest vesting or appraisal timing.",
          updatedAt: "13 Jul 2026",
          source: "human",
        },
        {
          answer:
            "The Firm provides 26 weeks of fully paid family leave for primary caregivers, and 8 weeks for secondary caregivers.",
          updatedAt: "6 Jul 2026",
          source: "human",
        },
        {
          answer: "The Firm offers paid family leave in line with market practice.",
          updatedAt: "1 Jul 2026",
          source: "ai",
          prompt: "Draft a first pass at our family leave policy answer",
        },
      ],
    },
    {
      question: "Does the Firm track diversity metrics?",
      answer:
        "Yes. The Firm tracks diversity metrics across ownership, the Investment Committee and all professionals. Women represent 43% of total Firm personnel and 29% of investment professionals (2024: 26%). At Investment Committee level, two of the four members are women.",
      categories: ["ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
    },
    {
      question: "Is the Firm a Diversity in Action signatory?",
      answer:
        "The Firm is not currently an ILPA Diversity in Action signatory; it is a signatory to a level playing field recruitment charter and reports diversity metrics to Limited Partners using the ILPA Diversity Metrics Template. Diversity in Action membership is under evaluation for the next fundraise cycle.",
      categories: ["ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
    },
    {
      question: "How do you measure and report greenhouse gas emissions?",
      answer:
        "The Firm measures Scope 1 and 2 emissions across 100% of the active portfolio annually, collected in line with the ESG Data Convergence Initiative (of which the Firm is a founding cohort member) and GHG Protocol methodologies, and reported in the annual ESG report to Limited Partners.",
      categories: ["ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
    },
    {
      question: "How are ESG oversight and implementation responsibilities structured?",
      answer:
        "Amara Osei, Head of ESG & Sustainability (joined 2019), leads the ESG programme, reports to the Managing Partners and presents semi-annually to the Management Committee. ESG responsibilities are embedded across the investment team: deal teams own ESG diligence and monitoring for their portfolio companies.",
      categories: ["ESG", "Compliance"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
    },
    {
      question: "Do you have a responsible investment policy?",
      answer:
        "Yes. The Firm has been a UNPRI signatory since 2014 (most recent assessment: four stars for the Policy, Governance & Strategy and Private Equity modules) and maintains a Responsible Investment Policy, updated annually and available to investors. The policy covers exclusions, ESG due diligence and ongoing monitoring.",
      categories: ["ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
    },
    {
      question: "Have any portfolio companies filed for bankruptcy?",
      answer:
        "No portfolio company across any Vega fund has filed for insolvency during the Firm's period of ownership. Two investments across Funds VII-IX were realised below cost, representing a realised loss ratio of 4.3% of invested capital. No modified audit opinions have been issued in respect of any portfolio company.",
      categories: ["Legal", "Finance"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "Compare performance against relevant benchmarks.",
      answer:
        "The Firm benchmarks net performance against recognised commercial European buyout benchmarks and discloses benchmark comparisons in quarterly LP reporting, including performance with and without the effect of the subscription credit facility. Based on the most recent measurement period, the Fund's predecessor vintages outperformed the benchmark on a since-inception basis.",
      categories: ["Finance", "ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
    },
    {
      question: "Will all the Firm's Principals invest in the Fund?",
      answer:
        "Yes. The GP commitment of 2.5% of aggregate Commitments is funded by the partners and senior professionals of the Firm from personal capital, in cash, without leverage or fee waiver arrangements, and is invested at risk on identical economics to Limited Partners.",
      categories: ["Finance", "Legal"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "Describe the compensation structure for all Team Members.",
      answer:
        "Investment professionals receive a base salary, a discretionary annual bonus tied to individual and firm performance, and carried interest participation. Fund X carried interest is allocated to 26 professionals (Fund IX: 21), broadening participation to support retention and alignment.",
      categories: ["Finance", "Legal"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "07_Vega_Capital_Partners_Org_Chart_and_Team_Bios__Sample_.pdf",
    },
    {
      question: "Provide the shared work history of the Firm's Principals.",
      answer:
        "Elena Marchetti co-founded the Firm in 2001 and has chaired the Investment Committee throughout its history. James Whitfield joined in 2004 and has worked alongside Ms Marchetti for more than two decades, leading the UK investment team and firm-wide origination.",
      categories: ["General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "07_Vega_Capital_Partners_Org_Chart_and_Team_Bios__Sample_.pdf",
    },
    {
      question: "What is the targeted return-profile threshold for investments?",
      answer:
        "Each platform investment is underwritten to a base case of at least 2.5x gross MOIC and a 20% gross IRR, with value creation driven predominantly by EBITDA growth rather than leverage or multiple expansion (approximately 70% of value created in realised deals across prior funds).",
      categories: ["Finance"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
    },
    {
      question: "Provide detail on the Fund's diversification strategy.",
      answer:
        "Fund X will hold between 10 and 14 platform companies. Under the LPA, no single investment may exceed 15% of Commitments (20% with Advisory Committee consent), no single country may exceed 30% of Commitments, and no more than 20% of Commitments may be invested outside the Fund's core Western European geographies.",
      categories: ["Finance"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "Summarize the Fund's investment strategy.",
      answer:
        "Vega Capital Fund X will pursue control buyout investments in mid-market European B2B software and technology-enabled services businesses across Western and Northern Europe, with primary focus on the UK, DACH and the Nordics. The Fund targets companies with €20-100m of enterprise value at entry.",
      categories: ["General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
    },
    {
      question: "Provide an overview of the Fund's Key Person provision.",
      answer:
        "The Key Person provision is triggered if fewer than two of Elena Marchetti, James Whitfield and Sofia Lindqvist devote substantially all of their business time to the Fund. Upon a Key Person Event, the Investment Period automatically suspends and the General Partner must present a remediation plan to the Advisory Committee.",
      categories: ["Legal"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "Is there a succession plan for the Firm?",
      answer:
        "Yes. The Firm maintains formal succession planning reviewed by the Management Committee, addressing leadership transition across investment, operations and governance. The Firm has deliberately built a deep senior bench: the Investment Committee comprises four members with an average tenure of twelve years.",
      categories: ["General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "07_Vega_Capital_Partners_Org_Chart_and_Team_Bios__Sample_.pdf",
    },
    {
      question: "Will there be an annual investor meeting throughout the life of the Fund?",
      answer:
        "Yes. The Firm will hold an annual meeting of Limited Partners each year, held in London with virtual participation available. The Advisory Committee meets at least semi-annually, with an in-camera session (without the General Partner present) held at least once per year and on request.",
      categories: ["Legal", "General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "Provide the legal and tax structure of the Fund.",
      answer:
        "Vega Capital Fund X SCSp is structured as a Luxembourg special limited partnership (société en commandite spéciale). The General Partner is Vega Capital Fund X GP S.à r.l., a Luxembourg private limited liability company. Vega Fund Management S.à r.l., authorised by the CSSF, acts as the Fund's AIFM.",
      categories: ["Legal", "Tax"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "Is the Firm a publicly held company?",
      answer:
        "No. Vega Capital Partners is a private, partner-owned firm with no public shareholders and no plans to pursue a public listing or external sale.",
      categories: ["Legal"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
    },
    {
      question:
        "Does the Firm have any existing business lines unrelated to the Fund's investment strategy?",
      answer:
        "No. All of the Firm's activities are focused on private equity investment management within its single strategy, together with associated co-investment vehicles that invest and divest pro rata alongside the flagship funds. The Firm does not operate any unrelated business lines.",
      categories: ["General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
    },
    {
      question: "Provide an overview of the ownership structure of the Firm.",
      answer:
        "Vega Capital Partners is 100% owned by its nine active partners; no external shareholder holds any economic or governance interest and the Firm has received no investment from GP stakes funds or strategic investors. No ownership changes have occurred in the last five years.",
      categories: ["Legal"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
    },
    {
      question: "Describe any plans to change or expand the Firm over the next five years.",
      answer:
        "The Firm intends to continue its existing strategy without diversification into adjacent asset classes, geographies outside its established coverage, or new product lines. Growth plans are limited to measured team expansion in the existing offices to support Fund X.",
      categories: ["General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
    },
    {
      question: "Provide a brief overview of the Firm.",
      answer:
        "Vega Capital Partners was founded in 2001 and has operated continuously since inception as an independent, 100% partner-owned firm, with no predecessor firms or parent organisations. Headquartered in London with additional offices in Munich and Stockholm, the Firm manages €4.2bn of committed capital.",
      categories: ["General"],
      status: "Approved",
      source: "human",
      updatedAt: "13 Jul 2026",
      sourceDocument: "07_Vega_Capital_Partners_Org_Chart_and_Team_Bios__Sample_.pdf",
    },
    {
      question: "What is the registered address of the firm?",
      answer: "56 Gloucester Road, London",
      categories: [],
      status: "Approved",
      source: "human",
      updatedAt: "6 Jul 2026",
      sourceDocument: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
    },
    {
      question: "Describe the fund's cybersecurity and data-protection controls.",
      answer:
        "The manager operates ISO 27001-aligned controls, with annual penetration testing, SOC 2 Type II reporting from key service providers, and GDPR-compliant data handling.",
      categories: [],
      status: "Approved",
      source: "human",
      updatedAt: "3 Jul 2026",
      sourceDocument: "03_Vega_Capital_Partners_Cybersecurity_and_BCP_Policy__Sample_.pdf",
    },
    {
      question: "Describe the fund's conflicts-of-interest policy.",
      answer:
        "The manager maintains a documented conflicts-of-interest policy reviewed annually by the compliance function; material conflicts are escalated to the LPAC.",
      categories: [],
      status: "Approved",
      source: "human",
      updatedAt: "3 Jul 2026",
      sourceDocument: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
    },
    {
      question: "What are the fund's management and performance fees?",
      answer: "Management fee 1.75% on committed capital; 20% carried interest over an 8% preferred return.",
      categories: [],
      status: "Approved",
      source: "human",
      updatedAt: "6 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
    },
    {
      question: "What is the fund's approach to ESG integration?",
      answer:
        "ESG integrated across the lifecycle; UNPRI signatory reporting under SFDR Article 9.",
      categories: [],
      status: "Approved",
      source: "ai",
      updatedAt: "7 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
      history: [
        {
          answer:
            "ESG integrated across the lifecycle; UNPRI signatory reporting under SFDR Article 9.",
          updatedAt: "7 Jul 2026",
          source: "ai",
          prompt: "Shorten this to a one-line summary referencing our UNPRI and SFDR status",
        },
        {
          answer:
            "The Fund integrates ESG considerations across sourcing, diligence, ownership and exit. The Firm is a UNPRI signatory and reports under SFDR Article 9 for this strategy.",
          updatedAt: "3 Jul 2026",
          source: "ai",
          prompt: "Draft an answer covering our ESG integration approach for this fund",
        },
      ],
    },
    {
      question: "Describe the fund's valuation policy.",
      answer:
        "Portfolio investments are valued quarterly at fair value in accordance with IPEV guidelines. An independent third-party administrator reviews all valuations before they are finalised.",
      categories: [],
      status: "Approved",
      source: "human",
      updatedAt: "3 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
    },
    {
      question: "What is the fund's regulatory status and registration?",
      answer:
        "The Fund is a closed-ended Luxembourg RAIF managed by an AIFM authorised under the AIFMD. It is not registered with the SEC and is offered solely to professional investors.",
      categories: [],
      status: "Approved",
      source: "human",
      updatedAt: "3 Jul 2026",
      sourceDocument: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
    },
    {
      question: "What is the fund's tax domicile?",
      answer:
        "The fund is domiciled in the Cayman Islands, with a parallel Delaware vehicle available for US taxable investors.",
      categories: ["Tax"],
      status: "Approved",
      source: "human",
      updatedAt: "1 Jul 2026",
      sourceDocument: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
      archived: true,
    },
  ],
  "celestial-ix": [
    {
      question: "Does the fund have an ESG policy?",
      answer:
        "Yes, the fund has adopted a formal ESG policy aligned with the SFDR Article 8 classification for the strategy.",
      categories: ["ESG"],
      status: "Approved",
      source: "human",
      updatedAt: "8 Jul 2026",
      sourceDocument: "Celestial_IX_ESG_Policy.pdf",
    },
    {
      question: "Describe the fund's conflicts of interest policy.",
      answer:
        "All potential conflicts are reviewed by an independent Conflicts Committee and disclosed to the LPAC on a quarterly basis.",
      categories: ["Legal", "Compliance"],
      status: "Approved",
      source: "human",
      updatedAt: "8 Jul 2026",
      sourceDocument: "Celestial_IX_ESG_Policy.pdf",
    },
  ],
}

const categoryBadgeClass: Record<string, string> = {
  General: "bg-category-general",
  Compliance: "bg-category-compliance",
  ESG: "bg-category-esg",
  Finance: "bg-category-finance",
  Legal: "bg-category-legal",
  Tax: "bg-category-tax",
}

type SourceDocument = {
  name: string
  status: string
  uploadedAt: string
  docType?: string
}

const initialSourceDocumentsByLibrary: Record<string, SourceDocument[]> = {
  general: [
    { name: "Firm_ADV_Part_2A.pdf", status: "Synced", uploadedAt: "6 Jul 2026" },
  ],
  "apollo-iii": [
    {
      name: "Apollo_Alternatives_III_LPA.pdf",
      status: "Synced",
      uploadedAt: "9 Jul 2026",
      docType: "LPA",
    },
  ],
  "meridian-ii": [
    {
      name: "12_Vega_Capital_Fund_X_DDQ_Completed_Responses__Sample_.docx",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
    },
    {
      name: "05_Vega_Capital_Partners_ESG_Policy_and_2025_Report__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
    },
    {
      name: "01_Vega_Capital_Fund_X_PPM__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
      docType: "PPM",
    },
    {
      name: "07_Vega_Capital_Partners_Org_Chart_and_Team_Bios__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
    },
    {
      name: "02_Vega_Capital_Fund_X_LPA_Key_Terms_and_Side_Letters__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
      docType: "LPA",
    },
    {
      name: "03_Vega_Capital_Partners_Cybersecurity_and_BCP_Policy__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
    },
    {
      name: "06_Vega_Capital_Fund_IX_Audited_FS_2025_and_Track_Record__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
      docType: "Audit report",
    },
    {
      name: "04_Vega_Capital_Fund_X_AML_KYC_Procedures__Sample_.pdf",
      status: "Synced",
      uploadedAt: "13 Jul 2026",
    },
  ],
  "celestial-ix": [
    {
      name: "Celestial_IX_ESG_Policy.pdf",
      status: "Synced",
      uploadedAt: "8 Jul 2026",
    },
  ],
}

const questionTabs = [
  { key: "active", label: "Active" },
  { key: "archive", label: "Archive" },
] as const

const categories = ["All", "General", "Compliance", "ESG", "Finance", "Legal", "Tax"] as const

function ShortenIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 10" fill="none" className={className}>
      <path
        d="M0.75 0C0.335786 0 0 0.335786 0 0.75C0 1.16421 0.335786 1.5 0.75 1.5H12.75C13.1642 1.5 13.5 1.16421 13.5 0.75C13.5 0.335786 13.1642 0 12.75 0H0.75Z"
        fill="currentColor"
      />
      <path
        d="M0.75 4C0.335786 4 0 4.33579 0 4.75C0 5.16421 0.335786 5.5 0.75 5.5H12.75C13.1642 5.5 13.5 5.16421 13.5 4.75C13.5 4.33579 13.1642 4 12.75 4H0.75Z"
        fill="currentColor"
      />
      <path
        d="M0 8.75C0 8.33579 0.335786 8 0.75 8H6.75C7.16421 8 7.5 8.33579 7.5 8.75C7.5 9.16421 7.16421 9.5 6.75 9.5H0.75C0.335786 9.5 0 9.16421 0 8.75Z"
        fill="currentColor"
      />
    </svg>
  )
}

function LengthenIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" fill="none" className={className}>
      <path
        d="M0.75 0C0.335786 0 0 0.335786 0 0.75C0 1.16421 0.335786 1.5 0.75 1.5H12.75C13.1642 1.5 13.5 1.16421 13.5 0.75C13.5 0.335786 13.1642 0 12.75 0H0.75Z"
        fill="currentColor"
      />
      <path
        d="M0.75 4C0.335786 4 0 4.33579 0 4.75C0 5.16421 0.335786 5.5 0.75 5.5H12.75C13.1642 5.5 13.5 5.16421 13.5 4.75C13.5 4.33579 13.1642 4 12.75 4H0.75Z"
        fill="currentColor"
      />
      <path
        d="M0 8.75C0 8.33579 0.335786 8 0.75 8H6.75C7.16421 8 7.5 8.33579 7.5 8.75C7.5 9.16421 7.16421 9.5 6.75 9.5H0.75C0.335786 9.5 0 9.16421 0 8.75Z"
        fill="currentColor"
      />
      <path
        d="M0.75 12C0.335786 12 0 12.3358 0 12.75C0 13.1642 0.335786 13.5 0.75 13.5H12.75C13.1642 13.5 13.5 13.1642 13.5 12.75C13.5 12.3358 13.1642 12 12.75 12H0.75Z"
        fill="currentColor"
      />
    </svg>
  )
}

export default function LibrariesPage() {
  const [libraries, setLibraries] = useState<Library[]>(initialLibraries)
  const [libraryQuery, setLibraryQuery] = useState("")
  const [selectedLibraryId, setSelectedLibraryId] = useState("meridian-ii")
  const [questionTab, setQuestionTab] = useState<"active" | "archive">("active")
  const [categoryFilter, setCategoryFilter] = useState<(typeof categories)[number]>("All")
  const [rightView, setRightView] = useState<"questions" | "sources">("questions")
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const [questionsByLibrary, setQuestionsByLibrary] = useState(initialQuestionsByLibrary)
  const [categoryPickerFor, setCategoryPickerFor] = useState<string | null>(null)
  const [sourcePopoverFor, setSourcePopoverFor] = useState<string | null>(null)
  const [sourcePopoverIndex, setSourcePopoverIndex] = useState(0)
  const sourcePopoverRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!sourcePopoverFor) return
    function handleClickOutside(e: MouseEvent) {
      if (sourcePopoverRef.current && !sourcePopoverRef.current.contains(e.target as Node)) {
        setSourcePopoverFor(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [sourcePopoverFor])
  const [editingQuestion, setEditingQuestion] = useState<string | null>(null)
  const [draftAnswer, setDraftAnswer] = useState("")
  const [draftQuestion, setDraftQuestion] = useState("")
  const [askAiOpenFor, setAskAiOpenFor] = useState<string | null>(null)
  const [askAiPrompt, setAskAiPrompt] = useState("")
  const [generatingFor, setGeneratingFor] = useState<string | null>(null)
  const [revealingFor, setRevealingFor] = useState<string | null>(null)
  const [revealText, setRevealText] = useState("")
  const [aiStatusText, setAiStatusText] = useState("Thinking...")
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({})
  const answerRefs = useRef<Record<string, HTMLParagraphElement | null>>({})
  const questionsScrollRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [overflowingAnswers, setOverflowingAnswers] = useState<Set<string>>(new Set())
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set())

  function toggleExpanded(question: string) {
    setExpandedQuestions((prev) => {
      const next = new Set(prev)
      if (next.has(question)) next.delete(question)
      else next.add(question)
      return next
    })
  }
  const [sourceDocumentsByLibrary, setSourceDocumentsByLibrary] = useState(
    initialSourceDocumentsByLibrary,
  )
  const [readMoreIds, setReadMoreIds] = useState<Set<string>>(new Set())
  const [deleteConfirmFor, setDeleteConfirmFor] = useState<string | null>(null)
  const [archivingIds, setArchivingIds] = useState<Set<string>>(new Set())
  const [historyOpenFor, setHistoryOpenFor] = useState<string | null>(null)
  const [questionSort, setQuestionSort] = useState<"date" | "ai" | "manual">("date")

  function handleUploadDocument(file: File | undefined) {
    if (!file) return
    setSourceDocumentsByLibrary((prev) => ({
      ...prev,
      [selectedLibraryId]: [
        ...(prev[selectedLibraryId] ?? []),
        {
          name: file.name,
          status: "Synced",
          uploadedAt: new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(new Date()),
        },
      ],
    }))
  }

  function handleUploadSourceForQuestion(questionText: string, file: File | undefined) {
    if (!file) return
    handleUploadDocument(file)
    addSourceDocument(selectedLibraryId, questionText, file.name)
  }

  function toggleGroup(group: string) {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })
  }

  function toggleReadMore(question: string) {
    setReadMoreIds((prev) => {
      const next = new Set(prev)
      if (next.has(question)) next.delete(question)
      else next.add(question)
      return next
    })
  }

  function showUndoToast(message: string, onUndo: () => void) {
    toast.custom(
      (id) => (
        <div className="flex w-80 items-center gap-3 rounded-lg border bg-toaster px-4 py-3 shadow-lg">
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 -rotate-90">
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-muted-foreground/25"
            />
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="62.83"
              className="text-primary"
              style={{ animation: "toast-countdown-ring 5000ms linear forwards" }}
            />
          </svg>
          <p className="min-w-0 flex-1 truncate text-sm">{message}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onUndo()
              toast.dismiss(id)
            }}
          >
            Undo
          </Button>
        </div>
      ),
      { duration: 5000 },
    )
  }

  function showSavedToast(message: string) {
    toast.custom(
      () => (
        <div className="flex w-80 items-center gap-3 rounded-lg border bg-toaster px-4 py-3 shadow-lg">
          <CheckCircle2Icon className="size-5 shrink-0 text-status-positive" />
          <p className="min-w-0 flex-1 truncate text-sm">{message}</p>
        </div>
      ),
      { duration: 3000 },
    )
  }

  function deleteQuestion(libraryId: string, questionText: string) {
    const list = questionsByLibrary[libraryId] ?? []
    const index = list.findIndex((q) => q.question === questionText)
    const removed = list[index]
    if (!removed) return
    setQuestionsByLibrary((prev) => ({
      ...prev,
      [libraryId]: (prev[libraryId] ?? []).filter((q) => q.question !== questionText),
    }))
    setDeleteConfirmFor(null)
    showUndoToast("Question deleted", () => {
      setQuestionsByLibrary((prev) => {
        const arr = [...(prev[libraryId] ?? [])]
        arr.splice(index, 0, removed)
        return { ...prev, [libraryId]: arr }
      })
    })
  }

  function unarchiveQuestion(libraryId: string, questionText: string) {
    setQuestionsByLibrary((prev) => ({
      ...prev,
      [libraryId]: (prev[libraryId] ?? []).map((q) =>
        q.question === questionText ? { ...q, archived: false } : q,
      ),
    }))
  }

  function archiveWithUndo(libraryId: string, questionText: string) {
    setArchivingIds((prev) => new Set(prev).add(questionText))
    setTimeout(() => {
      setQuestionsByLibrary((prev) => ({
        ...prev,
        [libraryId]: (prev[libraryId] ?? []).map((q) =>
          q.question === questionText ? { ...q, archived: true } : q,
        ),
      }))
      setArchivingIds((prev) => {
        const next = new Set(prev)
        next.delete(questionText)
        return next
      })
      showUndoToast("Question archived", () => unarchiveQuestion(libraryId, questionText))
    }, 300)
  }

  function updateQuestionCategories(
    libraryId: string,
    questionText: string,
    updater: (categories: string[]) => string[],
  ) {
    setQuestionsByLibrary((prev) => ({
      ...prev,
      [libraryId]: (prev[libraryId] ?? []).map((q) =>
        q.question === questionText ? { ...q, categories: updater(q.categories) } : q,
      ),
    }))
  }

  function removeCategory(libraryId: string, questionText: string, category: string) {
    updateQuestionCategories(libraryId, questionText, (cats) =>
      cats.filter((c) => c !== category),
    )
  }

  function addCategory(libraryId: string, questionText: string, category: string) {
    updateQuestionCategories(libraryId, questionText, (cats) =>
      cats.includes(category) ? cats : [...cats, category],
    )
    setCategoryPickerFor(null)
  }

  function updateAdditionalSources(
    libraryId: string,
    questionText: string,
    updater: (sources: string[]) => string[],
  ) {
    setQuestionsByLibrary((prev) => ({
      ...prev,
      [libraryId]: (prev[libraryId] ?? []).map((q) =>
        q.question === questionText
          ? { ...q, additionalSourceDocuments: updater(q.additionalSourceDocuments ?? []) }
          : q,
      ),
    }))
  }

  function addSourceDocument(libraryId: string, questionText: string, doc: string) {
    updateAdditionalSources(libraryId, questionText, (docs) =>
      docs.includes(doc) ? docs : [...docs, doc],
    )
  }

  function removeSourceDocument(libraryId: string, questionText: string, doc: string) {
    updateAdditionalSources(libraryId, questionText, (docs) => docs.filter((d) => d !== doc))
  }

  function updateQuestionAnswer(libraryId: string, questionText: string, newAnswer: string) {
    setQuestionsByLibrary((prev) => ({
      ...prev,
      [libraryId]: (prev[libraryId] ?? []).map((q) =>
        q.question === questionText ? { ...q, answer: newAnswer } : q,
      ),
    }))
  }

  function updateQuestionText(libraryId: string, oldQuestionText: string, newQuestionText: string) {
    if (!newQuestionText.trim()) return
    setQuestionsByLibrary((prev) => ({
      ...prev,
      [libraryId]: (prev[libraryId] ?? []).map((q) =>
        q.question === oldQuestionText ? { ...q, question: newQuestionText.trim() } : q,
      ),
    }))
  }

  function addNewQuestion() {
    const existing = questionsByLibrary[selectedLibraryId] ?? []
    const blank = existing.find((q) => !q.archived && q.question.trim() === "")
    if (blank) {
      setEditingQuestion(blank.question)
      setDraftQuestion(blank.question)
      setDraftAnswer(blank.answer)
    } else {
      const updatedAt = new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date())
      const newQuestion: LibraryQuestion = {
        question: "",
        answer: "",
        categories: [],
        status: "Draft",
        source: "human",
        updatedAt,
        sourceDocument: "",
      }
      setQuestionsByLibrary((prev) => ({
        ...prev,
        [selectedLibraryId]: [newQuestion, ...(prev[selectedLibraryId] ?? [])],
      }))
      setEditingQuestion("")
      setDraftQuestion("")
      setDraftAnswer("")
    }
    setQuestionTab("active")
    setCategoryFilter("All")
    setSearchOpen(false)
    setSearchQuery("")
    requestAnimationFrame(() => {
      questionsScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
    })
  }

  function jumpToQuestion(q: LibraryQuestion) {
    setSearchOpen(false)
    setSearchQuery("")
    setQuestionTab(q.archived ? "archive" : "active")
    setCategoryFilter("All")
    setExpandedQuestions((prev) => new Set(prev).add(q.question))
    requestAnimationFrame(() => {
      cardRefs.current[q.question]?.scrollIntoView({ behavior: "smooth", block: "center" })
    })
  }

  function applyFormatting(questionText: string, wrap: (selected: string) => string) {
    const el = textareaRefs.current[questionText]
    if (!el) return
    const { selectionStart, selectionEnd, value } = el
    const before = value.slice(0, selectionStart)
    const selected = value.slice(selectionStart, selectionEnd)
    const after = value.slice(selectionEnd)
    const wrapped = wrap(selected)
    setDraftAnswer(before + wrapped + after)
    requestAnimationFrame(() => {
      el.focus()
      el.selectionStart = before.length
      el.selectionEnd = before.length + wrapped.length
    })
  }

  function runAiAction(
    action: "improve" | "shorten" | "lengthen" | "ask",
    questionText: string,
    prompt?: string,
  ) {
    setGeneratingFor(questionText)
    setAiStatusText("Thinking...")
    const current = draftAnswer
    const verbTimer = setTimeout(() => setAiStatusText(`${aiActionVerb[action]}...`), 400)
    setTimeout(() => {
      clearTimeout(verbTimer)
      let result = current
      if (action === "shorten") {
        const firstSentence = current.split(/(?<=[.!?])\s+/)[0]
        result = firstSentence && firstSentence.length < current.length ? firstSentence : current
      } else if (action === "lengthen") {
        result = `${current} Further detail is available in the supporting documentation referenced for this answer.`
      } else if (action === "improve") {
        result = current.trim().replace(/\s+/g, " ")
        result = result.charAt(0).toUpperCase() + result.slice(1)
      } else if (action === "ask") {
        result = `${current} Updated based on the newly uploaded source documents${prompt ? ` — "${prompt}"` : ""}.`
      }
      setAiStatusText("Generating answer...")
      setGeneratingFor(null)
      setRevealText(result)
      setRevealingFor(questionText)
      setTimeout(
        () => {
          setDraftAnswer(result)
          setRevealingFor(null)
        },
        Math.min(result.length * 12, 1800) + 300,
      )
    }, 900)
  }

  function submitAskAi() {
    if (!askAiOpenFor) return
    const questionText = askAiOpenFor
    const prompt = askAiPrompt.trim()
    setAskAiOpenFor(null)
    setAskAiPrompt("")
    runAiAction("ask", questionText, prompt || undefined)
  }

  const [createOpen, setCreateOpen] = useState(false)
  const [newLibraryName, setNewLibraryName] = useState("")
  const [fundQuery, setFundQuery] = useState("")
  const [selectedFunds, setSelectedFunds] = useState<string[]>([])
  const [importFile, setImportFile] = useState<File | null>(null)
  const [renameLibraryFor, setRenameLibraryFor] = useState<string | null>(null)
  const [renameLibraryName, setRenameLibraryName] = useState("")

  function openRenameLibrary(library: Library) {
    setRenameLibraryFor(library.id)
    setRenameLibraryName(library.name)
  }

  function submitRenameLibrary() {
    if (!renameLibraryFor || !renameLibraryName.trim()) return
    const id = renameLibraryFor
    const name = renameLibraryName.trim()
    setLibraries((prev) => prev.map((l) => (l.id === id ? { ...l, name } : l)))
    setRenameLibraryFor(null)
    setRenameLibraryName("")
    showSavedToast("Library renamed")
  }

  function archiveLibrary(id: string) {
    const library = libraries.find((l) => l.id === id)
    if (!library) return
    setLibraries((prev) => prev.map((l) => (l.id === id ? { ...l, archived: true } : l)))
    if (selectedLibraryId === id) {
      const next = libraries.find((l) => l.id !== id && !l.archived)
      if (next) setSelectedLibraryId(next.id)
    }
    showUndoToast("Library archived", () => {
      setLibraries((prev) => prev.map((l) => (l.id === id ? { ...l, archived: false } : l)))
      setSelectedLibraryId(id)
    })
  }

  const matchingFunds = availableFundNames.filter(
    (fund) =>
      !selectedFunds.includes(fund) &&
      fund.toLowerCase().includes(fundQuery.trim().toLowerCase()),
  )

  function resetCreateForm() {
    setNewLibraryName("")
    setFundQuery("")
    setSelectedFunds([])
    setImportFile(null)
  }

  function handleCreateLibrary() {
    if (!newLibraryName.trim()) return
    const id = `custom-${libraries.length + 1}`
    setLibraries((prev) => [
      ...prev,
      {
        id,
        name: newLibraryName.trim(),
        group: selectedFunds.length > 0 ? "Fund-specific" : "Global",
        funds: selectedFunds,
      },
    ])
    setSelectedLibraryId(id)
    setQuestionTab("active")
    setCategoryFilter("All")
    resetCreateForm()
    setCreateOpen(false)
  }

  const selectedLibrary = libraries.find((l) => l.id === selectedLibraryId) ?? libraries[0]
  const questions = questionsByLibrary[selectedLibraryId] ?? []
  const activeQuestions = questions.filter((q) => !q.archived)
  const archivedQuestions = questions.filter((q) => q.archived)
  const searchDialogResults = searchQuery.trim()
    ? questions.filter(
        (q) =>
          q.question.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          q.answer.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : []
  const tabQuestions = questionTab === "active" ? activeQuestions : archivedQuestions
  const categoryQuestions =
    categoryFilter === "All"
      ? tabQuestions
      : tabQuestions.filter((q) => q.categories.includes(categoryFilter))
  const visibleQuestions = [...categoryQuestions].sort((a, b) => {
    if (questionSort === "ai") {
      return (a.source === "ai" ? 0 : 1) - (b.source === "ai" ? 0 : 1)
    }
    if (questionSort === "manual") {
      return (a.source === "human" ? 0 : 1) - (b.source === "human" ? 0 : 1)
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  })
  const sourceDocuments = sourceDocumentsByLibrary[selectedLibraryId] ?? []
  const historyQuestion = questions.find((q) => q.question === historyOpenFor)

  const visibleQuestionKey = visibleQuestions.map((q) => q.question).join("|")
  const expandedKey = [...expandedQuestions].sort().join("|")

  useEffect(() => {
    const measure = () => {
      const next = new Set<string>()
      Object.entries(answerRefs.current).forEach(([question, el]) => {
        if (el && el.scrollHeight > el.clientHeight + 1) {
          next.add(question)
        }
      })
      // Requires layout after paint (scrollHeight vs clientHeight) — can't be derived at render time.
      // Bail out if unchanged so this can't cascade into a render loop.
      setOverflowingAnswers((prev) => {
        if (prev.size === next.size && [...prev].every((q) => next.has(q))) {
          return prev
        }
        return next
      })
    }
    // Defer to the next frame so layout has settled before measuring, then
    // re-measure once web fonts finish swapping in (metrics can shift the line count).
    const raf = requestAnimationFrame(measure)
    document.fonts?.ready.then(measure)
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", measure)
    }
  }, [visibleQuestionKey, selectedLibraryId, expandedKey])
  const historyEntries: AnswerHistoryEntry[] = historyQuestion
    ? (historyQuestion.history ?? [
        {
          answer: historyQuestion.answer,
          updatedAt: historyQuestion.updatedAt,
          source: historyQuestion.source,
        },
      ])
    : []

  return (
    <div className="flex h-svh">
      <aside className="flex w-[21.6rem] shrink-0 flex-col border-r">
        <div className="flex items-center justify-between px-4 py-4">
          <h2 className="text-sm font-medium">Knowledge libraries</h2>
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label="Add library"
            onClick={() => setCreateOpen(true)}
          >
            <PlusIcon />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-3">
          <div className="flex flex-col gap-4">
            {libraryGroups.map((group) => {
              const groupLibraries = libraries.filter(
                (library) =>
                  !library.archived &&
                  library.group === group &&
                  library.name.toLowerCase().includes(libraryQuery.trim().toLowerCase()),
              )
              if (groupLibraries.length === 0) return null
              const groupExpanded = !collapsedGroups.has(group)
              return (
                <div key={group}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className="flex w-full items-center gap-1 px-3 pb-1 text-left"
                  >
                    <ChevronDownIcon
                      className={cn(
                        "size-3.5 text-muted-foreground transition-transform",
                        !groupExpanded && "-rotate-90",
                      )}
                    />
                    <span className="text-xs font-medium text-muted-foreground">{group}</span>
                  </button>
                  {groupExpanded && (
                  <div className="flex flex-col gap-0.5">
                    {groupLibraries.map((library) => (
                      <div
                        key={library.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setSelectedLibraryId(library.id)
                          setQuestionTab("active")
                          setCategoryFilter("All")
                          setSearchOpen(false)
                          setSearchQuery("")
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            setSelectedLibraryId(library.id)
                            setQuestionTab("active")
                            setCategoryFilter("All")
                            setSearchOpen(false)
                            setSearchQuery("")
                          }
                        }}
                        className={cn(
                          "group flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2.5 text-left transition-colors",
                          selectedLibraryId === library.id
                            ? "bg-foreground/5"
                            : "hover:bg-muted/50",
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{library.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {(questionsByLibrary[library.id] ?? []).filter((q) => !q.archived)
                              .length}{" "}
                            answers
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Rename library"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  openRenameLibrary(library)
                                }}
                              >
                                <PencilIcon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Rename</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Archive library"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  archiveLibrary(library.id)
                                }}
                              >
                                <ArchiveIcon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Archive</TooltipContent>
                          </Tooltip>
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="shrink-0 border-t p-3">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)}
              placeholder="Find a library..."
              className="rounded-full pl-9"
            />
          </div>
        </div>
      </aside>

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-6">
          <div className="flex items-center gap-2">
            <Button
              variant={rightView === "questions" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setRightView("questions")}
            >
              <FileQuestionIcon />
              Questions
              <Badge variant="secondary" className="rounded-full px-1.5 text-xs">
                {questions.length}
              </Badge>
            </Button>
            <Button
              variant={rightView === "sources" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setRightView("sources")}
            >
              <FilesIcon />
              Sources
              <Badge variant="secondary" className="rounded-full px-1.5 text-xs">
                {sourceDocuments.length}
              </Badge>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <div className="group/processing relative">
              <button
                type="button"
                aria-label="Ingestion in progress"
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
              >
                <svg viewBox="0 0 24 24" fill="none" className="size-4 shrink-0">
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="text-muted-foreground/25"
                  />
                  <path
                    d="M12 3a9 9 0 0 1 9 9"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="text-status-warning"
                  />
                </svg>
                <span className="text-muted-foreground">Ingestion in progress</span>
              </button>
              <div className="pointer-events-none invisible absolute top-full right-0 z-20 mt-2 w-72 rounded-lg border bg-popover p-3 opacity-0 shadow-md transition-opacity group-hover/processing:visible group-hover/processing:opacity-100">
                <p className="text-xs font-medium text-muted-foreground">
                  {processingDocuments.filter((d) => d.status === "processing").length} in
                  progress · {processingDocuments.filter((d) => d.status === "done").length}{" "}
                  complete
                </p>
                <div className="mt-2 flex flex-col gap-2">
                  {processingDocuments.map((doc) => (
                    <div key={doc.name} className="flex items-center gap-2">
                      {doc.status === "done" ? (
                        <CheckCircle2Icon className="size-3.5 shrink-0 text-status-positive" />
                      ) : (
                        <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-status-warning" />
                      )}
                      <p className="min-w-0 flex-1 truncate text-xs">{doc.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <BellIcon />
              Notifications
            </Button>
          </div>
        </div>
        <div ref={questionsScrollRef} className="min-h-0 flex-1 overflow-y-auto p-6">
        <div className="mx-auto flex max-w-[62.4rem] flex-col gap-6">
          {rightView === "questions" ? (
            <>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">{selectedLibrary.name}</h1>
              {selectedLibrary.funds.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedLibrary.funds.map((fund) => (
                    <Badge key={fund} variant="secondary" className="font-normal">
                      {fund}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button variant="outline">
                <UploadIcon />
                Import
              </Button>
              <Button onClick={addNewQuestion}>
                <PlusIcon />
                Add Questions
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" aria-label="Library actions">
                    <EllipsisIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openRenameLibrary(selectedLibrary)}>
                    <PencilIcon />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => archiveLibrary(selectedLibrary.id)}>
                    <ArchiveIcon />
                    Archive
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div role="tablist" className="flex items-center gap-4 border-b">
            {questionTabs.map((tab) => {
              const count =
                tab.key === "active" ? activeQuestions.length : archivedQuestions.length
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={questionTab === tab.key}
                  onClick={() => {
                    setQuestionTab(tab.key)
                    setCategoryFilter("All")
                  }}
                  className={cn(
                    "-mb-px border-b-2 py-2.5 text-sm font-medium transition-colors",
                    questionTab === tab.key
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label} · {count}
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={categoryFilter === category ? "secondary" : "ghost"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setCategoryFilter(category)}
                  >
                    {category}
                  </Button>
                ))}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Search questions"
                  onClick={() => setSearchOpen(true)}
                >
                  <SearchIcon />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label="Sort">
                      <ArrowUpDownIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setQuestionSort("date")}>
                      Date added
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setQuestionSort("ai")}>
                      AI-assisted first
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setQuestionSort("manual")}>
                      Manually added first
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

          {visibleQuestions.length === 0 ? (
            <Card>
              <div className="py-12 text-center text-sm text-muted-foreground">
                No {questionTab === "active" ? "active" : "archived"} questions in{" "}
                {selectedLibrary.name} yet.
              </div>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
                {visibleQuestions.map((q) => {
                  const isEditing = editingQuestion === q.question
                  const isArchiving = archivingIds.has(q.question)
                  const isReadMore = readMoreIds.has(q.question)
                  const isLongAnswer = overflowingAnswers.has(q.question) || isReadMore
                  const isExpanded = isEditing || expandedQuestions.has(q.question)
                  const sourceBadge =
                    q.source === "ai" ? (
                      <Badge variant="outline" className="gap-1">
                        <SparklesIcon className="size-3" />
                        AI-assisted
                      </Badge>
                    ) : null
                  const categoryBadges = q.categories.map((category) => (
                    <Badge
                      key={category}
                      variant="secondary"
                      className={cn(
                        "gap-1 border-transparent text-category-foreground",
                        categoryBadgeClass[category],
                      )}
                    >
                      {category}
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => removeCategory(selectedLibraryId, q.question, category)}
                          aria-label={`Remove ${category}`}
                          className="rounded-full hover:bg-black/15"
                        >
                          <XIcon className="size-3" />
                        </button>
                      )}
                    </Badge>
                  ))
                  const availableToAdd = allCategories.filter((c) => !q.categories.includes(c))
                  const addCategoryButton = isEditing && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setCategoryPickerFor(
                            categoryPickerFor === q.question ? null : q.question,
                          )
                        }
                        aria-label="Add category"
                        className="flex size-6 items-center justify-center rounded-full border border-dashed text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                      >
                        <PlusIcon className="size-3" />
                      </button>
                      {categoryPickerFor === q.question && availableToAdd.length > 0 && (
                        <div className="absolute left-0 z-10 mt-1 w-40 rounded-md border bg-popover py-1 shadow-md">
                          {availableToAdd.map((category) => (
                            <button
                              key={category}
                              type="button"
                              onClick={() =>
                                addCategory(selectedLibraryId, q.question, category)
                              }
                              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-accent"
                            >
                              {category}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                  const actionIcons = (
                    <div className="flex shrink-0 items-center gap-1 self-start opacity-0 transition-opacity group-hover:opacity-100">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant={isEditing ? "secondary" : "ghost"}
                            size="icon-sm"
                            aria-label={isEditing ? "Done editing" : "Edit"}
                            onClick={() => {
                              if (isEditing) {
                                setEditingQuestion(null)
                              } else {
                                setEditingQuestion(q.question)
                                setDraftAnswer(q.answer)
                                setDraftQuestion(q.question)
                                setExpandedQuestions((prev) => new Set(prev).add(q.question))
                              }
                            }}
                          >
                            <PencilIcon />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isEditing ? "Done editing" : "Edit"}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="View history"
                            onClick={() => setHistoryOpenFor(q.question)}
                          >
                            <HistoryIcon />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>View history</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Archive"
                            onClick={() => archiveWithUndo(selectedLibraryId, q.question)}
                          >
                            <ArchiveIcon />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Archive</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteConfirmFor(q.question)}
                          >
                            <Trash2Icon />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                      </Tooltip>
                    </div>
                  )
                  return (
                    <div
                      key={q.question}
                      ref={(el) => {
                        cardRefs.current[q.question] = el
                      }}
                      className={cn(
                        "grid rounded-card transition-[grid-template-rows] duration-300 ease-in",
                        isArchiving ? "grid-rows-[0fr]" : "grid-rows-[1fr]",
                        isEditing && "border-ring ring-2 ring-ring/50",
                      )}
                    >
                      <div className="overflow-hidden rounded-card">
                        <div
                          className={cn(
                            "group flex flex-col rounded-card border transition-all duration-300 ease-in",
                            isArchiving && "translate-y-2 opacity-0",
                          )}
                        >
                        <div className="flex flex-col overflow-hidden rounded-card">
                          <div className="px-5 py-4">
                            <div className="flex items-start justify-between gap-4">
                              {isEditing ? (
                                <Input
                                  value={draftQuestion}
                                  onChange={(e) => setDraftQuestion(e.target.value)}
                                  style={
                                    {
                                      "--input-radius": "0",
                                      "--input-shadow": "none",
                                    } as React.CSSProperties
                                  }
                                  className="-mx-5 h-auto min-w-0 flex-1 rounded-none border-0 border-b px-5 py-3 font-semibold focus-visible:ring-0"
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => toggleExpanded(q.question)}
                                  className="flex min-w-0 flex-1 items-start gap-2 text-left"
                                >
                                  <ChevronRightIcon
                                    className={cn(
                                      "mt-1 size-4 shrink-0 text-muted-foreground transition-transform",
                                      isExpanded && "rotate-90",
                                    )}
                                  />
                                  <p className="min-w-0 flex-1 font-semibold">{q.question}</p>
                                </button>
                              )}
                              {!isEditing && actionIcons}
                            </div>
                            <div className="min-w-0">
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                {categoryBadges}
                                {addCategoryButton}
                                {!isEditing && sourceBadge}
                              </div>
                              {!isEditing && isExpanded && (
                                <>
                                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                                    Answers
                                  </p>
                                  <p
                                    ref={(el) => {
                                      answerRefs.current[q.question] = el
                                    }}
                                    className={cn(
                                      "mt-1 text-base text-foreground",
                                      !isReadMore && "line-clamp-2",
                                    )}
                                  >
                                    {q.answer}
                                    {isLongAnswer && (
                                      <button
                                        type="button"
                                        onClick={() => toggleReadMore(q.question)}
                                        className="ml-1.5 font-medium whitespace-nowrap text-primary hover:underline"
                                      >
                                        {isReadMore ? "Show less" : "Read more"}
                                      </button>
                                    )}
                                  </p>
                                </>
                              )}
                            </div>
                          </div>
                          {isEditing && (
                            <div className="border-t">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-1.5">
                                  {generatingFor === q.question || revealingFor === q.question ? (
                                    <div className="flex items-center gap-2 py-1">
                                      <FlickerSpinner
                                        grids={aiThinkingGrids}
                                        variant="5x5"
                                        size={16}
                                        onColor="#262626"
                                        offColor="#E5E5E5"
                                      />
                                      <span className="text-sm text-muted-foreground">
                                        {aiStatusText}
                                      </span>
                                    </div>
                                  ) : (
                                  <>
                                    <div className="flex items-center gap-0.5">
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Bold"
                                        onClick={() =>
                                          applyFormatting(
                                            q.question,
                                            (s) => `**${s || "bold text"}**`,
                                          )
                                        }
                                      >
                                        <BoldIcon />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Italic"
                                        onClick={() =>
                                          applyFormatting(
                                            q.question,
                                            (s) => `*${s || "italic text"}*`,
                                          )
                                        }
                                      >
                                        <ItalicIcon />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Heading"
                                        onClick={() =>
                                          applyFormatting(
                                            q.question,
                                            (s) => `## ${s || "Heading"}`,
                                          )
                                        }
                                      >
                                        <HeadingIcon />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Bullet list"
                                        onClick={() =>
                                          applyFormatting(q.question, (s) =>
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
                                          applyFormatting(q.question, (s) =>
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
                                            q.question,
                                            () =>
                                              "| Column 1 | Column 2 |\n| --- | --- |\n| Cell | Cell |",
                                          )
                                        }
                                      >
                                        <TableIcon />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Link"
                                        onClick={() =>
                                          applyFormatting(
                                            q.question,
                                            (s) => `[${s || "link text"}](url)`,
                                          )
                                        }
                                      >
                                        <LinkIcon />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label="Image"
                                        onClick={() =>
                                          applyFormatting(
                                            q.question,
                                            (s) => `![${s || "alt text"}](url)`,
                                          )
                                        }
                                      >
                                        <ImagePlusIcon />
                                      </Button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button
                                            variant="outline"
                                            size="xs"
                                            disabled={
                                              generatingFor === q.question ||
                                              revealingFor === q.question
                                            }
                                            className="gap-1 rounded-full text-primary hover:text-primary"
                                          >
                                            <SparklesIcon className="size-3" />
                                            Edit with AI
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem
                                            onClick={() => runAiAction("improve", q.question)}
                                          >
                                            <SparklesIcon />
                                            Improve
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            onClick={() => runAiAction("shorten", q.question)}
                                          >
                                            <ShortenIcon />
                                            Shorten
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            onClick={() => runAiAction("lengthen", q.question)}
                                          >
                                            <LengthenIcon />
                                            Lengthen
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            onClick={() => setAskAiOpenFor(q.question)}
                                          >
                                            <MessageSquareIcon />
                                            Ask AI
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </div>
                                  </>
                                  )}
                                  </div>
                                  <div className="relative">
                                    <Textarea
                                      ref={(el) => {
                                        textareaRefs.current[q.question] = el
                                      }}
                                      value={draftAnswer}
                                      onChange={(e) => setDraftAnswer(e.target.value)}
                                      readOnly={
                                        generatingFor === q.question ||
                                        revealingFor === q.question
                                      }
                                      style={
                                        {
                                          "--textarea-radius": "0",
                                          "--textarea-shadow": "none",
                                        } as React.CSSProperties
                                      }
                                      className={cn(
                                        "min-h-24 resize-none border-0 px-5 py-3 text-base text-foreground focus-visible:ring-0 md:text-base",
                                        (generatingFor === q.question ||
                                          revealingFor === q.question) &&
                                          "opacity-40",
                                      )}
                                    />
                                    {generatingFor === q.question && (
                                      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-50">
                                        <div className="absolute inset-0 -translate-x-full animate-[shimmer-sweep_1.2s_ease-in-out_infinite] bg-linear-to-r from-transparent via-foreground/25 to-transparent" />
                                      </div>
                                    )}
                                    {revealingFor === q.question && (
                                      <div className="pointer-events-none absolute inset-0 min-h-24 overflow-auto px-5 py-3 text-base whitespace-pre-wrap text-foreground">
                                        {revealText.split("").map((char, i) => (
                                          <span
                                            key={i}
                                            style={{
                                              animationDelay: `${Math.min(i * 12, 1800)}ms`,
                                            }}
                                            className="animate-[char-reveal_0.3s_ease-out_forwards] opacity-0"
                                          >
                                            {char}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-end gap-2 px-5 py-3">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        if (!q.question.trim() && !q.answer.trim()) {
                                          setQuestionsByLibrary((prev) => ({
                                            ...prev,
                                            [selectedLibraryId]: (
                                              prev[selectedLibraryId] ?? []
                                            ).filter((item) => item !== q),
                                          }))
                                        }
                                        setEditingQuestion(null)
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        updateQuestionAnswer(
                                          selectedLibraryId,
                                          q.question,
                                          draftAnswer,
                                        )
                                        updateQuestionText(
                                          selectedLibraryId,
                                          q.question,
                                          draftQuestion,
                                        )
                                        setEditingQuestion(null)
                                        showSavedToast("Changes saved")
                                      }}
                                    >
                                      Save changes
                                    </Button>
                                  </div>
                                </div>
                              )}
                          {isExpanded && (
                          <div className="flex flex-wrap items-center gap-2 bg-muted/60 px-5 py-3 text-sm">
                            {!q.sourceDocument && (
                              <span className="text-muted-foreground">No sources linked</span>
                            )}
                            {q.sourceDocument && (() => {
                              const allSourceDocs = [
                                q.sourceDocument,
                                ...(q.additionalSourceDocuments ?? []),
                              ]
                              const activeIndex = Math.min(
                                sourcePopoverIndex,
                                allSourceDocs.length - 1,
                              )
                              const activeDoc = allSourceDocs[activeIndex]
                              const isOpen = sourcePopoverFor === q.question
                              return (
                                <div className="relative inline-block min-w-0">
                                  <Badge
                                    asChild
                                    variant="secondary"
                                    className="min-w-0 max-w-56 cursor-pointer gap-1.5"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSourcePopoverFor(isOpen ? null : q.question)
                                        setSourcePopoverIndex(0)
                                      }}
                                    >
                                      <FileTextIcon className="size-3 shrink-0" />
                                      <span className="truncate">{q.sourceDocument}</span>
                                      {allSourceDocs.length > 1 && (
                                        <span className="shrink-0 text-muted-foreground">
                                          +{allSourceDocs.length - 1}
                                        </span>
                                      )}
                                    </button>
                                  </Badge>
                                  {isOpen && (
                                    <div
                                      ref={sourcePopoverRef}
                                      className="absolute bottom-full left-0 z-20 mb-2 w-72 rounded-lg border bg-popover p-4 shadow-md"
                                    >
                                      {allSourceDocs.length > 1 && (
                                        <div className="flex items-center gap-1">
                                          <Button
                                            variant="ghost"
                                            size="icon-xs"
                                            aria-label="Previous document"
                                            disabled={activeIndex === 0}
                                            onClick={() =>
                                              setSourcePopoverIndex((i) => Math.max(0, i - 1))
                                            }
                                          >
                                            <ChevronLeftIcon className="size-3.5" />
                                          </Button>
                                          <span className="text-xs text-muted-foreground">
                                            {activeIndex + 1}/{allSourceDocs.length}
                                          </span>
                                          <Button
                                            variant="ghost"
                                            size="icon-xs"
                                            aria-label="Next document"
                                            disabled={activeIndex === allSourceDocs.length - 1}
                                            onClick={() =>
                                              setSourcePopoverIndex((i) =>
                                                Math.min(allSourceDocs.length - 1, i + 1),
                                              )
                                            }
                                          >
                                            <ChevronRightIcon className="size-3.5" />
                                          </Button>
                                        </div>
                                      )}
                                      <div
                                        className={cn(
                                          "flex items-center gap-2",
                                          allSourceDocs.length > 1 && "mt-3",
                                        )}
                                      >
                                        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted">
                                          <FileTextIcon className="size-3.5 text-muted-foreground" />
                                        </div>
                                        <button
                                          type="button"
                                          className="truncate text-sm font-medium hover:underline"
                                        >
                                          {activeDoc}
                                        </button>
                                      </div>
                                      <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">
                                        Sets out the Firm&apos;s policy and the operating
                                        procedures referenced in this answer, including
                                        applicable definitions, effective dates, and any
                                        conditions attached to the disclosed terms. Maintained by
                                        the Legal &amp; Compliance team as part of the standard
                                        due diligence data room.
                                      </p>
                                      {isEditing && activeIndex > 0 && (
                                        <Button
                                          size="xs"
                                          variant="secondary"
                                          className="mt-3"
                                          onClick={() => {
                                            removeSourceDocument(
                                              selectedLibraryId,
                                              q.question,
                                              activeDoc,
                                            )
                                            setSourcePopoverIndex((i) => Math.max(0, i - 1))
                                          }}
                                        >
                                          Remove
                                        </Button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )
                            })()}
                            {isEditing && (
                              <label
                                aria-label="Upload source document"
                                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-button-secondary text-button-secondary-foreground transition-colors hover:bg-button-secondary/80"
                              >
                                <UploadIcon className="size-3" />
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={(e) =>
                                    handleUploadSourceForQuestion(
                                      q.question,
                                      e.target.files?.[0],
                                    )
                                  }
                                />
                              </label>
                            )}
                          </div>
                          )}
                        </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold">Sources</h1>
                <Button variant="outline" asChild>
                  <label className="cursor-pointer">
                    <UploadIcon />
                    Upload document
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleUploadDocument(e.target.files?.[0])}
                    />
                  </label>
                </Button>
              </div>
              {sourceDocuments.length === 0 ? (
                <Card>
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    No source documents for {selectedLibrary.name} yet.
                  </div>
                </Card>
              ) : (
                <div className="overflow-hidden rounded-card border">
                  <div className="divide-y">
                    {sourceDocuments.map((doc, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                          <FileTextIcon className="size-4 text-muted-foreground" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{doc.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            Uploaded {doc.uploadedAt}
                            {doc.docType && <> · {doc.docType}</>}
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="shrink-0 bg-status-positive/15 text-status-positive"
                        >
                          {doc.status}
                        </Badge>
                        <div className="flex shrink-0 items-center gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon-sm" aria-label="View history">
                                <HistoryIcon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>View history</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon-sm" aria-label="Download">
                                <DownloadIcon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Download</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Replace with new version"
                              >
                                <RefreshCwIcon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Replace with new version</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Delete"
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2Icon />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Delete</TooltipContent>
                          </Tooltip>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        </div>

        {askAiOpenFor && (
          <>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-44">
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
                &quot;{draftAnswer.slice(0, 60)}
                {draftAnswer.length > 60 ? "…" : ""}&quot;
              </p>
              <button
                type="button"
                onClick={() => {
                  setAskAiOpenFor(null)
                  setAskAiPrompt("")
                }}
                aria-label="Remove reference"
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <XIcon className="size-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-3 px-4 py-3">
              <label
                aria-label="Upload source document"
                className="flex shrink-0 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <PlusIcon className="size-4" />
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadSourceForQuestion(askAiOpenFor, e.target.files?.[0])
                    e.target.value = ""
                  }}
                />
              </label>
              <input
                autoFocus
                value={askAiPrompt}
                onChange={(e) => setAskAiPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    submitAskAi()
                  } else if (e.key === "Escape") {
                    setAskAiOpenFor(null)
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
      </div>

      {historyOpenFor && (
        <aside className="flex w-80 shrink-0 flex-col border-l">
          <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
            <h2 className="text-sm font-medium">Version history</h2>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              onClick={() => setHistoryOpenFor(null)}
            >
              <XIcon />
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <p className="mb-3 text-sm font-medium">{historyOpenFor}</p>
            {historyEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No history available.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {historyEntries.map((entry, i) => (
                  <div key={i} className="rounded-md border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        {entry.updatedAt}
                      </span>
                      {entry.source === "ai" && (
                        <Badge variant="outline" className="w-fit shrink-0 gap-1">
                          <SparklesIcon className="size-3" />
                          AI-assisted
                        </Badge>
                      )}
                    </div>
                    {entry.source === "ai" && entry.prompt && (
                      <Badge
                        variant="secondary"
                        className="mt-2 w-fit max-w-full font-normal wrap-break-word whitespace-normal"
                      >
                        Prompt: &quot;{entry.prompt}&quot;
                      </Badge>
                    )}
                    <p className="mt-2 text-sm text-muted-foreground">{entry.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}

      <Dialog
        open={searchOpen}
        onOpenChange={(open) => {
          setSearchOpen(open)
          if (!open) setSearchQuery("")
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-lg gap-0 overflow-hidden p-0 outline-4 outline-accent border"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Search questions</DialogTitle>
          </DialogHeader>
          <div className="flex items-center gap-3 border-b px-4 py-3">
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions and answers..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              type="button"
              aria-label="Close"
              onClick={() => {
                setSearchOpen(false)
                setSearchQuery("")
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <XIcon className="size-4" />
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {searchQuery.trim() === "" ? (
              <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                <SearchIcon className="size-8 text-muted-foreground/40" />
                <div>
                  <p className="text-sm font-medium">Search this library</p>
                  <p className="text-xs text-muted-foreground">
                    Find questions and answers by keyword
                  </p>
                </div>
              </div>
            ) : searchDialogResults.length === 0 ? (
              <div className="py-14 text-center text-sm text-muted-foreground">
                No results for &quot;{searchQuery}&quot;
              </div>
            ) : (
              <div className="divide-y">
                {searchDialogResults.map((q) => (
                  <button
                    key={q.question}
                    type="button"
                    onClick={() => jumpToQuestion(q)}
                    className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-accent"
                  >
                    <p className="truncate text-sm font-medium">{q.question}</p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">{q.answer}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!renameLibraryFor}
        onOpenChange={(open) => {
          if (!open) {
            setRenameLibraryFor(null)
            setRenameLibraryName("")
          }
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-sm outline-4 outline-accent border">
          <DialogHeader className="mb-4 sr-only">
            <DialogTitle>Rename library</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rename-library-name">Library name</Label>
            <Input
              id="rename-library-name"
              autoFocus
              value={renameLibraryName}
              onChange={(e) => setRenameLibraryName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitRenameLibrary()
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRenameLibraryFor(null)
                setRenameLibraryName("")
              }}
            >
              Cancel
            </Button>
            <Button onClick={submitRenameLibrary} disabled={!renameLibraryName.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) resetCreateForm()
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-lg outline-4 outline-accent border">
          <DialogHeader className="mb-4 sr-only">
            <DialogTitle>New library</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="library-name">Title</Label>
              <Input
                id="library-name"
                value={newLibraryName}
                onChange={(e) => setNewLibraryName(e.target.value)}
                placeholder="e.g. Horizon Credit Fund IV"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="library-fund">Fund scope</Label>
              <div className="relative">
                <Input
                  id="library-fund"
                  value={fundQuery}
                  onChange={(e) => setFundQuery(e.target.value)}
                  placeholder="Search fund to link to library..."
                />
                {fundQuery.trim() && matchingFunds.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border bg-popover shadow-md">
                    {matchingFunds.map((fund) => (
                      <button
                        key={fund}
                        type="button"
                        className="block w-full px-3 py-2 text-left text-sm hover:bg-accent"
                        onClick={() => {
                          setSelectedFunds((prev) => [...prev, fund])
                          setFundQuery("")
                        }}
                      >
                        {fund}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {selectedFunds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedFunds.map((fund) => (
                    <Badge key={fund} variant="secondary" className="gap-1 pr-1.5">
                      {fund}
                      <button
                        type="button"
                        aria-label={`Remove ${fund}`}
                        onClick={() =>
                          setSelectedFunds((prev) => prev.filter((f) => f !== fund))
                        }
                        className="rounded-full hover:bg-foreground/10"
                      >
                        <XIcon className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Import Q&amp;A (optional)</Label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors hover:bg-muted/50">
                <UploadIcon className="size-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {importFile ? importFile.name : "Drag and drop a file, or click to browse"}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateLibrary} disabled={!newLibraryName.trim()}>
              Create library
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteConfirmFor !== null}
        onOpenChange={(open) => !open && setDeleteConfirmFor(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this question?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            &quot;{deleteConfirmFor}&quot; will be permanently removed from{" "}
            {selectedLibrary.name}. This can&apos;t be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmFor(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteConfirmFor && deleteQuestion(selectedLibraryId, deleteConfirmFor)
              }
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

const SOLID_CATEGORY_TOKENS = ["general", "compliance", "esg", "finance", "legal", "tax"] as const

const solidCategoryClass: Record<(typeof SOLID_CATEGORY_TOKENS)[number], string> = {
  general: "bg-category-general",
  compliance: "bg-category-compliance",
  esg: "bg-category-esg",
  finance: "bg-category-finance",
  legal: "bg-category-legal",
  tax: "bg-category-tax",
}

/** Platform-standard solid/filled tag colour for a category-style label — matches the Knowledge Library's category badges. */
export function solidCategoryClassFor(label: string) {
  const named = SOLID_CATEGORY_TOKENS.find((t) => t === label.toLowerCase())
  if (named) return solidCategoryClass[named]
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) | 0
  }
  return solidCategoryClass[SOLID_CATEGORY_TOKENS[Math.abs(hash) % SOLID_CATEGORY_TOKENS.length]]
}

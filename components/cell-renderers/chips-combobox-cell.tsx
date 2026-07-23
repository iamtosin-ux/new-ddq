"use client"

import { useState } from "react"
import { CheckIcon, SearchIcon } from "lucide-react"
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/vui/popover"
import { cn } from "@/lib/utils"

/**
 * Chips combobox cell, ported from an AG Grid renderer to a controlled
 * component for VUI/TanStack tables. Chip colours come from the theme's
 * category tokens (light + dark) instead of the original raw Tailwind
 * palette; labels matching a token name (compliance, legal, ...) get their
 * canonical colour, everything else hashes into the set. The original's
 * spring animations are intentionally omitted — too playful for this app.
 */

const CATEGORY_TOKENS = [
	"general",
	"compliance",
	"esg",
	"finance",
	"legal",
	"tax",
] as const

const chipClasses: Record<(typeof CATEGORY_TOKENS)[number], string> = {
	general: "bg-category-general/15 text-category-general",
	compliance: "bg-category-compliance/15 text-category-compliance",
	esg: "bg-category-esg/15 text-category-esg",
	finance: "bg-category-finance/15 text-category-finance",
	legal: "bg-category-legal/15 text-category-legal",
	tax: "bg-category-tax/15 text-category-tax",
}

const VISIBLE = 2

function colorFor(label: string) {
	const named = CATEGORY_TOKENS.find((t) => t === label.toLowerCase())
	if (named) return chipClasses[named]
	let h = 0
	for (let i = 0; i < label.length; i++) {
		h = (h * 31 + label.charCodeAt(i)) | 0
	}
	return chipClasses[CATEGORY_TOKENS[Math.abs(h) % CATEGORY_TOKENS.length]]
}

function Chip({ label }: { label: string }) {
	return (
		<span
			className={cn(
				"inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs",
				colorFor(label),
			)}
		>
			{label}
		</span>
	)
}

export function ChipsComboboxCell({
	value,
	options,
	onChange,
	placeholder = "Add labels",
	searchPlaceholder = "Search labels",
	maxSelected,
}: {
	value: string[]
	options: readonly string[]
	onChange: (next: string[]) => void
	placeholder?: string
	searchPlaceholder?: string
	/** 1 = single-select: picking a label replaces the current one. */
	maxSelected?: number
}) {
	const [open, setOpen] = useState(false)
	const [query, setQuery] = useState("")

	const visible = value.slice(0, VISIBLE)
	const overflow = value.length - VISIBLE
	const filtered = options.filter((l) =>
		l.toLowerCase().includes(query.toLowerCase()),
	)

	const toggle = (label: string) => {
		if (value.includes(label)) {
			onChange(value.filter((l) => l !== label))
		} else if (maxSelected === 1) {
			onChange([label])
		} else if (maxSelected === undefined || value.length < maxSelected) {
			onChange([...value, label])
		}
	}

	const handleOpenChange = (next: boolean) => {
		setOpen(next)
		if (!next) setQuery("")
	}

	return (
		<div className="flex h-full w-fit items-center">
			<Popover open={open} onOpenChange={handleOpenChange}>
				<PopoverTrigger asChild>
					<button
						type="button"
						className={cn(
							"flex h-8 w-full items-center gap-1 overflow-hidden rounded-full px-1.5 text-left transition-colors border border-transparent hover:border hover:border-dashed hover:border-border",
							value.length === 0 && "border border-dashed",
							open && "bg-muted" 
						)}
					>
						{visible.map((l) => (
							<Chip key={l} label={l} />
						))}
						{overflow > 0 && (
							<span className="inline-flex shrink-0 items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] leading-none text-muted-foreground">
								+{overflow}
							</span>
						)}
						{value.length === 0 && (
							<span className="text-xs px-1 text-muted-foreground">
								{placeholder}
							</span>
						)}
					</button>
				</PopoverTrigger>
				<PopoverContent align="start" sideOffset={6} className="w-56 gap-0 p-0">
					<div className="flex items-center gap-2 border-b border-border px-2 py-1.5">
						<SearchIcon className="size-3.5 text-muted-foreground" />
						<input
							autoFocus
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder={searchPlaceholder}
							className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground"
						/>
					</div>
					<div className="max-h-48 overflow-y-auto p-1">
						{filtered.length === 0 ? (
							<div className="py-3 text-center text-xs text-muted-foreground">
								No matches
							</div>
						) : (
							filtered.map((label) => {
								const isSelected = value.includes(label)
								return (
									<button
										type="button"
										key={label}
										onClick={() => toggle(label)}
										className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted"
									>
										<span
											className={cn(
												"grid size-4 place-items-center rounded border transition-colors",
												isSelected
													? "border-primary bg-primary text-primary-foreground"
													: "border-input text-transparent",
											)}
										>
											{isSelected && <CheckIcon className="size-3" />}
										</span>
										<span className="font-base">{label}</span>
									</button>
								)
							})
						)}
					</div>
				</PopoverContent>
			</Popover>
		</div>
	)
}

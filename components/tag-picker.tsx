"use client"

import { useState } from "react"
import { CheckIcon, PlusIcon } from "lucide-react"
import { Badge } from "@/components/vui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/vui/popover"
import { solidCategoryClassFor } from "@/lib/category-colors"
import { cn } from "@/lib/utils"

/** Solid-filled tag chips with a dashed "add tag" button, matching the Knowledge Library's category tags. */
export function TagPicker({
	tags,
	options,
	onChange,
	multiple = false,
	emptyLabel = "—",
}: {
	tags: string[]
	options: readonly string[]
	onChange: (next: string[]) => void
	multiple?: boolean
	emptyLabel?: string
}) {
	const [open, setOpen] = useState(false)

	function toggle(tag: string) {
		const selected = tags.includes(tag)
		if (multiple) {
			onChange(selected ? tags.filter((t) => t !== tag) : [...tags, tag])
		} else {
			onChange(selected ? [] : [tag])
			setOpen(false)
		}
	}

	return (
		<div className="flex flex-wrap items-center gap-1.5">
			{tags.length === 0 ? (
				<span className="text-sm text-muted-foreground">{emptyLabel}</span>
			) : (
				tags.map((tag) => (
					<Badge
						key={tag}
						variant="secondary"
						className={cn("border-transparent text-category-foreground", solidCategoryClassFor(tag))}
					>
						{tag}
					</Badge>
				))
			)}
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<button
						type="button"
						aria-label="Add tag"
						className="flex size-5 shrink-0 items-center justify-center rounded-full border border-dashed text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
					>
						<PlusIcon className="size-3" />
					</button>
				</PopoverTrigger>
				<PopoverContent align="start" className="w-44 p-1">
					{options.map((tag) => {
						const selected = tags.includes(tag)
						return (
							<button
								key={tag}
								type="button"
								onClick={() => toggle(tag)}
								className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
							>
								<Badge
									variant="secondary"
									className={cn("border-transparent text-category-foreground", solidCategoryClassFor(tag))}
								>
									{tag}
								</Badge>
								{selected && <CheckIcon className="size-3.5 shrink-0" />}
							</button>
						)
					})}
				</PopoverContent>
			</Popover>
		</div>
	)
}

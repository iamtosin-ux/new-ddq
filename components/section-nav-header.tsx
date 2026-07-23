"use client"

import { useState } from "react"
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function SectionNavHeader({
	label,
	count,
	active,
	expanded,
	done,
	onClick,
	onRename,
	className,
}: {
	label: string
	count?: string
	active?: boolean
	expanded?: boolean
	done?: boolean
	onClick: () => void
	onRename?: (next: string) => void
	className?: string
}) {
	const [editing, setEditing] = useState(false)
	const [draft, setDraft] = useState(label)

	function commit() {
		setEditing(false)
		const next = draft.trim()
		if (onRename && next && next !== label) onRename(next)
		else setDraft(label)
	}

	return (
		<button
			type="button"
			onClick={() => {
				if (onRename && active) {
					setDraft(label)
					setEditing(true)
				} else {
					onClick()
				}
			}}
			className={cn(
				"flex w-full min-w-0 items-center gap-1.5 border-b px-2 py-3.25 text-left text-xs font-medium text-foreground",
				active ? "bg-accent" : "bg-muted",
				className,
			)}
		>
			{expanded !== undefined && (
				<ChevronRightIcon
					className={cn(
						"size-3.5 shrink-0 text-muted-foreground transition-transform",
						expanded && "rotate-90",
					)}
				/>
			)}
			{done !== undefined &&
				(done ? (
					<span className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-status-positive text-white">
						<CheckIcon className="size-2.5" />
					</span>
				) : active ? (
					<CircleIcon className="size-3.5 shrink-0 fill-muted-foreground/40 text-muted-foreground/40" />
				) : (
					<CircleIcon className="size-3.5 shrink-0 text-muted-foreground/40" />
				))}
			{editing ? (
				<input
					autoFocus
					value={draft}
					onChange={(e) => setDraft(e.target.value)}
					onClick={(e) => e.stopPropagation()}
					onBlur={commit}
					onKeyDown={(e) => {
						if (e.key === "Enter") commit()
						if (e.key === "Escape") {
							setDraft(label)
							setEditing(false)
						}
					}}
					className="min-w-0 flex-1 bg-transparent outline-none"
				/>
			) : (
				<span className="min-w-0 flex-1 truncate">{label}</span>
			)}
			{count !== undefined && (
				<span className="shrink-0 text-muted-foreground">{count}</span>
			)}
		</button>
	)
}

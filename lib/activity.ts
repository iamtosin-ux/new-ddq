import {
	LaptopIcon,
	MessageSquareIcon,
	PencilIcon,
	RefreshCwIcon,
	TagIcon,
	UserIcon,
	type LucideIcon,
} from "lucide-react"
import { teamMembers, type AnswerStatus, type DdqQuestionPatch } from "@/lib/ddq"

export const answerStatusMeta: Record<AnswerStatus, { label: string; badgeClass: string }> = {
	unanswered: {
		label: "Unanswered",
		badgeClass: "bg-status-neutral text-status-neutral-foreground",
	},
	"in-progress": {
		label: "In progress",
		badgeClass: "bg-status-info/15 text-status-info",
	},
	"ready-for-review": {
		label: "Ready for review",
		badgeClass: "bg-status-warning/15 text-status-warning",
	},
	approved: {
		label: "Approved",
		badgeClass: "bg-status-positive/15 text-status-positive",
	},
}

export type ActivityKind = "created" | "team" | "assignee" | "status" | "answer" | "note"

export type ActivityEntry = {
	id: string
	kind: ActivityKind
	text: string
	at: Date
}

export const activityKindMeta: Record<ActivityKind, { Icon: LucideIcon; badgeClass: string }> = {
	created: { Icon: LaptopIcon, badgeClass: "bg-muted text-muted-foreground" },
	team: { Icon: TagIcon, badgeClass: "bg-status-info/15 text-status-info" },
	assignee: { Icon: UserIcon, badgeClass: "bg-status-info/15 text-status-info" },
	status: { Icon: RefreshCwIcon, badgeClass: "bg-status-warning/15 text-status-warning" },
	answer: { Icon: PencilIcon, badgeClass: "bg-muted text-muted-foreground" },
	note: { Icon: MessageSquareIcon, badgeClass: "bg-muted text-muted-foreground" },
}

export function timeAgo(date: Date) {
	const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000))
	if (minutes < 1) return "Just now"
	if (minutes < 60) return `${minutes}min ago`
	const hours = Math.round(minutes / 60)
	if (hours < 24) return `${hours}h ago`
	return `${Math.round(hours / 24)}d ago`
}

export function describePatch(patch: DdqQuestionPatch): Array<Pick<ActivityEntry, "kind" | "text">> {
	const entries: Array<Pick<ActivityEntry, "kind" | "text">> = []
	if ("functionTag" in patch) {
		entries.push({
			kind: "team",
			text: patch.functionTag ? `Team set to ${patch.functionTag}` : "Team unassigned",
		})
	}
	if ("assignee" in patch) {
		const member = teamMembers.find((m) => m.initials === patch.assignee)
		entries.push({
			kind: "assignee",
			text: member ? `Assigned to ${member.name}` : "Unassigned",
		})
	}
	if (patch.answerStatus) {
		entries.push({
			kind: "status",
			text: `Status changed to ${answerStatusMeta[patch.answerStatus].label}`,
		})
	}
	if ("answerText" in patch) {
		entries.push({ kind: "answer", text: "Answer edited" })
	}
	return entries
}

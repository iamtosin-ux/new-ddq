import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { AnswerStatus } from "@/lib/ddq"

export const questionStages = ["Draft", "Review", "Approved"] as const

export const answerStatusStageIndex: Record<AnswerStatus, number> = {
	unanswered: 0,
	"in-progress": 0,
	"ready-for-review": 1,
	approved: 2,
}

export function QuestionStepper({
	status,
	className,
}: {
	status: AnswerStatus
	className?: string
}) {
	const currentIndex = answerStatusStageIndex[status]
	return (
		<div className={cn("flex items-center gap-2", className)}>
			{questionStages.map((stage, i) => (
				<div key={stage} className="flex items-center gap-2">
					{i > 0 && <span className="h-px w-4 shrink-0 bg-border" />}
					<div className="flex items-center gap-1.5">
						{i < currentIndex ? (
							<CheckIcon className="size-3 shrink-0 text-muted-foreground" />
						) : (
							<span
								className={cn(
									"size-1.5 shrink-0 rounded-full",
									i === currentIndex ? "bg-foreground" : "bg-muted-foreground/40",
								)}
							/>
						)}
						<span
							className={cn(
								"text-xs whitespace-nowrap",
								i === currentIndex
									? "font-semibold text-foreground"
									: "text-muted-foreground",
							)}
						>
							{stage}
						</span>
					</div>
				</div>
			))}
		</div>
	)
}

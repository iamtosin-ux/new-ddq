import { cn } from "@/lib/utils"
import type { QuestionTable } from "@/lib/ddq"

export function QuestionTableGrid({
	table,
	className,
}: {
	table: QuestionTable
	className?: string
}) {
	return (
		<div className={cn("overflow-x-auto rounded-md border", className)}>
			<table className="w-full text-sm">
				<thead>
					<tr className="border-b bg-muted">
						{table.columns.map((column) => (
							<th key={column} className="px-3 py-1.5 text-left font-medium">
								{column}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{table.rows.map((row, i) => (
						<tr key={i} className={i > 0 ? "border-t" : undefined}>
							{row.map((cell, j) => (
								<td key={j} className="px-3 py-1.5 text-muted-foreground">
									{cell || <span className="text-muted-foreground/40">—</span>}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}

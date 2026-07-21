---
name: building-vui-tables
description: Chooses and builds the right table for a VUI app — the VUI Table component for standard data display, or AG Grid Community for highly interactive tables. Applies when creating data tables, grids, sortable or filterable lists, editable cells, virtualized large datasets, column pinning or grouping, or when deciding between a simple table and a data grid.
user-invocable: true
---

# Building VUI Tables

Pick the right table for the job, then build it. There are two options, and the
choice matters more than the implementation:

1. **VUI Table** (`@/components/vui/table`) — the default. A themed, composable
   table for displaying data.
2. **AG Grid Community** — for *highly interactive* tables. A full data grid
   installed from npm, not from the VUI registry.

Always start from the VUI Table. Only reach for AG Grid when the requirements
genuinely demand grid behavior.

## Decision guide

Use the **VUI Table** when the table:

- Displays records the user reads, scans, or clicks through to a detail view
- Has a manageable number of rows (roughly ≤ a few hundred, or paginated)
- Needs at most simple interactivity — row links, badges/dots for status, a
  toolbar with an external filter input
- Should inherit the brand automatically via whitelabel CSS variables

Use **AG Grid Community** when the requirements include any of:

- Inline cell editing
- Column-level sorting *and* filtering managed inside the table
- Row grouping, column pinning, or column resizing/reordering by the user
- Virtualized rendering of large datasets (thousands of rows)
- Spreadsheet-like interaction (keyboard navigation across cells, range
  selection)

If none of those appear in the requirement, do not introduce AG Grid — the VUI
Table keeps the app lighter and automatically on-brand.

## Option 1 — VUI Table (default)

Install and import:

```bash
vui-run add table
```

```tsx
import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/vui/table"
```

Compose with other VUI components for status and actions:

```tsx
<Table>
	<TableHeader>
		<TableRow>
			<TableHead>Invoice</TableHead>
			<TableHead>Status</TableHead>
			<TableHead className="text-right">Amount</TableHead>
		</TableRow>
	</TableHeader>
	<TableBody>
		{invoices.map((invoice) => (
			<TableRow key={invoice.id}>
				<TableCell className="font-medium">{invoice.number}</TableCell>
				<TableCell>
					<Badge variant="secondary">{invoice.status}</Badge>
				</TableCell>
				<TableCell className="text-right">{invoice.amount}</TableCell>
			</TableRow>
		))}
	</TableBody>
</Table>
```

The VUI Table themes itself through the whitelabel variables
(`--table-border`, `--table-row-hover`, `--table-row-selected`,
`--table-footer`, `--table-head-foreground`, `--table-caption`) — no extra
styling work needed.

## Option 2 — AG Grid Community (highly interactive tables)

AG Grid is **not a VUI registry component** and must not be added to the
registry. It is installed from npm. Before installing, tell the user why the
requirement calls for a data grid and confirm they want it:

```bash
npm install ag-grid-community ag-grid-react
```

Minimal setup (AG Grid v34+ requires module registration once per app):

```tsx
"use client"

import { AgGridReact } from "ag-grid-react"
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community"
import type { ColDef } from "ag-grid-community"

ModuleRegistry.registerModules([AllCommunityModule])

interface Invoice {
	number: string
	status: "paid" | "pending" | "overdue"
	amount: number
}

const columnDefs: ColDef<Invoice>[] = [
	{ field: "number", headerName: "Invoice", pinned: "left" },
	{ field: "status", filter: true },
	{ field: "amount", sortable: true, editable: true },
]

export function InvoiceGrid({ rowData }: { rowData: Invoice[] }) {
	return (
		<div style={{ height: 480 }}>
			<AgGridReact<Invoice>
				rowData={rowData}
				columnDefs={columnDefs}
				defaultColDef={{ sortable: true, resizable: true }}
			/>
		</div>
	)
}
```

### Theming AG Grid

A dedicated VUI theme stylesheet (`ag-grid-style.css`) is being developed
separately and will be the canonical way to brand AG Grid. Until it ships:

- Use AG Grid's default theme as-is — do not hand-build a bespoke theme in the
  app.
- Where a quick visual alignment helps, map only the obvious surface tokens to
  the VUI variables via AG Grid's theming params (e.g. background to
  `var(--background)`, border to `var(--border)`, accent to `var(--primary)`)
  and stop there.
- When `ag-grid-style.css` is available, import it once next to `globals.css`.

### Rules

1. **Default to the VUI Table.** AG Grid is the exception, not the baseline.
2. **Never add AG Grid to the VUI registry** or wrap it as a registry
   component — it stays an npm dependency of the consuming app.
3. **Prompt before installing.** State the interactive requirements that
   justify the grid, then run the npm install.
4. **One grid per justification.** Don't convert every table on a page to AG
   Grid because one table needed it.
5. **Mock data rules still apply** — see the `generating-vui-content` skill
   for realistic datasets; never lorem ipsum, 8–12 rows for display tables,
   larger generated sets only when demonstrating virtualization.

# Constitution

Immutable principles for VUI app development. Every phase — specify, plan, tasks, implement — must comply with these articles. No spec, plan, or generated code may violate them.

---

## Article I: VUI imports only

All component imports resolve to `@/components/vui/`. Never `@/components/ui/`. Layout components import from `@/components/vui/layout/`. The `components.json` file must set `aliases.ui` to `@/components/vui`.

## Article II: VUI colour tokens

Use VUI CSS variable tokens (`bg-button-primary`, `text-card-foreground`, `bg-sidebar`) — never raw Tailwind colours (`bg-blue-500`, `text-gray-900`). Components must respond to theme overrides through the fallback chain.

## Article III: Theme via overrides, not edits

Theme by overriding CSS variables on a wrapper class in `globals.css`. Never modify component source files to change colours, radii, or spacing. Three override levels exist: global (`:root`), scoped (`.theme-*` class), inline (`style` attribute).

## Article IV: @theme inline registration

All CSS variables used by Tailwind v4 utility classes must be registered inside a `@theme inline` block. Without this, `bg-button-primary` generates no CSS output.

## Article V: Compound composition

Compound components must be composed fully. Card requires CardHeader + CardTitle + CardContent. Sidebar requires SidebarProvider + Sidebar + SidebarInset. Dialog requires DialogTrigger + DialogContent + DialogHeader. Never render partial compounds.

## Article VI: Layout shells

Every page sits inside a layout shell. Sidebar apps wrap in SidebarProvider. Topbar apps wrap in TopbarProvider. Page content uses PageWrapper for consistent padding and max-width.

## Article VII: Client directive

Components using hooks, event handlers, or browser APIs must have `"use client"` at the top of the file. Server components are the default — only add the directive when interactivity requires it.

## Article VIII: Realistic data

Never use lorem ipsum, "Test 1", "Product A", or placeholder text. Mock data must use culturally diverse names, realistic copy, relative dates, proper number formatting, and follow the 40/30/20/10 status distribution (positive/pending/negative/other).

## Article IX: VUI CLI first

Use `vui-run` for all component operations — not raw `npx shadcn@latest add`. The CLI resolves from the correct registry, shows theme variable hints, and ensures the right install path.

## Article X: Prefer standard components

Use `Dialog` for modals and overlays — not `ActionaryModal`. Use `Badge` (with variant mapping) for status indicators in tables and lists — not `Dot`, unless the user specifically requests it. Prefer widely understood components over VUI-specific ones where both exist.

## Article XI: Ambiguity markers

When a requirement is unclear, mark it `[NEEDS CLARIFICATION]` in the spec rather than guessing. The agent must surface ambiguity to the user — never silently assume intent.

# CLAUDE.md

This file guides Claude Code when working on this app.

## Project overview

VUI-based Next.js app built with `vui-run create`.

## House style

Make the app look hand-crafted, not templated. Avoid the "AI-generated app" tells: no `uppercase tracking-wide` / `tracking-widest` eyebrow or section labels (use the `Heading` component or sentence-case `font-medium`), no decorative gradients, no emoji as icons (use `lucide-react`), no over-rounded / heavy-shadowed surfaces. See the `prototyping-with-vui` skill for the full list.

## Commands

```bash
npm run dev              # Start dev server
npm run msw              # Dev server with MSW mocks enabled
npm run build            # Production build
npm run lint             # ESLint
npm test                 # Vitest (run once)
npm run test:watch       # Vitest watch mode
```

## Architecture

- **Components:** Installed from https://cn.vui.run registry via shadcn CLI.
  VUI variants land under `@/components/vui/`, plain shadcn under
  `@/components/ui/`.
- **Routing:** Next.js App Router with route groups ((app), (auth)).
- **Navigation:** Sidebar (configurable in `lib/nav-config.ts`).
- **Data:** TanStack Query v5. `createQueryClient` factory in
  `lib/query-client.ts` wires global error toasts through sonner; opt
  out per-query with `meta: { silent: true }`. The client tree mounts
  via `app/providers.tsx` (a client component).
- **Mocks:** MSW 2, off by default. Turn on with `npm run msw` (sets
  `NEXT_PUBLIC_ENABLE_MSW=true`). Handlers live in `mocks/handlers/`;
  the Vitest server is always on.
- **Tests:** Vitest + jsdom + Testing Library. Setup file at
  `test/setup.ts` boots the MSW node server. Keep tests on `lib/`
  and `components/` — App Router server components don't run cleanly
  under Vitest.
- **Theming:** Tailwind v4 + CSS variable fallbacks (`app/globals.css`).

## Key files

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout with theme, Toaster, and `<Providers>` |
| `app/providers.tsx` | Client component: QueryClientProvider + MSW bootstrap |
| `app/(app)/layout.tsx` | Sidebar navigation wrapper |
| `app/(auth)/layout.tsx` | Centred card layout for auth pages |
| `lib/nav-config.ts` | Navigation items (customise here) |
| `lib/query-client.ts` | TanStack Query client factory |
| `lib/errors.ts` | `getErrorMessage(error)` helper |
| `mocks/` | MSW browser worker + node server + handlers |
| `test/setup.ts` | Vitest setup (MSW lifecycle, jest-dom matchers) |
| `vitest.config.mts` | Vitest config |
| `components.json` | shadcn config pointing to cn.vui.run registry |
| `.claude/skills/` | VUI skills for building, theming, and spec-driven workflows |

## Adding components

```bash
vui-run add [name]
```

Components install to `@/components/vui/`. Standard shadcn components install to `@/components/ui/`.

## Skills

The following skills are available in `.claude/skills/`:

- **prototyping-with-vui** — Page composition with VUI components
- **theming-vui-components** — CSS variable theming and brand customisation
- **scaffolding-vui-apps-next** — Multi-page Next.js App Router scaffolding with navigation
- **generating-vui-content** — Realistic mock data generation
- **building-vui-tables** — Choosing between the VUI Table and AG Grid for data tables
- **visualizing-vui-data** — Charts and dashboards with recharts
- **wiring-vui-forms** — Forms with react-hook-form and zod
- **shadcn** — Foundational shadcn/ui patterns
- **vui-run-spec** — Spec-driven build workflow (specify → plan → tasks → implement)

## Full registry

Browse all components at https://docs.vui.run

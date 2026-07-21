# Tasks: [FEATURE_NAME]

> Derived from the implementation plan. Each task is independently executable and verifiable.

## Legend

- `[P]` — Parallelisable (no dependency on other tasks in the same phase)
- `[S]` — Sequential (depends on prior task completing)
- `[C]` — Constitution check required after completion

---

## Phase 0: Scaffold

- [ ] `[S]` Run `vui-run create [name] --framework [framework]`
- [ ] `[S]` Verify clean build (`npm run build`)

## Phase 1: Layout and navigation

- [ ] `[S]` Install layout components: `vui-run add [components]`
- [ ] `[S]` Create root layout with [SidebarProvider | TopbarProvider]
- [ ] `[P]` Add navigation items with icons
- [ ] `[S][C]` Verify build — check Article I (imports), Article V (compound composition), Article VI (layout shell)

## Phase 2: Pages

- [ ] `[P]` Install page components: `vui-run add [components]`
- [ ] `[S]` Define TypeScript types for mock data
- [ ] `[P]` Create `/[route]` — [description]
- [ ] `[P]` Create `/[route]` — [description]
- [ ] `[P]` Create `/[route]` — [description]
- [ ] `[S][C]` Verify build — check Article II (tokens), Article VII (client directive), Article VIII (realistic data)

## Phase 3: Theme

- [ ] `[S]` Run `vui-run variables` to confirm override keys
- [ ] `[S]` Add `.theme-[name]` class to `globals.css`
- [ ] `[S]` Apply theme class to root layout wrapper
- [ ] `[S][C]` Verify build — check Article III (overrides not edits), Article IV (@theme inline)

## Phase 4: Validate

- [ ] `[S]` `npm run build` passes with zero errors
- [ ] `[S]` All routes render without hydration warnings
- [ ] `[S]` Full constitution compliance review (Articles I–XI)

---

## Output

On completion, report:

- **Project path**
- **Routes created** (with component breakdown)
- **Theme applied** (class name and override count)
- **Build status** (pass/fail)
- **Constitution violations** (if any, with article reference)
- **Next steps** (suggested iterations)

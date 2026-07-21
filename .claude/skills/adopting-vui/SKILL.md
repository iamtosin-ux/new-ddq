---
name: adopting-vui
description: Adopts the VUI toolkit into an app that vendored VUI components without the VUI system — wires up `vui-run init`, adds the missing layout family (page-wrapper/sidebar/topbar), migrates hand-overridden theme tokens into a sanctioned VUI theme (keeping the brand), and reconciles a dual ui/vui component layer. Use after `vui-run doctor --deep`, or when an app has `components/vui/` but no vui-run setup, missing layout components, or fonts/colours overridden outside a theme.
user-invocable: true
---

# Adopting the VUI toolkit into an app

This app took the VUI **components** but skipped the VUI **system** — the part that actually
harnesses the UI (the theming chain, the layout primitives, the skills). Your job is to bring it
back onto the system **without breaking the build and without throwing away the brand**. This is a
real app the user owns — you advise and migrate carefully, you never bulldoze.

`vui-run doctor` found the gaps; this skill closes them. Work the backlog in order.

## 0. Read the backlog

`vui-run doctor --deep` wrote **`.vui/doctor-report.json`**. Read it. The `adoption` block tells you
exactly what's wrong: `vendoredVuiCount`, `layoutMissing`, `fontOverrideFile`, `configState`
(`missing`/`stub`/`complete`), `componentsJsonState` (`missing`/`foreign`/`vui`). Each maps to a
section below.

## 1. On-ramp — wire up the toolkit (`vui-run init`)

Run `vui-run init` (idempotent — it won't clobber what's already there). It installs the VUI skills
into `.claude/skills/`, writes `CLAUDE.md`, a VUI-pointing `components.json` (the `@vui` registry +
`ui: @/components/vui` alias), `.mcp.json`, and a `vui.config.json`.

**Honest limitation — say this to the user:** `init` does **not** overwrite an existing
`vui.config.json`. If `configState` is `stub` (e.g. only `version` + `deploy`, no `framework`), `init`
leaves it as-is — the user must add `framework` (and `source` if known) by hand, or re-run with
`--force` *knowing it rewrites the file*. Don't pretend `init` repairs a stub config.

After init, confirm `components.json` now has the `@vui` registry and `aliases.ui:
@/components/vui` (so `vui-run add` works), then continue.

## 2. Add the missing layout family — and actually use it

If `layoutMissing` is true, the app is hand-rolling page structure (the classic tell: a custom shell
with a hardcoded top offset like `pt-[52px]`). Install the family:

```bash
vui-run add page-layout sidebar topbar
```

Then migrate the hand-rolled shell onto `PageWrapper` / `PageContent` / `PageHeader`, **one route at a
time, keeping the dev server green**. See `references/layout-migration.md` for the before/after and why
`page-wrapper` is load-bearing (it owns the page's structure and offsets so individual pages don't
re-invent them). Cross-check page composition against the **`prototyping-with-vui`** skill.

## 3. Migrate hand-overridden tokens into a theme — keep the brand

If `fontOverrideFile` is set, the app overrode theme tokens (e.g. `--font-serif`) **by hand in CSS**,
outside the theme mechanism. A brand serif is **legitimate** — the problem is *where* it lives, not
*that* it exists. Do **not** delete the brand font.

Move it into a sanctioned theme: use **`theme-from-brand`** to capture the brand into a VUI theme
(a `.<slug> { … }` block applied via the theme mechanism + body class), and **`theming-vui-components`**
for per-component variable overrides. The literal `--font-*` declarations then live inside the theme,
not loose at `:root`, so the fallback chain holds. `vui-run clean --reset-theme` is a **last resort**,
only for a genuinely off-brand block — never run it to "fix" a deliberate brand. Never silently
overwrite the user's fonts; show the change and let them confirm.

## 4. Reconcile a dual `ui` + `vui` layer

If the app has both `components/ui/` (legacy/base) and `components/vui/`, pages likely import from
both. Migrate `@/components/ui/*` → `@/components/vui/*` **only where a VUI equivalent exists and the
API matches** — VUI components aren't always drop-in (compound parts, different props). Leave
app-specific pieces with no VUI equivalent where they are. Do it **page by page, never a bulk
find-replace, never breaking the build.** This mirrors the `raw-ui-import` guidance in
**`auditing-vui-prototypes`**; see `references/dual-layer-reconciliation.md` for the migration table and
how to tell a safe drop-in from an API-divergent one.

## 5. Verify

- Re-run `vui-run doctor` (no `--deep`): the adoption checks should clear or downgrade.
- The dev server must still compile and render — spot-check the routes you touched in light and dark.
- Don't hand-edit vendored `components/ui/**` or `components/vui/**`; if a vendored component is wrong,
  re-add it with `vui-run add`.

## Honesty posture (non-negotiable)

This skill operates on a real app the user owns. It **never** blindly deletes brand, **never** does a
mass import rewrite, and **never** hand-edits vendored component files. When a change is a judgment call
— which `ui` components have true VUI equivalents, whether a layout should use a sidebar at all — it
**flags and asks** rather than guessing. The goal is to get the app onto the system, not to win an
argument with its author.

## Related skills
- **`prototyping-with-vui`** — page composition + layout conventions (the target state for §2).
- **`theme-from-brand`** / **`theming-vui-components`** — capturing the brand as a theme (§3).
- **`auditing-vui-prototypes`** — the surface-fix playbook; its `raw-ui-import` guidance informs §4.

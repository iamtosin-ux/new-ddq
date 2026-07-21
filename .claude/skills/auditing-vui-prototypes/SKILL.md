---
name: auditing-vui-prototypes
description: Audits a VUI app for the "AI-generated app" look and remediates the judgment-call problems a deterministic codemod can't safely fix — raw Tailwind status colours → VUI semantic tokens (light + dark), decorative-vs-functional gradients, over-rounding / heavy shadows, uppercase-tracking labels that need restructuring, raw @/components/ui imports, and off-brand theme values. Use when cleaning up, hardening, de-AI-ifying, or design-reviewing a VUI app, or after `vui-run clean` reports findings.
user-invocable: true
---

# Auditing and cleaning up a VUI app

Hand-built UI drifts into the "AI-generated app" look: `UPPERCASE TRACKING-WIDE`
eyebrows, raw Tailwind colours (`bg-blue-100`, `text-emerald-700`) instead of VUI
tokens, decorative gradients, over-rounding + heavy shadows. `vui-run clean` fixes the
one *mechanical* tell automatically; **this skill does the judgment work it leaves behind.**

The canonical rules live in the `prototyping-with-vui` skill, section *"Visual taste —
avoid the 'AI-generated app' look"*. This skill is the remediation playbook for them.

## 1. Run the deterministic pass first — it builds your work list

```bash
vui-run clean --fix --write-report
```

- `--fix` strips every `uppercase` + `tracking-*` token from class strings (the safe,
  mechanical fix). You don't need to touch those.
- `--write-report` drops `.vui/clean-report.json`. **Read it — it is your backlog.**

The report's `summary.byCategory` and `findings[]` (each with `file`, `line`, `category`,
`snippet`, `autofixable`) tell you exactly what's left. Everything with
`autofixable: false` is your job. Work category by category.

## 2. Remediate the judgment categories

### `raw-color` — the big one (raw Tailwind palette → VUI semantic token)

This is usually the largest category. Hand-written UI hardcodes status/badge palettes
(`bg-emerald-100 text-emerald-900 dark:bg-emerald-950`) instead of using semantic tokens,
so the app ignores its own theme and breaks in dark mode.

- **Read `references/token-map.md`** — it maps every raw palette family to the VUI
  semantic token (and tells you when to define the `--status-*` ramp).
- Map by **meaning, not hue**: a `RESOLVED`/success badge → the positive token, an SLA
  `at-risk` dot → the warning token, a destructive action → `--destructive`. **Keep
  distinct statuses distinct** — don't flatten five states to one colour.
- Most apps need a small **status ramp** defined once in `globals.css` (VUI ships
  `--destructive` but no success/warning/info). The token-map gives you the exact block.
- Preserve light **and** dark: semantic tokens handle both, so you can usually delete the
  `dark:` variants entirely once you switch to a token.

### `decorative-gradient` vs `css-gradient` — triage, don't blanket-remove

- `decorative-gradient` (a `bg-gradient-to-*` / `from-*` / `to-*` class) on a header,
  card, or button → replace with a flat VUI surface (`bg-card`, `bg-muted`,
  `bg-button-primary`).
- `css-gradient` (a `linear/radial/conic-gradient(` in a `style={{}}`) is flagged **info**
  because it is often **functional** — a chart, a pie, a sparkline. **Open it and judge.**
  Functional → leave it. Decorative → flatten it. Never blanket-strip these.

### `over-rounding-shadow` — pull back, keep the intentional ones

`rounded-3xl`/`rounded-2xl` + `shadow-2xl`/`shadow-xl` everywhere reads as templated.
Keep big rounding/shadow on genuinely floating surfaces (a FAB, a popover, a modal); on
inline cards/sections, drop to component defaults / VUI radius tokens (`rounded-card`,
`rounded-lg`, `shadow-sm`).

### Labels that need *restructuring* (not just token-stripping)

`--fix` removed the `uppercase`/`tracking-*` tokens, but a label that was a faux-heading
should become a real one: use the `Heading` component (`<Heading as="h3" size="sm">`) or
sentence-case `font-medium` / `font-semibold`. Re-read the now-stripped eyebrows and
promote the ones that are actually section headings.

### `raw-ui-import` — migrate to VUI

`from "@/components/ui/…"` should be `from "@/components/vui/…"` where a VUI equivalent
exists. **Check the API** — VUI components aren't always drop-in (compound parts,
different props). If unsure, leave it and flag it; don't break the build for a rename.

### `emoji` — swap for icons

Emoji in a heading/button/label → a `lucide-react` icon. Emoji inside realistic *mock
data* (a chat message, a user's note) is fine — use judgment.

## 3. Theme taste (only if it's actually off-brand)

If `globals.css` has hand-edited, garish, or off-brand theme values, recommend
`vui-run clean --reset-theme` (re-applies the sanctioned bundled theme) or
`vui-run theme <slug>`. **Never silently overwrite a theme** — surface it, then let the
user choose. Most apps' globals.css is fine; the leak is almost always the
`raw-color` classes above, not the theme block.

## 4. Verify — and don't break the build

- Re-run `vui-run clean` (no `--fix`). `uppercase-tracking` should be 0 and `raw-color`
  should be drastically down. Confirm you didn't introduce new raw colours.
- The dev server is always running — the app must still compile and render. Spot-check
  the pages you touched in both light and dark mode.
- Cross-check your edits against the `prototyping-with-vui` and `theming-vui-components`
  skills.

## Scope

`vui-run clean` deliberately **skips** `components/ui/**` and `components/vui/**` (vendored
primitives managed by `vui-run add`). Don't hand-edit those to chase a finding — fix
your own pages and components. If a vendored component is genuinely wrong, re-add it with
`vui-run add` rather than editing it in place.

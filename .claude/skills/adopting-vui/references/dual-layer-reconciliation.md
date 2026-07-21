# Reconciling a dual `ui` + `vui` component layer

Apps that vendored VUI often end up with **two** component folders: a legacy `components/ui/`
(base-ui / older shadcn / hand-rolled) and the copied `components/vui/`. Pages import from both. The
goal is to converge on `components/vui/*` where a true VUI equivalent exists, while leaving genuinely
app-specific pieces alone.

## The rule

Migrate `@/components/ui/<x>` → `@/components/vui/<x>` **only when**:
1. a `components/vui/<x>` equivalent exists, **and**
2. the API matches (same parts/props), or the call sites are few enough to adjust safely.

Otherwise leave it. **Never** do a blind project-wide find-replace — VUI components aren't always
drop-in (compound parts, renamed props), and a bulk rewrite will break the build.

## Classifying a component

| Case | Action |
| --- | --- |
| VUI equivalent, identical API (e.g. `button`, `card`, `input`, `badge`, `dialog`) | Migrate the import; verify props compile. |
| VUI equivalent, **divergent** API (compound parts, different prop names) | Migrate per call site, adjusting usage; if many sites, do it incrementally and flag. |
| **No** VUI equivalent — app-specific (e.g. a bespoke `mini-donut`, `overflow-menu`, a domain `empty-state`) | Leave in `components/ui/`. These are legit app code, not VUI drift. |

## How to work

- Go **page by page**, not folder by folder. Migrate a route's imports, confirm it compiles and
  renders (dev server stays green), then move to the next.
- Prefer the VUI component's documented API — check `vui-run docs <name>` / the `prototyping-with-vui`
  references rather than assuming the legacy props carry over.
- When unsure whether two components are equivalent, **flag it to the user** instead of guessing. A
  wrong "equivalent" swap is worse than leaving the legacy import.
- Don't hand-edit files under `components/vui/**` — if a vendored VUI component is stale or wrong,
  re-add it with `vui-run add`.

This mirrors the `raw-ui-import` guidance in the `auditing-vui-prototypes` skill — the difference is
scale: there it's a tell to flag, here it's a migration to carry out carefully on a real app.

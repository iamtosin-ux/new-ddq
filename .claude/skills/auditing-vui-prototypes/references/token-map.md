# Raw Tailwind colour → VUI semantic token

The `raw-color` findings are hardcoded Tailwind palette classes (`bg-blue-100`,
`text-emerald-700`, `bg-amber-500`) that bypass the theme. Replace them with the VUI
semantic token that carries the same **meaning**, so the prototype follows its theme and
works in dark mode automatically.

> Map by **meaning, not hue.** A green "Resolved" badge maps to the *positive* token, not
> "the green one". Keep distinct statuses on distinct tokens.

## Surfaces, text, borders, brand (use existing VUI tokens)

| Raw pattern | VUI token class | Notes |
|---|---|---|
| `bg-{c}-50/100/200` (subtle panel) | `bg-muted` / `bg-card` / `bg-accent` | tinted fills → `bg-muted`; a raised surface → `bg-card` |
| `bg-white` / `bg-gray-50` page bg | `bg-background` | |
| `text-{c}-700/800/900` body text | `text-foreground` | |
| `text-gray-400/500` secondary text | `text-muted-foreground` | |
| `border-{c}-200/300` | `border` | inputs → `border-input` |
| brand accent `bg-indigo-600`, `text-blue-600` | `bg-primary` / `text-primary` / `bg-button-primary` | the single accent |
| text/icon ON a coloured fill | the matching `-foreground` token | e.g. `bg-primary text-primary-foreground` |
| error/danger `bg-red-*`, `text-red-600` | `bg-destructive` / `text-destructive` | VUI ships `--destructive` |
| ring/focus `ring-blue-500` | `ring-ring` | |

After switching to a semantic token you can usually **delete the `dark:` variants** — the
token already resolves per theme.

## Status ramps (case states, SLA, priority) — define the `--status-*` tokens

VUI ships `--destructive` but **no success / warning / info** tokens. For the common
status-badge palette, define a small theme-aware ramp **once** in `globals.css` (the
pattern already used in the co-invest prototype), then map to it. Add inside the base
layer, and dim for dark:

```css
:root {
  --status-positive: oklch(0.62 0.17 150);  --status-positive-foreground: oklch(0.98 0 0);
  --status-warning:  oklch(0.75 0.16 75);   --status-warning-foreground:  oklch(0.2 0 0);
  --status-critical: var(--destructive);    --status-critical-foreground: oklch(0.98 0 0);
  --status-info:     oklch(0.6 0.13 250);   --status-info-foreground:     oklch(0.98 0 0);
  --status-neutral:  var(--muted);          --status-neutral-foreground:  var(--muted-foreground);
}
.dark {
  --status-positive: oklch(0.55 0.14 150);
  --status-warning:  oklch(0.68 0.14 75);
  --status-info:     oklch(0.55 0.12 250);
}
@theme inline {
  --color-status-positive: var(--status-positive);
  --color-status-positive-foreground: var(--status-positive-foreground);
  --color-status-warning: var(--status-warning);
  --color-status-warning-foreground: var(--status-warning-foreground);
  --color-status-critical: var(--status-critical);
  --color-status-critical-foreground: var(--status-critical-foreground);
  --color-status-info: var(--status-info);
  --color-status-info-foreground: var(--status-info-foreground);
  --color-status-neutral: var(--status-neutral);
  --color-status-neutral-foreground: var(--status-neutral-foreground);
}
```

That makes `bg-status-positive`, `text-status-warning-foreground`, etc. available as
Tailwind classes. Map the raw palette by meaning:

| Raw palette family | Meaning | Token class |
|---|---|---|
| `emerald` / `green` / `teal` | success, resolved, on-track, active | `bg-status-positive` (+ `text-status-positive-foreground`) |
| `amber` / `yellow` / `orange` | warning, at-risk, pending | `bg-status-warning` |
| `red` / `rose` | error, breached, critical, high priority | `bg-status-critical` (or `bg-destructive`) |
| `blue` / `sky` / `cyan` | info, new, in-progress | `bg-status-info` |
| `gray` / `slate` / `zinc` / `neutral` / `stone` | neutral, scheduled, draft, inactive | `bg-status-neutral` |
| `violet` / `purple` / `fuchsia` / `pink` / `indigo` | a *distinct* extra state | reuse `--accent`, or add `--status-accent` to the ramp |

Soft "tinted badge" look (light bg + dark text) reads well as `bg-status-{x}/15
text-status-{x}` or `bg-status-{x} text-status-{x}-foreground` for a solid badge — pick one
and apply it consistently across the status set.

## Worked example

```diff
- const STATUS = {
-   SCHEDULED: "bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200",
-   NEW:       "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200",
-   RESOLVED:  "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
- }
+ const STATUS = {
+   SCHEDULED: "bg-status-neutral/15 text-status-neutral-foreground",
+   NEW:       "bg-status-info/15 text-status-info",
+   RESOLVED:  "bg-status-positive/15 text-status-positive",
+ }
```

Distinct meanings preserved, the `dark:` variants gone (the tokens handle it), and the
palette now follows the theme.

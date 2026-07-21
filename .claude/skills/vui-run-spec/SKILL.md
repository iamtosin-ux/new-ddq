---
name: vui-run-spec
description: Spec-driven VUI app development — takes a brief through specify → plan → tasks → implement phases, producing reviewable artefacts at each step before writing any code. Based on GitHub's spec-driven development pattern.
user-invocable: true
---

# VUI Spec-Driven App Development

Build VUI apps through a structured specification workflow. Instead of jumping straight to code, each phase produces a reviewable markdown artefact. The user approves (or refines) before the next phase begins.

> Inspired by [GitHub Spec Kit](https://github.com/github/spec-kit). Adapted for building VUI apps.

## Workflow

### Phase 1: Specify

**Input:** A brief from the user (e.g. "LP dashboard with portfolio table and performance charts")

**Action:** Generate a feature spec using [templates/spec.md](./templates/spec.md). Identify pages, components, layout shell, theme requirements. Mark anything unclear as `[NEEDS CLARIFICATION]`.

**Output:** `spec.md` — presented to the user for review.

**Gate:** User approves the spec before proceeding. Any `[NEEDS CLARIFICATION]` items must be resolved.

---

### Phase 2: Plan

**Input:** The approved spec.

**Action:** Generate an implementation plan using [templates/plan.md](./templates/plan.md). Select components from the VUI registry, define the route structure, plan the theme, identify dependencies.

**Output:** `plan.md` — presented to the user for review.

**Gate:** User approves the plan. Component selection and architecture must be confirmed.

---

### Phase 3: Tasks

**Input:** The approved plan.

**Action:** Derive an executable task list using [templates/tasks.md](./templates/tasks.md). Mark tasks as `[P]` (parallelisable) or `[S]` (sequential). Tag tasks requiring constitution checks with `[C]`.

**Output:** `tasks.md` — presented to the user for review.

**Gate:** User approves the task breakdown. This is the last chance to adjust scope before code is written.

---

### Phase 4: Implement

**Input:** The approved task list.

**Action:** Execute tasks in order. After each phase (scaffold → layout → pages → theme → validate), verify the build passes and check constitutional compliance. If the build fails, fix and retry up to 3 times.

**Output:** A working app with a completion report.

---

## Constitution

All phases must comply with the [constitution](./constitution.md) — 11 articles covering imports, theming, composition, component selection, data quality, and ambiguity handling. The constitution is checked:

- During **specify** — specs must not contradict constitutional principles
- During **plan** — component selection and architecture must comply
- During **tasks** — `[C]`-tagged tasks include explicit compliance verification
- During **implement** — build validation includes a constitution review

## Reference material

The agent should consult these sibling skills during planning and implementation:

| Reference | Skill | When |
|---|---|---|
| `references/component-apis.md` | `prototyping-with-vui` | Selecting and composing components |
| `references/variable-map.md` | `theming-vui-components` | Planning theme overrides |
| `references/page-recipes.md` | `prototyping-with-vui` | Structuring pages |
| `references/form-recipes.md` | `wiring-vui-forms` | Building forms |
| `references/chart-recipes.md` | `visualizing-vui-data` | Building dashboards and charts |
| `references/domain-datasets.md` | `generating-vui-content` | Generating realistic data |

> All paths are relative to `.claude/skills/[skill-name]/`. For example: `.claude/skills/prototyping-with-vui/references/component-apis.md`

## Key difference from vui-run

`vui-run` is a passive skill — it enforces rules when the agent is already building. `vui-run-spec` is an active workflow — it drives the process from brief to working app through explicit review gates. Use `vui-run-spec` when you want structured, reviewable output. Use `vui-run` when you're building ad hoc and just need the rules enforced.

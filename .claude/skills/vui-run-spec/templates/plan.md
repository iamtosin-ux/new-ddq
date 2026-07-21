# Implementation plan: [FEATURE_NAME]

> Derived from the feature spec. Adds technical decisions and architecture.

## Architecture

- **Framework:** [next | vite]
- **Layout shell:** [SidebarProvider | TopbarProvider]
- **Routing:** [App Router file-based | Vite SPA with react-router]

## Component selection

| Component | Install command | Category | Used on |
|---|---|---|---|
| [Display name] | `vui-run add [name]` | [category] | [page(s)] |

> **IMPORTANT:** Always install via `vui-run add [name]` — never `npx shadcn@latest add https://cn.vui.run/r/[name]`. See constitution Article IX.

## Theme plan

**Override class:** `.theme-[name]`

**Variables:**

```css
.theme-[name] {
  --primary: [value];
  --button-primary: [value];
  /* ... */
}
```

> Use `vui-run variables` to verify override keys before implementation.

## Route structure

```
app/
├── layout.tsx          # Root layout with theme class + shell
├── page.tsx            # [Description]
├── [route]/
│   └── page.tsx        # [Description]
└── [route]/
    └── page.tsx        # [Description]
```

## Data model

```tsx
type [Entity] = {
  id: string
  // ...
}
```

> Types defined before data. Mock data follows constitution Article VIII.

## Phases

### Phase 0: Scaffold

- Create project with `vui-run create`
- Verify clean build

### Phase 1: Layout and navigation

- Install layout components
- Wire shell (sidebar or topbar) with navigation items
- Verify build

### Phase 2: Pages

- Install page-level components
- Create route files with realistic mock data
- Wire components into layout
- Verify build

### Phase 3: Theme (if applicable)

- Add theme class to `globals.css`
- Apply to root layout
- Verify visual output

### Phase 4: Validate

- `npm run build` passes
- All routes render
- Constitution compliance check (Articles I–XI)

## Dependencies

| Package | Purpose | Required? |
|---|---|---|
| `date-fns` | Relative date formatting | If dates are displayed |
| `recharts` | Charts and data viz | If dashboard includes charts |
| `lucide-react` | Icons | If navigation or actions need icons |

## Risks

- [Risk 1 and mitigation]
- [Risk 2 and mitigation]

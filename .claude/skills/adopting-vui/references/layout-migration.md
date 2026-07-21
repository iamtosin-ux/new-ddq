# Layout migration — hand-rolled shell → `PageWrapper`

## Why `page-wrapper` is load-bearing

`PageWrapper` (from `@/components/vui/layout/page-layout`) owns a page's structure and spacing so
individual pages don't re-invent it. It composes cleanly inside `SidebarInset`, stacks an optional
`PageHeader` above `PageContent`, and handles the offsets that a fixed topbar/sidebar introduce. When
an app skips it, every page hand-rolls its own container — and you get the classic tell: a fixed
top bar plus a magic `pt-[52px]` (or similar) sprinkled across routes to clear it.

The family:
- `PageWrapper` — top-level container (variants: `full` | `focused` | `slim` | `fluid`).
- `PageContent` — the main content area.
- `PageHeader` → `PageHeaderContent` (`PageHeaderTitle`, `PageHeaderDescription`),
  `PageHeaderActions` (primary buttons), `PageHeaderBack`.

## The anti-pattern (before)

```tsx
// A hand-rolled shell with a hardcoded offset to clear a fixed TopBar.
return (
  <>
    <TopBar />
    <div className="pt-[52px]">
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Cases</h1>
        {/* content */}
      </div>
    </div>
  </>
)
```

Every page repeats `pt-[52px]` and its own padding/title markup. Change the topbar height and you hunt
down every magic number.

## The target (after)

```tsx
import { PageWrapper, PageContent, PageHeader, PageHeaderContent, PageHeaderTitle, PageHeaderActions } from "@/components/vui/layout/page-layout"

return (
  <PageWrapper>
    <PageHeader>
      <PageHeaderContent>
        <PageHeaderTitle>Cases</PageHeaderTitle>
      </PageHeaderContent>
      <PageHeaderActions>{/* primary action */}</PageHeaderActions>
    </PageHeader>
    <PageContent>{/* content */}</PageContent>
  </PageWrapper>
)
```

The offset and structure now live in the layout components; the page declares intent, not pixels.

## How to migrate

1. `vui-run add page-layout sidebar topbar`.
2. Move the fixed shell (the `TopBar` + offset) into the app/layout level — the sidebar/topbar
   components manage their own spacing, so the per-page `pt-[52px]` goes away.
3. Convert **one route at a time** to `PageWrapper`/`PageContent`/`PageHeader`. Keep the dev server
   running and confirm each route renders before moving on.
4. For full-bleed screens (dashboards, canvases, auth) that genuinely have no header, a plain `<main>`
   is fine — `PageWrapper` is for standard pages, not a mandate on every screen.
5. Cross-check conventions against the `prototyping-with-vui` skill.

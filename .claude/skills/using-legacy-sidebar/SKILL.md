---
name: using-legacy-sidebar
description: Swap an app's app-shell sidebar to the pre-redesign Legacy Sidebar. Triggers when the user says "use the old sidebar", "legacy sidebar", "previous sidebar shape", "Apax-style sidebar", or asks to revert to the older app shell. Walks through installing legacy-sidebar with deferred-logo defaults (plain text wordmark + mark) and rewiring the layout.
user-invocable: true
---

# Using Legacy Sidebar

`LegacySidebar` is an opinionated wrapper around the `Sidebar` primitive
that bakes in the pre-redesign app shell shape:

- Branded header with a wordmark logo (expanded) and an icon logo (collapsed)
- Labelled nav sections (`DASHBOARD`, `SETTINGS`, etc.)
- Footer slot (defaults to a collapse trigger, override with a user menu)
- Sidebar rail for click-to-expand from collapsed state

Use it when the design team's redesign of `Sidebar` doesn't fit, or when
migrating an app that was built around the old shape — the consumer
passes nav config + two logo nodes, no compound-component boilerplate.

## When to use

Trigger this skill when the user says any of:

- "Use the old sidebar"
- "Legacy sidebar"
- "Previous sidebar shape"
- "I want the [Apax/Celestial/etc.]-style sidebar back"
- "Switch to the old app shell"

## Logos: defer with plain text, swap in real assets later

The `logo` prop is required — but logos are often the slowest part to
finalize. Default to **plain-text** `Wordmark` and `Mark` helpers so the
sidebar works immediately; swap them for real SVGs/images later when
brand assets land.

**Ask the user up front:** "Do you have logos ready, or should I default
to plain text using your project / company name?"

If they say "later" / "skip" / "I'll add them later", drop in the
plain-text defaults below. If they hand over assets (paths, inline SVG,
`next/image` refs), inline those instead — same shape, just different
node bodies.

### Plain-text defaults

```tsx
function Wordmark() {
  return <div className="flex items-center gap-2 px-2 py-1.5">CELESTIAL</div>
}

function Mark() {
  return <div className="flex items-center justify-center px-1 py-1.5">C</div>
}
```

Replace `CELESTIAL` and `C` with the user's project / company name and
its first letter. These render at the size the legacy sidebar's header
expects (h-19 expanded, ~4.5rem when collapsed).

### Swapping for real assets later

When the user is ready, replace the body of each helper:

```tsx
function Wordmark() {
  return <img src="/wordmark.svg" alt="Brand" className="h-7" />
}
function Mark() {
  return <img src="/mark.svg" alt="Brand" className="size-8" />
}
```

For Next.js: use `next/image` with `width`/`height` props instead of
`<img>` so it benefits from the optimizer.

## Recipe

### 1. Install the component

```bash
vui-run add legacy-sidebar --overwrite
```

This pulls in the `sidebar` primitive (and its own deps: button,
input, separator, sheet, skeleton, tooltip) automatically via registry
dependencies. Use `--overwrite` so shadcn doesn't prompt mid-install
when those deps already exist with local edits — common in scaffolded
projects where files like `separator.tsx` may have been touched (e.g.
`"use client"` removed for Vite).

If you skip `--overwrite` and shadcn prompts about an existing file,
the install hangs waiting for input. Re-run with `--overwrite` rather
than piping `echo "y"` — it's cleaner and skips identical-content
warnings.

### 2. Identify the layout file

- **Next.js App Router**: `app/(app)/layout.tsx` or wherever `<Sidebar>` was previously composed.
- **Vite + React Router**: `src/layouts/app-layout.tsx`.

### 3. Replace the existing sidebar composition

Before (typical compound-component composition):

```tsx
<SidebarProvider>
  <Sidebar>
    <SidebarHeader>{/* logo */}</SidebarHeader>
    <SidebarContent>
      {/* SidebarGroup, SidebarMenu, SidebarMenuButton, etc. */}
    </SidebarContent>
  </Sidebar>
  <SidebarInset>{children}</SidebarInset>
</SidebarProvider>
```

After (Vite + React Router, with plain-text deferred logos):

```tsx
import { useLocation, Link, Outlet } from "react-router"
import {
  SidebarProvider,
  SidebarInset,
  SidebarMenuButton,
} from "@/components/vui/sidebar"
import { LegacySidebar } from "@/components/vui/legacy-sidebar"
import { navItems } from "@/lib/nav-config"

function Wordmark() {
  return <div className="flex items-center gap-2 px-2 py-1.5">CELESTIAL</div>
}
function Mark() {
  return <div className="flex items-center justify-center px-1 py-1.5">C</div>
}

export function AppLayout() {
  const { pathname } = useLocation()
  const sections = navItems.map((section) => ({
    ...section,
    items: section.items.map((item) => ({
      ...item,
      isActive: pathname === item.href || pathname.startsWith(item.href + "/"),
    })),
  }))

  return (
    <SidebarProvider>
      <LegacySidebar
        logo={{ expanded: <Wordmark />, collapsed: <Mark /> }}
        sections={sections}
        renderItem={(item) => (
          <SidebarMenuButton asChild isActive={item.isActive} tooltip={item.title}>
            <Link to={item.href}>
              {item.icon && <item.icon className="size-4" />}
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        )}
      />
      <SidebarInset>
        <main className="flex-1">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
```

For **Next.js App Router**: same shape, but mark the layout
`"use client"`, use `usePathname()` from `next/navigation` instead of
`useLocation()`, render `{children}` instead of `<Outlet />`, and use
`next/link`'s `<Link href>` in `renderItem`.

### 4. Nav config shape

```ts
import type { LegacySidebarSection } from "@/components/vui/legacy-sidebar"
import {
  BarChart3Icon,
  LayersIcon,
  UsersIcon,
  ClipboardCheckIcon,
  SettingsIcon,
} from "lucide-react"

export const navItems: LegacySidebarSection[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Analytics", href: "/analytics", icon: BarChart3Icon },
      { title: "Funds", href: "/funds", icon: LayersIcon },
      { title: "Investors", href: "/investors", icon: UsersIcon },
      {
        title: "Subscription Tracker",
        href: "/subscriptions",
        icon: ClipboardCheckIcon,
      },
    ],
  },
  {
    items: [{ title: "Settings", href: "/settings", icon: SettingsIcon }],
  },
]
```

Sections without a `label` render as an unlabelled group — useful for
footer-style links (Settings, Help) that sit visually separate.

### 5. Optional: footer slot for a user menu

The footer defaults to a `SidebarTrigger` for collapse. Replace with a
user menu (avatar + dropdown) by passing the `footer` prop. See the
template scaffolds at `src/layouts/app-layout.tsx` (Vite) or
`app/(app)/layout.tsx` (Next) for the dropdown pattern.

### 6. Preserve org switchers and other accessories (LP-shape apps)

If the existing sidebar has an **organization switcher** (typical of LP
investor portals where one user can act on behalf of multiple orgs) or
any other accessory rendered above the nav — keyword search box, status
banner, env indicator — pass it through the `accessory` prop. It
renders inside `SidebarContent` above the nav sections, exactly where
the LP scaffold's switcher group sits today.

```tsx
import { useState } from "react"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/vui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/vui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/vui/avatar"
import { ChevronsUpDownIcon } from "lucide-react"

const organizations = [
  { id: "vega-pension-llc", name: "Vega Pension Fund LLC", initial: "V" },
  { id: "vega-pension-eur", name: "Vega Pension Fund Europe", initial: "V" },
] as const

function OrgSwitcher() {
  const [currentOrgId, setCurrentOrgId] = useState(organizations[0].id)
  const currentOrg =
    organizations.find((o) => o.id === currentOrgId) ?? organizations[0]
  return (
    <SidebarGroup className="pb-0">
      <SidebarGroupContent className="px-1.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="border bg-background shadow-xs cursor-pointer rounded">
                  <Avatar className="size-5">
                    <AvatarFallback className="text-[10px]! font-semibold">
                      {currentOrg.initial}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex-1 truncate text-left text-xs font-medium">
                    {currentOrg.name}
                  </span>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="rounded!">
                <DropdownMenuLabel>Switch organization</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={currentOrgId}
                  onValueChange={setCurrentOrgId}
                >
                  {organizations.map((org) => (
                    <DropdownMenuRadioItem key={org.id} value={org.id}>
                      {org.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

// In the layout:
<LegacySidebar
  logo={{ expanded: <Wordmark />, collapsed: <Mark /> }}
  accessory={<OrgSwitcher />}
  sections={sections}
  renderItem={...}
/>
```

**Rule of thumb during migration:** if the existing `<Sidebar>`
composition has any `<SidebarGroup>` rendered above the nav-item group,
that's an accessory — preserve it via `accessory` rather than dropping
it. Common cases: org switcher, fund/portfolio selector, search bar.

## Theming

`LegacySidebar` exposes its own CSS variable namespace so it can coexist with the new sidebar in the same app:

```css
:root {
  --legacy-sidebar: oklch(0.97 0 0);
  --legacy-sidebar-foreground: oklch(0.2 0 0);
  --legacy-sidebar-accent: oklch(0.94 0 0);   /* active item background */
  /* ... */
}
```

If unset, every `--legacy-sidebar-*` variable falls back to its `--sidebar-*` equivalent, then to the base theme — so unstyled installs match whatever the new sidebar uses.

## Quick checklist

- [ ] Asked the user about logos: real assets now, or defer with plain text?
- [ ] Checked the existing sidebar for an org switcher or other accessory above the nav — if present, plan to pass it through `accessory`
- [ ] `vui-run add legacy-sidebar --overwrite` succeeded
- [ ] Layout file imports `LegacySidebar` and wraps `<SidebarProvider>` / `<SidebarInset>`
- [ ] `Wordmark` / `Mark` helpers in place (plain text or real assets)
- [ ] Nav config typed as `LegacySidebarSection[]`
- [ ] `isActive` derived from router state (`usePathname` for Next, `useLocation` for RR)
- [ ] `renderItem` set so links use `next/link` or `react-router`'s `Link`, not raw `<a>`
- [ ] `accessory` populated for LP-shape apps with an org switcher
- [ ] Old `<Sidebar>` compound-component composition removed

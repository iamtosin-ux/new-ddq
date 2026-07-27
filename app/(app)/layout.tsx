"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import {
  BellIcon,
  ChevronsUpDownIcon,
  LogOutIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react"
import { Button } from "@/components/vui/button"
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
  SidebarRail,
} from "@/components/vui/sidebar"
import { Avatar, AvatarFallback } from "@/components/vui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/vui/dropdown-menu"
import { navItems } from "@/lib/nav-config"
import { GlobalSearchDialog } from "@/components/global-search-dialog"
import { PageHeaderProvider, usePageHeaderValue } from "@/components/page-header-context"
import { cn } from "@/lib/utils"

function GpAppSidebar({
  onSearchClick,
  ...props
}: React.ComponentProps<typeof Sidebar> & { onSearchClick: () => void }) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="h-16 justify-center px-2 border-b">
        <SidebarMenu className="flex flex-row items-center gap-2 group-data-[collapsible=icon]:flex-col">
          <SidebarMenuItem className="flex-1">
            <SidebarMenuButton
              className="px-2 hover:bg-transparent flex items-center"
              size="lg"
            >
              {/* Replace with your logo */}
              <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded text-sm shadow-sm shrink-0">
                C
              </div>
              <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:sr-only shrink-0">
                <span data-slot="sidebar-title" className="font-medium">
                  Celestial
                </span>
                <span className="text-muted-foreground text-xs">DDQ</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
            <SidebarMenuButton size={"sm"} className="border px-2" onClick={onSearchClick}>
              <SearchIcon className="size-3!" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="group-data-[collapsible=icon]:pt-0">
          <SidebarGroupContent>
            <SidebarMenu className="group-data-[collapsible=icon]:items-center">
              <SidebarMenuItem className="hidden group-data-[collapsible=icon]:block">
                <SidebarMenuButton className="justify-center" onClick={onSearchClick}>
                  <SearchIcon className="text-muted-foreground size-3.5!" />
                </SidebarMenuButton>
              </SidebarMenuItem>
              {navItems.map((item) => {
                const isActive =
                  pathname === item.url || pathname.startsWith(item.url + "/")
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      asChild
                      className="data-[active=true]:bg-foreground/5 data-[active=true]:[&_svg]:text-foreground rounded group-data-[collapsible=icon]:justify-center"
                    >
                      <Link href={item.url}>
                        <item.icon className="text-muted-foreground size-3.5!" />
                        <span className="text-[14px] group-data-[collapsible=icon]:hidden">
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:mb-2">
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="cursor-pointer group-data-[collapsible=icon]:justify-center"
                >
                  <Avatar className="size-6">
                    {/* TODO: Replace with user initials */}
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      S
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:sr-only">
                    {/* TODO: Replace with user name */}
                    <span className="font-medium text-sm">Samara Osei</span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="start"
                className="w-[--radix-dropdown-menu-trigger-width]"
              >
                <DropdownMenuItem onClick={() => router.push("/settings")}>
                  <UserIcon />
                  Account settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/login")}>
                  <LogOutIcon />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

const pagesWithSecondaryPanel = ["/libraries", "/workload"]

// Focused work surfaces where the sidebar collapses on entry.
function isFocusedRoute(pathname: string) {
  return (
    pagesWithSecondaryPanel.includes(pathname) ||
    /^\/cases\/[^/]+$/.test(pathname)
  )
}

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const hideHeader = pagesWithSecondaryPanel.includes(pathname)
  const focused = isFocusedRoute(pathname)
  const [searchOpen, setSearchOpen] = useState(false)
  const header = usePageHeaderValue()

  const [sidebarOpen, setSidebarOpen] = useState(() => !isFocusedRoute(pathname))
  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setSidebarOpen(!isFocusedRoute(pathname))
  }

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <GpAppSidebar onSearchClick={() => setSearchOpen(true)} />
      <SidebarInset className={cn(focused && "min-h-0")}>
        {!hideHeader && (
          <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background px-4 md:px-8">
            <SidebarTrigger className="lg:hidden" />
            <div className="min-w-0 flex-1">{header.title}</div>
            <Button variant="outline" size="icon-sm" aria-label="Notifications">
              <BellIcon />
            </Button>
            {header.actions}
          </header>
        )}
        <main className={cn("flex-1", focused && "min-h-0 overflow-hidden")}>{children}</main>
      </SidebarInset>
      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </SidebarProvider>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageHeaderProvider>
      <AppShell>{children}</AppShell>
    </PageHeaderProvider>
  )
}

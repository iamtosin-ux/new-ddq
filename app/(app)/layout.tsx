"use client"

import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ChevronsUpDownIcon,
  LogOutIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react"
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

function GpAppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="px-2 border-b">
        <SidebarMenu className="flex flex-row items-center gap-2 group-data-[collapsible=icon]:flex-col">
          <SidebarMenuItem className="flex-1 group-data-[collapsible=icon]:flex-none">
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
                  Celestial Global
                </span>
                <span
                  data-slot="sidebar-subtitle"
                  className="text-muted-foreground text-xs"
                >
                  Workbench
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton size={"sm"} className="border px-2">
              <SearchIcon className="size-3!" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="group-data-[collapsible=icon]:items-center">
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

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <GpAppSidebar />
      <SidebarInset>
        <header className="md:hidden sticky top-0 flex h-14 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger />
        </header>
        <main className="flex-1">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

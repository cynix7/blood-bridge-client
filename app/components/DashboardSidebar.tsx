"use client"

import Link from "next/link"
import {
  Bot,
  Droplets,
  Home,
  LayoutDashboard,
  PlusCircle,
  User,
  Users,
  type LucideIcon,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { authClient } from "@/lib/auth-client"

type Role = "admin" | "donor" | "volunteer"

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

interface MenuItem {
  id: string
  name: string
  url: string
  icon: LucideIcon
}

const menuItemsbyrole: Record<Role, MenuItem[]> = {
  donor: [
    {
      id: "donor-overview",
      name: "Overview",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "donor-create-request",
      name: "Create Donation Request",
      url: "/dashboard/create-donation-request",
      icon: PlusCircle,
    },
    {
      id: "donor-my-requests",
      name: "My Donation Requests",
      url: "/dashboard/my-donation-requests",
      icon: Droplets,
    },
    {
      id: "donor-ai-chat",
      name: "AI Assistant",
      url: "/dashboard/chat",
      icon: Bot,
    },
    {
      id: "donor-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
  volunteer: [
    {
      id: "volunteer-overview",
      name: "Overview",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "volunteer-all-requests",
      name: "All Blood Donation Request",
      url: "/dashboard/all-blood-donation-request",
      icon: Droplets,
    },
    {
      id: "volunteer-ai-chat",
      name: "AI Assistant",
      url: "/dashboard/chat",
      icon: Bot,
    },
    {
      id: "volunteer-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
  admin: [
    {
      id: "admin-overview",
      name: "Overview",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "admin-all-users",
      name: "All Users",
      url: "/dashboard/all-users",
      icon: Users,
    },
    {
      id: "admin-all-requests",
      name: "All Blood Donation Request",
      url: "/dashboard/all-blood-donation-request",
      icon: Droplets,
    },
    {
      id: "admin-ai-chat",
      name: "AI Assistant",
      url: "/dashboard/chat",
      icon: Bot,
    },
    {
      id: "admin-profile",
      name: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
  ],
}

export function DashboardSidebar() {
  const { data: session, isPending } = authClient.useSession()
  const role: Role = session?.user?.role ?? "donor"

  const user = session?.user
  const avatarSrc = user?.image || undefined
  const displayName = user?.name || (isPending ? "…" : "Guest")

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-1.5">
          <Avatar size="default" className="size-9">
            {avatarSrc && <AvatarImage src={avatarSrc} alt={displayName} />}
            <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
              {initials(displayName) || "?"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              {displayName}
            </p>
            <p className="truncate text-xs text-sidebar-foreground/70 capitalize">
              {user ? `${role} account` : "Not signed in"}
            </p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {menuItemsbyrole[role].map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton render={<Link href={item.url} />}>
                  <item.icon />
                  <span>{item.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/" />}>
              <Home />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
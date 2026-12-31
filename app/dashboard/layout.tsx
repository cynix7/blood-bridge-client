"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/DashboardSidebar"
import { authClient } from "@/lib/auth-client"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()

  // The whole dashboard is private: bounce signed-out visitors to /login
  // (which returns them to /dashboard after signing in).
  React.useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login")
    }
  }, [isPending, session, router])

  // Wait for the session check before rendering anything, so signed-out
  // visitors never see the dashboard chrome.
  if (isPending || !session) {
    return (
      <div className="flex min-h-svh items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">Checking your session…</p>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* App bar: only the sidebar toggle — the top navbar is hidden on
            dashboard routes (see components/navbar.tsx). */}
        <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-3">
          <SidebarTrigger />
        </header>
        {children}
      </div>
    </SidebarProvider>
  )
}

export default DashboardLayout

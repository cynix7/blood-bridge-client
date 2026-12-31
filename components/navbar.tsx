"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import {
  ChevronDownIcon,
  DropletIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
} from "lucide-react"

import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "cn"

import { authClient } from "@/lib/auth-client"

type NavLink = {
  href: string
  label: string
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2 font-heading font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="flex size-7 items-center justify-center rounded-md bg-destructive/15 text-destructive">
        <DropletIcon className="size-4" />
      </span>
      <span className="text-base tracking-tight">
        Blood<span className="text-muted-foreground">Bridge</span>
      </span>
    </Link>
  )
}

function NavItem({
  href,
  label,
  isActive,
  onClick,
  className,
}: NavLink & { isActive: boolean; onClick?: () => void; className?: string }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "rounded-md px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        isActive
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
        className
      )}
    >
      {label}
    </Link>
  )
}

function UserMenu({ onSignOut }: { onSignOut: () => void }) {
  const { data: session } = authClient.useSession()
  const router = useRouter()

  const user = session?.user
  if (!user) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted"
      >
        <Avatar size="sm">
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-24 truncate text-sm font-medium lg:inline">
          {user.name}
        </span>
        <ChevronDownIcon className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/dashboard")}>
          <LayoutDashboardIcon />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={onSignOut}
        >
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Navbar() {
  const { data: session } = authClient.useSession()
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)

  const user = session?.user ?? null

  async function handleSignOut() {
    const { error } = await authClient.signOut()

    if (error) {
      toast.error(error.message || "Could not log out. Please try again.")
      return
    }

    router.push("/")
    router.refresh()
  }

  // Logged out: logo + donation requests + login.
  // Logged in:  logo + donation requests + funding + account menu.
  const links: NavLink[] = [
    { href: "/donation-requests", label: "Donation Requests" },
    ...(user ? [{ href: "/funding", label: "Funding" }] : []),
  ]

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  const closeSheet = () => setOpen(false)

  // The dashboard is a private area with its own sidebar layout: the top
  // navbar must not appear on any /dashboard route.
  if (pathname.startsWith("/dashboard")) return null

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <NavItem
              key={link.href}
              href={link.href}
              label={link.label}
              isActive={isActive(link.href)}
            />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <UserMenu onSignOut={handleSignOut} />
          ) : (
            <Link href="/login" className={buttonVariants()}>
              Log in
            </Link>
          )}

          {/* Mobile navigation */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="flex size-8 items-center justify-center rounded-md text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden"
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 gap-0 sm:max-w-xs">
              <SheetHeader className="border-b border-border/60 pr-12">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav
                className="flex flex-col gap-1 px-4 py-2"
                aria-label="Mobile"
              >
                {links.map((link) => (
                  <NavItem
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    isActive={isActive(link.href)}
                    onClick={closeSheet}
                    className="px-3 py-2"
                  />
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2 border-t border-border/60 p-4">
                {user ? (
                  <>
                    <div className="mb-1 flex items-center gap-3">
                      <Avatar>
                        {user.image && (
                          <AvatarImage src={user.image} alt={user.name} />
                        )}
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        router.push("/dashboard")
                        closeSheet()
                      }}
                    >
                      <LayoutDashboardIcon />
                      Dashboard
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start text-destructive hover:text-destructive"
                      onClick={() => {
                        closeSheet()
                        void handleSignOut()
                      }}
                    >
                      <LogOutIcon />
                      Log out
                    </Button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={closeSheet}
                    className={buttonVariants({ className: "w-full" })}
                  >
                    Log in
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

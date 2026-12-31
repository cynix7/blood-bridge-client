"use client"

import Link from "next/link"
import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "cn"
import { MoreHorizontalIcon } from "lucide-react"
import { toast } from "sonner"

import { getAllUsers, updateAdminUser } from "@/lib/api/dashboard"
import { authClient } from "@/lib/auth-client"
import { Skeleton } from "@/components/ui/skeleton"
import {
  USER_STATUSES,
  USER_STATUS_LABEL,
  type AdminUser,
  type UserStatus,
} from "@/lib/admin-users"

const PAGE_SIZE = 10

type StatusFilter = UserStatus | "all"

// Static Tailwind classes per status (never build class names dynamically).
const STATUS_BADGE_CLASSES: Record<UserStatus, string> = {
  active:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  blocked:
    "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function StatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STATUS_BADGE_CLASSES[status]
      )}
    >
      {USER_STATUS_LABEL[status]}
    </span>
  )
}

export default function AllUsersPage() {
  const { data: session, isPending } = authClient.useSession()
  const sessionUser = session?.user

  // Every user of the site — starts empty, filled by your API.
  const [users, setUsers] = React.useState<AdminUser[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all")
  const [page, setPage] = React.useState(1)

  React.useEffect(() => {
    if (!sessionUser) return

    let cancelled = false
    setIsLoading(true)
    // ── Load ALL users from your backend ──
    getAllUsers()
      .then((rows) => {
        if (!cancelled) setUsers(rows)
      })
      .catch((err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not load users."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [sessionUser])

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p className="text-sm text-muted-foreground">Loading users…</p>
      </main>
    )
  }

  if (!sessionUser) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
        <Card className="mx-auto w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Sign in required
            </CardTitle>
            <CardDescription>
              You need to be signed in to view this page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login" className={buttonVariants()}>
              Go to sign in
            </Link>
          </CardContent>
        </Card>
      </main>
    )
  }

  // Filter by status.
  const filtered =
    statusFilter === "all"
      ? users
      : users.filter((user) => (user.status ?? "active") === statusFilter)

  // Paginate the filtered list.
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * PAGE_SIZE
  const pageRows = filtered.slice(startIdx, startIdx + PAGE_SIZE)

  async function handleStatusChange(id: string, status: UserStatus) {
    try {
      const updated = await updateAdminUser(id, { status })
      setUsers((prev) =>
        prev.map((user) => (user.id === id ? updated : user))
      )
      toast.success(
        status === "blocked" ? "User has been blocked." : "User has been unblocked."
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user status."
      )
    }
  }

  async function handleRoleChange(id: string, role: AdminUser["role"]) {
    try {
      const updated = await updateAdminUser(id, { role })
      setUsers((prev) =>
        prev.map((user) => (user.id === id ? updated : user))
      )
      toast.success(`User role updated to ${role}.`)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user role."
      )
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">All Users</h1>
        <p className="text-muted-foreground">
          Every registered user, with role and status management.
        </p>
      </div>

      {/* Status filter */}
      <div className="flex items-center gap-2">
        <label htmlFor="status-filter" className="text-sm font-medium">
          Filter by status
        </label>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as StatusFilter)
            setPage(1) // back to the first page when the filter changes
          }}
        >
          <SelectTrigger id="status-filter" className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {USER_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {USER_STATUS_LABEL[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3 rounded-xl border p-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No users found.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No {USER_STATUS_LABEL[statusFilter as UserStatus].toLowerCase()}{" "}
          users found.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th className="px-3 py-2.5">Avatar</th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="px-3 py-2.5">Email</th>
                  <th className="px-3 py-2.5">Role</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((user) => {
                  const status = user.status ?? "active"
                  return (
                    <tr
                      key={user.id}
                      className="border-t border-border/60 align-middle"
                    >
                      <td className="px-3 py-2.5">
                        <Avatar size="sm" className="size-8">
                          {user.image && (
                            <AvatarImage src={user.image} alt={user.name} />
                          )}
                          <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                            {initials(user.name) || "?"}
                          </AvatarFallback>
                        </Avatar>
                      </td>
                      <td className="px-3 py-2.5 font-medium">
                        {user.name}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {user.email}
                      </td>
                      <td className="px-3 py-2.5 capitalize">
                        {user.role}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end">
                          {/* Three-dot menu with all user management actions. */}
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  size="icon-sm"
                                  variant="ghost"
                                  aria-label={`Actions for ${user.name}`}
                                />
                              }
                            >
                              <MoreHorizontalIcon />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {status === "active" ? (
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() =>
                                    handleStatusChange(user.id, "blocked")
                                  }
                                >
                                  Block user
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleStatusChange(user.id, "active")
                                  }
                                >
                                  Unblock user
                                </DropdownMenuItem>
                              )}

                              {user.role === "donor" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleRoleChange(user.id, "volunteer")
                                  }
                                >
                                  Make volunteer
                                </DropdownMenuItem>
                              )}

                              {user.role !== "admin" && (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleRoleChange(user.id, "admin")
                                  }
                                >
                                  Make admin
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Showing {startIdx + 1}–
              {Math.min(startIdx + PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length} user{filtered.length === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </main>
  )
}

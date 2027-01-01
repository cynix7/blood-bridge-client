"use client"

import Link from "next/link"
import * as React from "react"
import {
  Droplets,
  HandCoins,
  MapPinIcon,
  UserCogIcon,
  Users,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { DonationRequestsTable } from "@/components/donation-requests-table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import DashboardLoading from "./loading"
import { authClient } from "@/lib/auth-client"
import { BLOOD_GROUPS } from "@/lib/constants"
import {
  deleteDonation,
  getDonations,
  updateDonationStatus,
} from "@/lib/api/donations"
import { getDonorCount } from "@/lib/api/donors"
import { getTotalFunding } from "@/lib/api/funding"
import {
  DONATION_STATUSES,
  STATUS_LABEL,
  type DonationRequest,
  type DonationStatus,
} from "@/lib/donation-requests"

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

const STATUS_BAR_COLORS: Record<DonationStatus, string> = {
  pending: "bg-amber-500",
  inprogress: "bg-sky-500",
  done: "bg-emerald-500",
  canceled: "bg-muted-foreground/60",
}

// Extra profile fields we store on the user at sign-up (see
// `additionalFields` in lib/auth.ts).
type RegistrationFields = {
  blood_group?: string
  district?: string
  upazila?: string
}

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user

  // The donor's own donation requests — starts empty, filled by your API.
  const [requests, setRequests] = React.useState<DonationRequest[]>([])

  // Statistics shown as featured cards below the welcome section
  // (admin & volunteer home).
  const [stats, setStats] = React.useState({
    totalDonors: 0,
    totalFunding: 0,
    totalRequests: 0,
  })
  const [allRequests, setAllRequests] = React.useState<DonationRequest[]>([])
  const [isDataLoading, setIsDataLoading] = React.useState(true)

  React.useEffect(() => {
    // Only the donor's own requests show here — admins and volunteers see
    // the statistics cards instead.
    if (user?.role !== "donor") return

    let cancelled = false
    // ── Load MY donation requests from your backend ──
    getDonations({ requester_email: user.email })
      .then((rows) => {
        if (!cancelled) setRequests(rows)
      })
      .catch((err) => {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not load your donation requests."
        )
      })
      .finally(() => {
        if (!cancelled) setIsDataLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user])

  React.useEffect(() => {
    // Only the pages that show the cards need the statistics.
    if (user?.role !== "admin" && user?.role !== "volunteer") return

    let cancelled = false

    Promise.allSettled([
      getDonorCount()
        .then((count) => {
          if (!cancelled) setStats((prev) => ({ ...prev, totalDonors: count }))
        })
        .catch((err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not load the donor count."
          )
        }),
      getTotalFunding()
        .then((amount) => {
          if (!cancelled) setStats((prev) => ({ ...prev, totalFunding: amount }))
        })
        .catch((err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not load total funding."
          )
        }),
      getDonations()
        .then((rows) => {
          if (!cancelled) {
            setAllRequests(rows)
            setStats((prev) => ({ ...prev, totalRequests: rows.length }))
          }
        })
        .catch((err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not load the donation requests count."
          )
        }),
    ]).finally(() => {
      if (!cancelled) setIsDataLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [user])

  if (isPending) {
    return <DashboardLoading />
  }

  if (!user) {
    return (
      <main className="flex w-full flex-col gap-4 px-4 py-10 sm:px-6 lg:px-8">
        <Card className="mx-auto w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Sign in required
            </CardTitle>
            <CardDescription>
              You need to be signed in to view your dashboard.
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

  const extra = user as typeof user & RegistrationFields

  // Featured statistics cards for the admin dashboard home — icon, count
  // and title, as specified.
  const statCards: {
    title: string
    value: string
    icon: LucideIcon
  }[] = [
    {
      title: "Total Donors",
      value: stats.totalDonors.toLocaleString(),
      icon: Users,
    },
    {
      title: "Total Funding",
      value: `৳${stats.totalFunding.toLocaleString()}`,
      icon: HandCoins,
    },
    {
      title: "Total Blood Donation Requests",
      value: stats.totalRequests.toLocaleString(),
      icon: Droplets,
    },
  ]

  // The 3 most recent requests, newest first. (If your API returns them
  // already sorted you can drop the sort and just take the first 3.)
  const recentRequests = [...requests]
    .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))
    .slice(0, 3)

  async function handleStatusChange(id: string, status: DonationStatus) {
    try {
      const updated = await updateDonationStatus(id, status)
      setRequests((prev) =>
        prev.map((request) => (request.id === id ? updated : request))
      )
      toast.success(`Donation status updated to ${status}.`)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update donation status."
      )
    }
  }

  async function handleDeleteRequest(id: string) {
    try {
      await deleteDonation(id)
      setRequests((prev) => prev.filter((request) => request.id !== id))
      toast.success("Donation request deleted.")
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not delete donation request."
      )
    }
  }

  const chartSource =
    user.role === "admin" || user.role === "volunteer" ? allRequests : requests

  const statusCounts = DONATION_STATUSES.map((status) => ({
    status,
    label: STATUS_LABEL[status],
    count: chartSource.filter((r) => r.status === status).length,
  }))
  const maxStatusCount = Math.max(1, ...statusCounts.map((s) => s.count))

  const bloodGroupCounts = BLOOD_GROUPS.map((group) => ({
    group,
    count: chartSource.filter((r) => r.blood_group === group).length,
  }))
  const maxBloodGroupCount = Math.max(
    1,
    ...bloodGroupCounts.map((b) => b.count)
  )

  return (
    <main className="flex w-full flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Welcome & User Profile Section */}
      <Card className="border-primary/15 bg-gradient-to-r from-primary/[0.04] via-card to-card">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="size-14 border border-border">
              {user.image && <AvatarImage src={user.image} alt={user.name} />}
              <AvatarFallback className="bg-primary/10 text-base font-bold text-primary">
                {getInitials(user.name) || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-2xl font-semibold tracking-tight">
                  Hello, {user.name.split(" ")[0]}
                </h1>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary capitalize">
                  {user.role ?? "donor"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                {extra.blood_group && (
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Droplets className="size-3.5 text-primary" />
                    Blood Group: {extra.blood_group}
                  </span>
                )}
                {extra.district && (
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon className="size-3.5 text-primary" />
                    {extra.upazila ? `${extra.upazila}, ` : ""}
                    {extra.district}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link
            href="/dashboard/profile"
            className={buttonVariants({
              variant: "outline",
              className: "w-fit shrink-0",
            })}
          >
            <UserCogIcon className="mr-2 size-4" />
            Manage Profile
          </Link>
        </CardContent>
      </Card>

      {/* Admin & volunteer see the 3 featured statistics cards + charts; donors
          see their own recent donation requests (hidden while empty). */}
      {isDataLoading ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />
                  <Skeleton className="h-4 w-36" />
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-9 w-24" />
              </CardContent>
            </Card>
          ))}
        </section>
      ) : user.role === "admin" || user.role === "volunteer" ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statCards.map((card) => (
              <Card
                key={card.title}
                className="transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <card.icon className="size-5" />
                    </span>
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {card.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-heading text-3xl font-semibold">
                    {card.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Donation Requests by Status
                </CardTitle>
                <CardDescription>
                  Live breakdown across all {allRequests.length} requests.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3.5">
                {statusCounts.map((item) => {
                  const pct = Math.round((item.count / maxStatusCount) * 100)
                  return (
                    <div key={item.status} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-muted-foreground">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${STATUS_BAR_COLORS[item.status]}`}
                          style={{ width: `${item.count > 0 ? Math.max(pct, 6) : 0}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Requests by Blood Group
                </CardTitle>
                <CardDescription>
                  Demand distribution across all 8 blood groups.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid h-44 grid-cols-8 items-end gap-2 pt-4">
                  {bloodGroupCounts.map((item) => {
                    const pct = Math.round(
                      (item.count / maxBloodGroupCount) * 100
                    )
                    return (
                      <div
                        key={item.group}
                        className="flex h-full flex-col items-center justify-end gap-1.5"
                      >
                        <span className="text-xs font-medium text-muted-foreground">
                          {item.count}
                        </span>
                        <div className="flex h-28 w-full items-end rounded-md bg-muted/60 p-0.5">
                          <div
                            className="w-full rounded-sm bg-primary transition-all duration-500"
                            style={{
                              height: `${item.count > 0 ? Math.max(pct, 10) : 0}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold">
                          {item.group}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </section>
        </>
      ) : (
        recentRequests.length > 0 && (
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  My Requests Overview
                </CardTitle>
                <CardDescription>
                  Status breakdown of your {requests.length} donation request
                  {requests.length === 1 ? "" : "s"}.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statusCounts.map((item) => {
                  const pct = Math.round((item.count / maxStatusCount) * 100)
                  return (
                    <div key={item.status} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-muted-foreground">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${STATUS_BAR_COLORS[item.status]}`}
                          style={{ width: `${item.count > 0 ? Math.max(pct, 8) : 0}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <section className="flex flex-col gap-3">
              <h2 className="font-heading text-lg font-semibold">
                Recent donation requests
              </h2>
              <DonationRequestsTable
                requests={recentRequests}
                onStatusChange={handleStatusChange}
                onDeleteRequest={handleDeleteRequest}
              />
              <div>
                <Link
                  href="/dashboard/my-donation-requests"
                  className={buttonVariants({ variant: "outline" })}
                >
                  View my all request
                </Link>
              </div>
            </section>
          </div>
        )
      )}
    </main>
  )
}

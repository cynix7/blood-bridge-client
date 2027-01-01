"use client"

import Link from "next/link"
import * as React from "react"
import { Droplets, HandCoins, Users, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { DonationRequestsTable } from "@/components/donation-requests-table"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { authClient } from "@/lib/auth-client"
import {
  deleteDonation,
  getDonations,
  updateDonationStatus,
} from "@/lib/api/donations"
import { getDonorCount } from "@/lib/api/donors"
import { getTotalFunding } from "@/lib/api/funding"
import type { DonationRequest, DonationStatus } from "@/lib/donation-requests"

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

    return () => {
      cancelled = true
    }
  }, [user])

  React.useEffect(() => {
    // Only the pages that show the cards need the statistics.
    if (user?.role !== "admin" && user?.role !== "volunteer") return

    let cancelled = false

    // ── Total Donors ──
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
      })

    // ── Total Funding ──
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
      })

    // ── Total Blood Donation Requests ──
    getDonations()
      .then((rows) => {
        if (!cancelled)
          setStats((prev) => ({ ...prev, totalRequests: rows.length }))
      })
      .catch((err) => {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not load the donation requests count."
        )
      })

    return () => {
      cancelled = true
    }
  }, [user])

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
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

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Signed in as {user.email}
          {extra.blood_group ? ` · Blood group ${extra.blood_group}` : ""}
          {extra.district
            ? ` · ${extra.upazila ? `${extra.upazila}, ` : ""}${extra.district}`
            : ""}
        </p>
      </div>

      {/* Admin & volunteer see the 3 featured statistics cards; donors see
          their own recent donation requests (hidden while empty). */}
      {user.role === "admin" || user.role === "volunteer" ? (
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
      ) : (
        recentRequests.length > 0 && (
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
        )
      )}
    </main>
  )
}

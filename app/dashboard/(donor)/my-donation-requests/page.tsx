"use client"

import Link from "next/link"
import * as React from "react"
import { toast } from "sonner"

import { DonationRequestsTable } from "@/components/donation-requests-table"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { authClient } from "@/lib/auth-client"
import {
  deleteDonation,
  getDonations,
  updateDonationStatus,
} from "@/lib/api/donations"
import {
  DONATION_STATUSES,
  STATUS_LABEL,
  type DonationRequest,
  type DonationStatus,
} from "@/lib/donation-requests"

const PAGE_SIZE = 10

type StatusFilter = DonationStatus | "all"

export default function MyDonationRequestsPage() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  // Every request the logged-in donor created — starts empty, filled by
  // your API.
  const [requests, setRequests] = React.useState<DonationRequest[]>([])
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all")
  const [page, setPage] = React.useState(1)

  React.useEffect(() => {
    if (!user?.email) return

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
    // (filtering + pagination happen client-side below)
  }, [user])

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p className="text-sm text-muted-foreground">Loading your requests…</p>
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
              You need to be signed in to view your donation requests.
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
      ? requests
      : requests.filter((request) => request.status === statusFilter)

  // Paginate the filtered list.
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * PAGE_SIZE
  const pageRows = filtered.slice(startIdx, startIdx + PAGE_SIZE)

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
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">
          My Donation Requests
        </h1>
        <p className="text-muted-foreground">
          Every blood donation request you have created.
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
            {DONATION_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_LABEL[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          You haven&apos;t created any donation request yet.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No {STATUS_LABEL[statusFilter as DonationStatus].toLowerCase()}{" "}
          donation requests found.
        </div>
      ) : (
        <>
          <DonationRequestsTable
            requests={pageRows}
            onStatusChange={handleStatusChange}
            onDeleteRequest={handleDeleteRequest}
          />

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Showing {startIdx + 1}–
              {Math.min(startIdx + PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length} request{filtered.length === 1 ? "" : "s"}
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

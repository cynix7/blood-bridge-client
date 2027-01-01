"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { HandCoinsIcon } from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import {
  getFundings,
  initiateFunding,
  type FundingRecord,
} from "@/lib/api/funding"

function formatFundingDate(value?: string): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function FundingClient({
  paymentStatus,
}: {
  paymentStatus?: string
}) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  const [fundings, setFundings] = React.useState<FundingRecord[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [amount, setAmount] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login")
    }
  }, [isPending, user, router])

  React.useEffect(() => {
    if (!user) return

    let cancelled = false
    setIsLoading(true)

    getFundings()
      .then((rows) => {
        if (!cancelled) setFundings(rows)
      })
      .catch((err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not load funding records."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user])

  React.useEffect(() => {
    if (!paymentStatus) return

    if (paymentStatus === "success") {
      toast.success("Thank you! Your fund payment was completed.")
    } else if (paymentStatus === "failed") {
      toast.error("Payment failed. Please try again.")
    } else if (paymentStatus === "canceled") {
      toast.info("Payment was canceled.")
    }

    router.replace("/funding")
  }, [paymentStatus, router])

  async function handleGiveFund(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || !user) return

    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      toast.error("Please enter an amount of at least 10 BDT.")
      return
    }

    setIsSubmitting(true)
    try {
      const gatewayUrl = await initiateFunding({
        amount: numericAmount,
        donor_name: user.name,
        donor_email: user.email,
      })
      window.location.assign(gatewayUrl)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start SSLCommerz checkout."
      )
      setIsSubmitting(false)
    }
  }

  if (isPending || !user) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold">Funding</h1>
          <p className="text-muted-foreground">
            Support BloodBridge operations and patient care through secure
            SSLCommerz contributions.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} className="shrink-0">
          <HandCoinsIcon className="mr-2 size-4" />
          Give Fund
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3 rounded-xl border p-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : fundings.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No funding contributions yet. Be the first to give a fund!
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-3">User Name</th>
                <th className="px-4 py-3">Fund Amount</th>
                <th className="px-4 py-3">Funding Date</th>
              </tr>
            </thead>
            <tbody>
              {fundings.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-border/60 align-middle"
                >
                  <td className="px-4 py-3 font-medium">{item.donor_name}</td>
                  <td className="px-4 py-3 font-semibold text-primary">
                    ৳{Number(item.amount ?? 0).toLocaleString()} BDT
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatFundingDate(item.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <AlertDialogContent className="p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>Give Fund via SSLCommerz</AlertDialogTitle>
            <AlertDialogDescription>
              Enter the amount you would like to contribute to BloodBridge. You
              will be redirected to SSLCommerz to complete payment.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form onSubmit={handleGiveFund} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fund-donor-name">Name</Label>
              <Input
                id="fund-donor-name"
                value={user.name}
                readOnly
                className="bg-muted/50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="fund-donor-email">Email</Label>
              <Input
                id="fund-donor-email"
                type="email"
                value={user.email}
                readOnly
                className="bg-muted/50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="fund-amount">Amount (BDT)</Label>
              <Input
                id="fund-amount"
                type="number"
                min={10}
                step="1"
                placeholder="e.g. 500"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>
                Cancel
              </AlertDialogCancel>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Redirecting…" : "Proceed to Payment"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

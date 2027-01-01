"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { CalendarIcon, ClockIcon, DropletIcon, EyeIcon, MapPinIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getPendingDonations } from "@/lib/api/donations"
import { authClient } from "@/lib/auth-client"
import type { DonationRequest } from "@/lib/donation-requests"

export function PendingDonationRequests() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const [requests, setRequests] = React.useState<DonationRequest[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    setIsLoading(true)

    getPendingDonations()
      .then((rows) => {
        if (!cancelled) setRequests(rows)
      })
      .catch((err) => {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not load pending donation requests."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  function handleViewDetails(id: string) {
    if (!isPending && !session?.user) {
      router.push("/login")
      return
    }
    router.push(`/donations/${id}`)
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
        <Skeleton className="h-52 rounded-xl" />
      </div>
    )
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No pending blood donation requests right now.
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {requests.map((request, index) => (
        <motion.div
          key={request.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
          className="h-full"
        >
          <Card className="flex h-full flex-col justify-between transition-shadow duration-200 hover:shadow-md">
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Recipient
              </span>
              <CardTitle className="font-heading text-lg">
                {request.recipient_name}
              </CardTitle>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              <DropletIcon className="size-3.5" />
              {request.blood_group}
            </span>
          </CardHeader>

          <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0 text-primary/80" />
              <span>
                {request.recipient_upazila}, {request.recipient_district}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="size-4 shrink-0 text-primary/80" />
              <span>{request.donation_date}</span>
            </div>
            <div className="flex items-center gap-2">
              <ClockIcon className="size-4 shrink-0 text-primary/80" />
              <span>{request.donation_time}</span>
            </div>
          </CardContent>

          <CardFooter>
            <Button
              className="w-full"
              variant="outline"
              onClick={() => handleViewDetails(request.id)}
            >
              <EyeIcon className="mr-2 size-4" />
              View
            </Button>
          </CardFooter>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}

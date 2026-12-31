"use client"

import Link from "next/link"
import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  DropletIcon,
  HospitalIcon,
  MailIcon,
  MapPinIcon,
  MessageSquareTextIcon,
  UserIcon,
} from "lucide-react"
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
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { confirmDonation } from "@/lib/api/donations"
import {
  STATUS_LABEL,
  type DonationRequest,
  type DonationStatus,
} from "@/lib/donation-requests"
import { cn } from "cn"

const STATUS_BADGE_CLASSES: Record<DonationStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  inprogress:
    "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  done: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  canceled: "border-border bg-muted text-muted-foreground",
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/20 p-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <span className="text-sm font-medium text-foreground">{value}</span>
      </div>
    </div>
  )
}

export function DonationDetailsClient({
  initialDonation,
  user,
}: {
  initialDonation: DonationRequest
  user: { name: string; email: string }
}) {
  const router = useRouter()
  const [donation, setDonation] =
    React.useState<DonationRequest>(initialDonation)
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  async function handleConfirmDonation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    try {
      const updated = await confirmDonation(donation.id, {
        donor_name: user.name,
        donor_email: user.email,
      })
      setDonation(updated)
      setIsModalOpen(false)
      toast.success("Thank you! Donation confirmed and status is now In Progress.")
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not confirm donation."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div>
        <Link
          href="/donation-requests"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeftIcon className="mr-1.5 size-4" />
          Back to donation requests
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle className="font-heading text-2xl">
              Donation Request for {donation.recipient_name}
            </CardTitle>
            <CardDescription>
              Review all details below before confirming your blood donation.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <DropletIcon className="size-3.5" />
              {donation.blood_group}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
                STATUS_BADGE_CLASSES[donation.status]
              )}
            >
              {STATUS_LABEL[donation.status]}
            </span>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailRow
              icon={UserIcon}
              label="Requester Name"
              value={donation.requester_name}
            />
            <DetailRow
              icon={MailIcon}
              label="Requester Email"
              value={donation.requester_email}
            />
            <DetailRow
              icon={UserIcon}
              label="Recipient Name"
              value={donation.recipient_name}
            />
            <DetailRow
              icon={DropletIcon}
              label="Blood Group"
              value={donation.blood_group}
            />
            <DetailRow
              icon={MapPinIcon}
              label="Recipient District & Upazila"
              value={`${donation.recipient_upazila}, ${donation.recipient_district}`}
            />
            <DetailRow
              icon={HospitalIcon}
              label="Hospital Name"
              value={donation.hospital_name}
            />
            <DetailRow
              icon={MapPinIcon}
              label="Full Address"
              value={donation.address}
            />
            <DetailRow
              icon={CalendarIcon}
              label="Donation Date"
              value={donation.donation_date}
            />
            <DetailRow
              icon={ClockIcon}
              label="Donation Time"
              value={donation.donation_time}
            />
          </div>

          <DetailRow
            icon={MessageSquareTextIcon}
            label="Request Message"
            value={donation.request_message}
          />

          {donation.status !== "pending" && donation.donor_name && (
            <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-3 text-sm">
              <p className="font-medium text-foreground">
                Assigned Donor: {donation.donor_name}
              </p>
              {donation.donor_email && (
                <p className="text-muted-foreground">{donation.donor_email}</p>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-border/60 pt-4">
          <p className="text-xs text-muted-foreground">
            {donation.status === "pending"
              ? "This request is currently pending a donor."
              : `This request is currently ${STATUS_LABEL[donation.status].toLowerCase()}.`}
          </p>
          <Button
            disabled={donation.status !== "pending"}
            onClick={() => setIsModalOpen(true)}
          >
            Donate
          </Button>
        </CardFooter>
      </Card>

      <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <AlertDialogContent className="p-6">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Blood Donation</AlertDialogTitle>
            <AlertDialogDescription>
              Confirm your details below to accept this donation request for{" "}
              {donation.recipient_name}.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form onSubmit={handleConfirmDonation} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="donor-name">Donor Name</Label>
              <Input
                id="donor-name"
                value={user.name}
                readOnly
                className="bg-muted/50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="donor-email">Donor Email</Label>
              <Input
                id="donor-email"
                type="email"
                value={user.email}
                readOnly
                className="bg-muted/50"
              />
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSubmitting}>
                Cancel
              </AlertDialogCancel>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Confirming…" : "Confirm"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}

"use client"

import Link from "next/link"
import * as React from "react"
import { toast } from "sonner"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

import { authClient } from "@/lib/auth-client"
import { BLOOD_GROUPS } from "@/lib/constants"
import { DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/lib/bd-locations"
import { createDonation } from "@/lib/api/donations"

function Field({
  htmlFor,
  label,
  className,
  children,
}: {
  htmlFor: string
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

export default function CreateDonationRequestPage() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  const [district, setDistrict] = React.useState<string | null>(null)
  const [upazila, setUpazila] = React.useState<string | null>(null)
  const [bloodGroup, setBloodGroup] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const upazilas = district ? (UPAZILAS_BY_DISTRICT[district] ?? []) : []

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget

    if (!user) return

    // ── Blocked users cannot create donation requests ──
    // TODO: once the blocked/status field exists on the user, bail out
    // here, for example:
    // if (user.status !== "active") {
    //   toast.error("Your account is blocked and cannot create requests.")
    //   return
    // }

    if (!bloodGroup || !district || !upazila) {
      setError("Please select a blood group, recipient district and upazila.")
      return
    }
    setError(null)

    // Collect every field — including the hidden inputs rendered by the
    // Select components — as a plain object. (This form has no file
    // inputs, so every value is a string.)
    const data = Object.fromEntries(
      new FormData(form).entries()
    ) as Record<string, string>

    // The status is never an input in the form — every new request starts
    // as "pending".
    data.status = "pending"

    // ── Create the donation request through your API ──
    try {
      await createDonation(data)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not create the request."
      )
      return
    }

    toast.success("Donation request submitted!")
    form.reset()
    setDistrict(null)
    setUpazila(null)
    setBloodGroup(null)
  }

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
        <Card className="mx-auto w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Sign in required
            </CardTitle>
            <CardDescription>
              You need to be signed in to create a donation request.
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

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Donation Request</CardTitle>
          <CardDescription>
            Tell us who needs blood and where the donor should go.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <Field htmlFor="requester-name" label="Requester name">
              <Input
                id="requester-name"
                name="requester_name"
                type="text"
                value={user.name}
                readOnly
              />
            </Field>

            <Field htmlFor="requester-email" label="Requester email">
              <Input
                id="requester-email"
                name="requester_email"
                type="email"
                value={user.email}
                readOnly
              />
            </Field>

            <Field htmlFor="recipient-name" label="Recipient name">
              <Input
                id="recipient-name"
                name="recipient_name"
                type="text"
                placeholder="Who needs the blood"
                required
              />
            </Field>

            <Field htmlFor="hospital-name" label="Hospital name">
              <Input
                id="hospital-name"
                name="hospital_name"
                type="text"
                placeholder="e.g. Dhaka Medical College Hospital"
                required
              />
            </Field>

            <Field htmlFor="recipient-district" label="Recipient district">
              <Select
                name="recipient_district"
                value={district}
                onValueChange={(value) => {
                  setDistrict(value)
                  // The upazila list depends on the district, so drop any
                  // previously picked upazila.
                  setUpazila(null)
                }}
              >
                <SelectTrigger id="recipient-district" className="w-full">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="recipient-upazila" label="Recipient upazila">
              <Select
                name="recipient_upazila"
                value={upazila}
                onValueChange={setUpazila}
                disabled={!district}
              >
                <SelectTrigger id="recipient-upazila" className="w-full">
                  <SelectValue
                    placeholder={
                      district ? "Select upazila" : "Select a district first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {upazilas.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="address" label="Full address line" className="sm:col-span-2">
              <Input
                id="address"
                name="address"
                type="text"
                placeholder="e.g. Zahir Raihan Rd, Dhaka"
                required
              />
            </Field>

            <Field
              htmlFor="blood-group"
              label="Blood group"
              className="sm:col-span-2"
            >
              <Select name="blood_group" value={bloodGroup} onValueChange={setBloodGroup}>
                <SelectTrigger id="blood-group" className="w-full">
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="donation-date" label="Donation date">
              <Input
                id="donation-date"
                name="donation_date"
                type="date"
                required
              />
            </Field>

            <Field htmlFor="donation-time" label="Donation time">
              <Input
                id="donation-time"
                name="donation_time"
                type="time"
                required
              />
            </Field>

            <Field
              htmlFor="request-message"
              label="Request message"
              className="sm:col-span-2"
            >
              <Textarea
                id="request-message"
                name="request_message"
                rows={4}
                placeholder="Why do you need blood? Describe the situation in detail."
                required
              />
            </Field>

            {/* No status input on purpose — status is set to "pending"
                when the payload is built above. */}

            {error && (
              <p
                role="alert"
                className="text-sm text-destructive sm:col-span-2"
              >
                {error}
              </p>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                className={buttonVariants({ className: "w-full sm:w-auto" })}
              >
                Request
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="text-center">
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "ghost" })}
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  )
}

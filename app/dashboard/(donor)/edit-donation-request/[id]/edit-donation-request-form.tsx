"use client"

import Link from "next/link"
import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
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

import { updateDonation } from "@/lib/api/donations"
import { DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/lib/bd-locations"
import { BLOOD_GROUPS } from "@/lib/constants"
import type { DonationRequest } from "@/lib/donation-requests"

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

export function EditDonationRequestForm({
  donation,
}: {
  donation: DonationRequest
}) {
  const router = useRouter()

  const [district, setDistrict] = React.useState<string | null>(
    donation.recipient_district || null
  )
  const [upazila, setUpazila] = React.useState<string | null>(
    donation.recipient_upazila || null
  )
  const [bloodGroup, setBloodGroup] = React.useState<string | null>(
    donation.blood_group || null
  )
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const upazilas = district ? (UPAZILAS_BY_DISTRICT[district] ?? []) : []

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    if (!bloodGroup || !district || !upazila) {
      setError("Please select a blood group, recipient district and upazila.")
      return
    }
    setError(null)

    const formData = new FormData(event.currentTarget)
    const payload: Record<string, string> = {
      recipient_name: String(formData.get("recipient_name") ?? ""),
      recipient_district: district,
      recipient_upazila: upazila,
      hospital_name: String(formData.get("hospital_name") ?? ""),
      address: String(formData.get("address") ?? ""),
      blood_group: bloodGroup,
      donation_date: String(formData.get("donation_date") ?? ""),
      donation_time: String(formData.get("donation_time") ?? ""),
      request_message: String(formData.get("request_message") ?? ""),
    }

    setSaving(true)
    try {
      await updateDonation(donation.id, payload)
      toast.success("Donation request updated!")
      router.push("/dashboard/my-donation-requests")
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update the donation request."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">
          Edit Donation Request
        </h1>
        <p className="text-muted-foreground">
          Update the recipient, hospital, or schedule details below.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <CardDescription>
            Requester information cannot be changed.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <Field htmlFor="requester-name" label="Requester name">
              <Input
                id="requester-name"
                value={donation.requester_name}
                readOnly
                className="bg-muted/50"
              />
            </Field>

            <Field htmlFor="requester-email" label="Requester email">
              <Input
                id="requester-email"
                type="email"
                value={donation.requester_email}
                readOnly
                className="bg-muted/50"
              />
            </Field>

            <Field
              htmlFor="recipient-name"
              label="Recipient name"
              className="sm:col-span-2"
            >
              <Input
                id="recipient-name"
                name="recipient_name"
                defaultValue={donation.recipient_name}
                required
              />
            </Field>

            <Field htmlFor="recipient-district" label="Recipient district">
              <Select
                name="recipient_district"
                value={district}
                onValueChange={(value) => {
                  setDistrict(value as string)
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
                onValueChange={(value) => setUpazila(value as string)}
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

            <Field
              htmlFor="hospital-name"
              label="Hospital name"
              className="sm:col-span-2"
            >
              <Input
                id="hospital-name"
                name="hospital_name"
                defaultValue={donation.hospital_name}
                required
              />
            </Field>

            <Field
              htmlFor="address"
              label="Full address line"
              className="sm:col-span-2"
            >
              <Input
                id="address"
                name="address"
                defaultValue={donation.address}
                required
              />
            </Field>

            <Field
              htmlFor="blood-group"
              label="Blood group"
              className="sm:col-span-2"
            >
              <Select
                name="blood_group"
                value={bloodGroup}
                onValueChange={(value) => setBloodGroup(value as string)}
              >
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
                defaultValue={donation.donation_date}
                required
              />
            </Field>

            <Field htmlFor="donation-time" label="Donation time">
              <Input
                id="donation-time"
                name="donation_time"
                type="time"
                defaultValue={donation.donation_time}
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
                defaultValue={donation.request_message}
                required
              />
            </Field>

            {error && (
              <p
                role="alert"
                className="text-sm text-destructive sm:col-span-2"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Updating…" : "Update donation request"}
              </Button>
              <Link
                href="/dashboard/my-donation-requests"
                className={buttonVariants({ variant: "outline" })}
              >
                Cancel
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}

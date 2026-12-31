import { notFound, redirect } from "next/navigation"

import { getSession } from "@/core/server"
import { getDonationById } from "@/lib/api/donations"
import type { DonationRequest } from "@/lib/donation-requests"
import { DonationDetailsClient } from "./donation-details-client"

export const metadata = {
  title: "Donation Request Details | BloodBridge",
}

export default async function DonationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session?.user) {
    redirect("/login")
  }

  const { id } = await params
  const donation = (await getDonationById(id)) as DonationRequest | null

  if (!donation) {
    notFound()
  }

  return (
    <DonationDetailsClient
      initialDonation={donation}
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
    />
  )
}

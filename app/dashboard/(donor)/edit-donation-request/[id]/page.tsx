import { notFound, redirect } from "next/navigation"

import { getSession } from "@/core/server"
import { getDonationById } from "@/lib/api/donations"
import type { DonationRequest } from "@/lib/donation-requests"
import { EditDonationRequestForm } from "./edit-donation-request-form"

export const metadata = {
  title: "Edit Donation Request | BloodBridge",
}

export default async function EditDonationRequestPage({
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

  return <EditDonationRequestForm donation={donation} />
}

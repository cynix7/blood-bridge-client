import { redirect } from "next/navigation"

import { getSession } from "@/core/server"
import { getFundings } from "@/lib/api/funding"
import { FundingClient } from "./funding-client"

export const metadata = {
  title: "Funding | BloodBridge",
}

export default async function FundingPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const session = await getSession()
  if (!session?.user) {
    redirect("/login")
  }

  const [{ status }, fundings] = await Promise.all([
    searchParams,
    getFundings(),
  ])

  return (
    <FundingClient
      initialFundings={fundings}
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
      paymentStatus={status}
    />
  )
}

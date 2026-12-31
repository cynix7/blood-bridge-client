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

  const { status } = await searchParams
  let fundings: Awaited<ReturnType<typeof getFundings>> = []
  let loadError: string | undefined

  try {
    fundings = await getFundings()
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof err.digest === "string" &&
      err.digest.startsWith("NEXT_")
    ) {
      throw err
    }
    loadError =
      err instanceof Error ? err.message : "Could not load funding records."
  }

  return (
    <FundingClient
      initialFundings={fundings}
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
      paymentStatus={status}
      loadError={loadError}
    />
  )
}

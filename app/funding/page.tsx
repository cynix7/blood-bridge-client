import { FundingClient } from "./funding-client"

export const metadata = {
  title: "Funding | BloodBridge",
}

export default async function FundingPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  return <FundingClient paymentStatus={status} />
}

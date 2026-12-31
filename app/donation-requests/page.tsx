import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"
import { PendingDonationRequests } from "./pending-donation-requests"

export const metadata = {
  title: "Donation Requests | BloodBridge",
}

export default function DonationRequestsPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">
          Blood Donation Requests
        </h1>
        <p className="text-muted-foreground">
          Browse all pending blood donation requests and view details for the
          ones you can help with.
        </p>
      </div>

      <PendingDonationRequests />

      <div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to home
        </Link>
      </div>
    </main>
  )
}

import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"

export const metadata = {
  title: "Donation Requests | BloodBridge",
}

export default function DonationRequestsPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">
          Donation Requests
        </h1>
        <p className="text-muted-foreground">
          Browse open blood donation requests and respond to the ones you can
          help with.
        </p>
      </div>
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        Request listings will appear here.
      </div>
      <div>
        <Link href="/" className={buttonVariants()}>
          Back to home
        </Link>
      </div>
    </main>
  )
}

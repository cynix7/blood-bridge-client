import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { SearchDonorsClient } from "./search-donors-client"

export const metadata = {
  title: "Search Donors | BloodBridge",
}

export default function SearchPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">Search Donors</h1>
        <p className="text-muted-foreground">
          Find voluntary blood donors near you by blood group, district, and
          upazila.
        </p>
      </div>

      <SearchDonorsClient />

      <div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to home
        </Link>
      </div>
    </main>
  )
}

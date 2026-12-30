import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"

export const metadata = {
  title: "Funding | BloodBridge",
}

export default function FundingPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">Funding</h1>
        <p className="text-muted-foreground">
          Support ongoing campaigns and help cover treatment costs for donors
          and patients.
        </p>
      </div>
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        Funding campaigns will appear here.
      </div>
      <div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to home
        </Link>
      </div>
    </main>
  )
}

import Link from "next/link"
import { DropletIcon, HomeIcon, SearchIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100svh-8rem)] w-full max-w-6xl items-center justify-center px-4 py-16 sm:px-6">
      <Card className="w-full max-w-md border-primary/15 text-center shadow-sm">
        <CardHeader className="items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <DropletIcon className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold tracking-widest text-primary uppercase">
              Error 404
            </span>
            <CardTitle className="font-heading text-2xl">
              Page not found
            </CardTitle>
          </div>
          <CardDescription className="leading-relaxed">
            The page or donation request you are looking for doesn’t exist or
            may have been removed.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link href="/" className={buttonVariants()}>
            <HomeIcon className="mr-2 size-4" />
            Back to home
          </Link>
          <Link
            href="/donation-requests"
            className={buttonVariants({ variant: "outline" })}
          >
            <SearchIcon className="mr-2 size-4" />
            Donation requests
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}

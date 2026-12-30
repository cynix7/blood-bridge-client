"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { authClient } from "@/lib/auth-client"

// Extra profile fields we store on the user at sign-up (see
// `additionalFields` in lib/auth.ts).
type RegistrationFields = {
  blood_group?: string
  district?: string
  upazila?: string
}

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()

  const user = session?.user

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
        <Card className="mx-auto w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Sign in required
            </CardTitle>
            <CardDescription>
              You need to be signed in to view your dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login" className={buttonVariants()}>
              Go to sign in
            </Link>
          </CardContent>
        </Card>
      </main>
    )
  }

  const extra = user as typeof user & RegistrationFields

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Signed in as {user.email}
          {extra.blood_group ? ` · Blood group ${extra.blood_group}` : ""}
          {extra.district
            ? ` · ${extra.upazila ? `${extra.upazila}, ` : ""}${extra.district}`
            : ""}
        </p>
      </div>
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        Your donation history, requests and funding activity will appear here.
      </div>
      <div className="flex gap-2">
        <Link
          href="/donation-requests"
          className={buttonVariants({ variant: "outline" })}
        >
          Donation requests
        </Link>
        <Button
          variant="ghost"
          onClick={() => router.push("/")}
          aria-label="Back to home"
        >
          Back to home
        </Button>
      </div>
    </main>
  )
}

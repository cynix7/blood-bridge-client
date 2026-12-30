"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { useAuth } from "@/components/auth-provider"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()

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

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold">
          Hello, {user.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          Signed in as {user.email} · Blood group {user.bloodGroup}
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

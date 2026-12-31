import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// Target of the redirects in core/server.ts (no session, or the backend
// answered 401/403). Shown when the visitor isn't allowed to continue.
export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-16 sm:px-6">
      <Card className="mx-auto w-full max-w-sm text-center">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Sign in required
          </CardTitle>
          <CardDescription>
            You need to be signed in to view this page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/login" className={buttonVariants({ className: "w-full" })}>
            Go to login
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}

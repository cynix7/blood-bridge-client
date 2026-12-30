"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client"

// Where to land after a successful sign-in.
const redirectTo = "/dashboard"

export default function LoginPage() {
  const router = useRouter()
  const { refetch } = authClient.useSession()

  async function handleSignIn(data: Record<string, FormDataEntryValue>) {
    const { data: responseData, error } = await authClient.signIn.email({
      email: data.email as string,
      password: data.password as string,
      rememberMe: true,
      callbackURL: redirectTo,
    })
    console.log("Sign-in response:", responseData, error)

    if (error) {
      toast.error(error.message || "Could not sign you in. Please try again.")
      return
    }

    // Pull the fresh session into the shared store so the navbar switches
    // to the signed-in state immediately.
    await refetch()
    toast.success("Signed in!")
    router.push(redirectTo)
    router.refresh()
  }

  return <AuthForm mode="sign-in" onSubmit={handleSignIn} />
}

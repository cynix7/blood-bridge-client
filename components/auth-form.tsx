"use client"

import Link from "next/link"
import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type AuthFormMode = "sign-in" | "sign-up"

type AuthFormProps = {
  mode: AuthFormMode
  onSubmit: (data: Record<string, FormDataEntryValue>) => void | Promise<void>
}

/**
 * Email + password form. It only collects the fields and hands the entries
 * to `onSubmit` — the page decides what to do with them (better-auth call,
 * redirect, toasts, …).
 */
export function AuthForm({ mode, onSubmit }: AuthFormProps) {
  const [pending, setPending] = useState(false)
  const isSignIn = mode === "sign-in"

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const data = Object.fromEntries(new FormData(event.currentTarget).entries())

    setPending(true)
    try {
      await onSubmit(data)
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            {isSignIn ? "Welcome back" : "Create an account"}
          </CardTitle>
          <CardDescription>
            {isSignIn
              ? "Sign in to manage your donation requests and funding activity."
              : "Register to donate blood, respond to requests and support funding campaigns."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {!isSignIn && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  required
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isSignIn ? "current-password" : "new-password"}
                placeholder="••••••••"
                minLength={isSignIn ? undefined : 6}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending
                ? isSignIn
                  ? "Signing in…"
                  : "Creating account…"
                : isSignIn
                  ? "Sign in"
                  : "Create account"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {isSignIn ? (
                <>
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    Create an account
                  </Link>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="underline underline-offset-4 hover:text-foreground"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}

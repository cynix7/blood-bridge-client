"use client"

import Image from "next/image"
import Link from "next/link"
import { FormEvent, useEffect, useState } from "react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "cn"

import { authClient } from "@/lib/auth-client"
import { BLOOD_GROUPS } from "@/lib/constants"
import { DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/lib/bd-locations"
import { useRouter } from "next/navigation"

type CollectedFormData = Record<string, string>

const IMGBB_UPLOAD_URL = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`

function Field({
  htmlFor,
  label,
  className,
  children,
}: {
  htmlFor: string
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

export default function RegisterPage() {
  const [district, setDistrict] = useState<string | null>(null)
  const [upazila, setUpazila] = useState<string | null>(null)
  const [bloodGroup, setBloodGroup] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  const upazilas = district ? (UPAZILAS_BY_DISTRICT[district] ?? []) : []

  const router = useRouter()
  const { refetch } = authClient.useSession()

  // Revoke the object URL when the preview changes or the page unmounts.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function onAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (preview) URL.revokeObjectURL(preview)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  async function uploadToImageBB(file: File): Promise<string | null> {
    const formData = new FormData()
    formData.append("image", file)

    const res = await fetch(IMGBB_UPLOAD_URL, {
      method: "POST",
      body: formData,
    })
    const result = await res.json().catch(() => null)

    if (!res.ok || result?.error || !result?.data?.url) {
      toast.error(result?.error?.message || "Image upload failed. Try again.")
      return null
    }

    return result.data.url as string
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const file = formData.get("avatar")

    if (
      !formData.get("blood_group") ||
      !formData.get("district") ||
      !formData.get("upazila")
    ) {
      setError("Please select a blood group, district and upazila.")
      return
    }
    if (formData.get("password") !== formData.get("confirm_password")) {
      setError("Passwords do not match.")
      return
    }
    if (!(file instanceof File) || file.size === 0) {
      toast.error("Please choose an avatar image.")
      return
    }
    if (!process.env.NEXT_PUBLIC_IMGBB_API_KEY) {
      toast.error("Missing NEXT_PUBLIC_IMGBB_API_KEY in your environment.")
      return
    }

    // 1. Upload the avatar to ImageBB.
    setUploading(true)
    let avatarUrl: string | null = null
    try {
      avatarUrl = await uploadToImageBB(file)
    } catch {
      toast.error("Image upload failed. Try again.")
    } finally {
      setUploading(false)
    }

    if (!avatarUrl) {
      const input = form.elements.namedItem("avatar") as HTMLInputElement
      input.value = ""
      setPreview(null)
      return
    }

    // 2. Collect every field — including the hidden inputs rendered by the
    //    Select components — as a plain object, then swap the picked file
    //    for the hosted ImageBB URL.
    const data = Object.fromEntries(formData.entries()) as CollectedFormData
    data.avatar = avatarUrl

    // 3. Send all form data to better-auth.
    const payload = {
      name: data.name,
      email: data.email,
      password: data.password,
      image: data.avatar, // hosted avatar URL
      blood_group: data.blood_group,
      district: data.district,
      upazila: data.upazila,
      callbackURL: "/",
    }
    console.log("sign up payload:", payload)

    setSubmitting(true)
    try {
      const { data: result, error: signUpError } =
        await authClient.signUp.email(payload)

      if (signUpError) {
        console.error("Sign up error:", signUpError)
        toast.error(
          signUpError.message || "Could not create your account. Please try again."
        )
        return
      }

      console.log("Sign up response:", result)
      setError(null)
      toast.success("Account created successfully!")
      // Sign-up signs you in — refresh the shared session so the navbar
      // switches to the signed-in state right away.
      await refetch()
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Could not reach the server. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
      <Card className="mx-auto w-full max-w-xl">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Create an account
          </CardTitle>
          <CardDescription>
            Register to donate blood, respond to requests and support funding
            campaigns.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <Field htmlFor="email" label="Email">
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </Field>

            <Field htmlFor="name" label="Name">
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                required
              />
            </Field>

            <Field
              htmlFor="avatar"
              label="Avatar image"
              className="sm:col-span-2"
            >
              <div className="flex items-center gap-3">
                {preview && (
                  <Image
                    src={preview}
                    alt="Avatar preview"
                    width={56}
                    height={56}
                    unoptimized
                    className="size-14 shrink-0 rounded-full object-cover ring-1 ring-border"
                  />
                )}
                <Input
                  id="avatar"
                  name="avatar"
                  type="file"
                  accept="image/*"
                  required
                  onChange={onAvatarChange}
                  className="flex-1"
                />
              </div>
            </Field>

            <Field
              htmlFor="blood-group"
              label="Blood group"
              className="sm:col-span-2"
            >
              <Select
                name="blood_group"
                value={bloodGroup}
                onValueChange={(value) => setBloodGroup(value as string)}
              >
                <SelectTrigger id="blood-group" className="w-full">
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="district" label="District">
              <Select
                name="district"
                value={district}
                onValueChange={(value) => {
                  setDistrict(value as string)
                  // The upazila list depends on the district, so drop any
                  // previously picked upazila.
                  setUpazila(null)
                }}
              >
                <SelectTrigger id="district" className="w-full">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="upazila" label="Upazila">
              <Select
                name="upazila"
                value={upazila}
                onValueChange={(value) => setUpazila(value as string)}
                disabled={!district}
              >
                <SelectTrigger id="upazila" className="w-full">
                  <SelectValue
                    placeholder={
                      district ? "Select upazila" : "Select a district first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {upazilas.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="password" label="Password">
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                minLength={6}
                required
              />
            </Field>

            <Field htmlFor="confirm-password" label="Confirm password">
              <Input
                id="confirm-password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                minLength={6}
                required
              />
            </Field>

            {error && (
              <p
                role="alert"
                className="text-sm text-destructive sm:col-span-2"
              >
                {error}
              </p>
            )}

            <div className="flex flex-col gap-2 sm:col-span-2">
              <Button type="submit" disabled={uploading || submitting}>
                {uploading
                  ? "Uploading avatar…"
                  : submitting
                    ? "Creating account…"
                    : "Create account"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="text-center">
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Back to home
        </Link>
      </div>
    </main>
  )
}

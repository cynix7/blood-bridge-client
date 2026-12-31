"use client"

import Link from "next/link"
import * as React from "react"
import { PencilIcon, SaveIcon } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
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

// Same ImageBB endpoint the register page uploads avatars to.
const IMGBB_UPLOAD_URL = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`

type SessionUser = NonNullable<
  ReturnType<typeof authClient.useSession>["data"]
>["user"]

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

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

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  if (isPending) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
        <p className="text-sm text-muted-foreground">Loading your profile…</p>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
        <Card className="mx-auto w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Sign in required
            </CardTitle>
            <CardDescription>
              You need to be signed in to view your profile.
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
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6">
      {/* The key remounts the form when the signed-in account changes, so
          the fields always start seeded from the session user. */}
      <ProfileForm key={user.id} user={user} />
    </main>
  )
}

function ProfileForm({ user }: { user: SessionUser }) {
  const { refetch } = authClient.useSession()

  // View mode vs. edit mode — the form starts read-only.
  const [editing, setEditing] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)

  const [name, setName] = React.useState(user.name)
  const [bloodGroup, setBloodGroup] = React.useState<string | null>(
    user.blood_group ?? null
  )
  const [district, setDistrict] = React.useState<string | null>(
    user.district ?? null
  )
  const [upazila, setUpazila] = React.useState<string | null>(
    user.upazila ?? null
  )
  // Local object URL while a freshly picked avatar hasn't been uploaded yet.
  const [preview, setPreview] = React.useState<string | null>(null)

  const fileRef = React.useRef<HTMLInputElement>(null)
  const upazilas = district ? (UPAZILAS_BY_DISTRICT[district] ?? []) : []

  // Revoke the object URL when the preview changes or the page unmounts.
  React.useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function onAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  async function handleSave() {
    const trimmedName = name.trim()
    if (!trimmedName) {
      toast.error("Name cannot be empty.")
      return
    }
    if (!bloodGroup || !district || !upazila) {
      toast.error("Please select a blood group, district and upazila.")
      return
    }

    // 1. If a new avatar was picked, upload it to ImageBB first.
    const file = fileRef.current?.files?.[0]
    let imageUrl: string | null = null
    if (file) {
      if (!process.env.NEXT_PUBLIC_IMGBB_API_KEY) {
        toast.error("Missing NEXT_PUBLIC_IMGBB_API_KEY in your environment.")
        return
      }
      setUploading(true)
      try {
        const formData = new FormData()
        formData.append("image", file)
        const res = await fetch(IMGBB_UPLOAD_URL, {
          method: "POST",
          body: formData,
        })
        const result = await res.json().catch(() => null)
        if (!res.ok || result?.error || !result?.data?.url) {
          toast.error(
            result?.error?.message || "Image upload failed. Try again."
          )
          return
        }
        imageUrl = result.data.url as string
      } catch {
        toast.error("Image upload failed. Try again.")
        return
      } finally {
        setUploading(false)
      }
    }

    // 2. Save the updated profile. The email is intentionally absent —
    //    better-auth rejects email updates on this endpoint anyway.
    setSaving(true)
    try {
      const payload: Record<string, string> = {
        name: trimmedName,
        blood_group: bloodGroup,
        district,
        upazila,
      }
      if (imageUrl) payload.image = imageUrl

      const { error } = await authClient.updateUser(payload)
      if (error) {
        toast.error(
          error.message || "Could not update your profile. Please try again."
        )
        return
      }

      // 3. Back to the initial state: read-only form with the Edit button.
      setName(trimmedName)
      setEditing(false)
      setPreview(null)
      if (fileRef.current) fileRef.current.value = ""
      // Refresh the session so the navbar and this form show the new data.
      await refetch()
      toast.success("Profile updated!")
    } catch {
      toast.error("Could not reach the server. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const displaySrc = preview ?? user.image ?? undefined
  const readOnly = !editing

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!editing) return
        void handleSave()
      }}
    >
      <Card>
        <CardHeader>
          <CardAction>
            {editing ? (
              <Button
                key="save-btn"
                type="submit"
                disabled={saving || uploading}
              >
                <SaveIcon className="size-4" />
                {uploading
                  ? "Uploading…"
                  : saving
                    ? "Saving…"
                    : "Save"}
              </Button>
            ) : (
              <Button
                key="edit-btn"
                type="button"
                variant="outline"
                onClick={(event) => {
                  event.preventDefault()
                  setEditing(true)
                }}
              >
                <PencilIcon className="size-4" />
                Edit
              </Button>
            )}
          </CardAction>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Your personal information. Click edit to update it — the email
            address can never be changed.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field htmlFor="avatar" label="Avatar" className="sm:col-span-2">
              <div className="flex items-center gap-3">
                <Avatar size="lg" className="size-14">
                  {displaySrc && (
                    <AvatarImage src={displaySrc} alt={user.name} />
                  )}
                  <AvatarFallback>{getInitials(user.name) || "?"}</AvatarFallback>
                </Avatar>
                {editing ? (
                  <Input
                    ref={fileRef}
                    id="avatar"
                    name="avatar"
                    type="file"
                    accept="image/*"
                    onChange={onAvatarChange}
                    className="flex-1"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {displaySrc
                      ? "Your profile photo"
                      : "No profile photo yet"}
                  </p>
                )}
              </div>
            </Field>

            <Field htmlFor="name" label="Full name">
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={readOnly}
                required
              />
            </Field>

            {/* Email is never editable — better-auth also rejects it
                server-side if a client tries to send it. */}
            <Field htmlFor="email" label="Email">
              <Input
                id="email"
                name="email"
                type="email"
                value={user.email}
                disabled
              />
            </Field>

            <Field htmlFor="blood-group" label="Blood group">
              <Select
                name="blood_group"
                value={bloodGroup}
                onValueChange={setBloodGroup}
                disabled={readOnly}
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

            {/* Spacer so district/upazila sit on their own row on
                wide screens. */}
            <div className="hidden sm:block" aria-hidden="true" />

            <Field htmlFor="district" label="District">
              <Select
                name="district"
                value={district}
                onValueChange={(value) => {
                  setDistrict(value)
                  // The upazila list depends on the district, so drop any
                  // previously picked upazila.
                  setUpazila(null)
                }}
                disabled={readOnly}
              >
                <SelectTrigger id="district" className="w-full">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((districtName) => (
                    <SelectItem key={districtName} value={districtName}>
                      {districtName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field htmlFor="upazila" label="Upazila">
              <Select
                name="upazila"
                value={upazila}
                onValueChange={setUpazila}
                disabled={readOnly || !district}
              >
                <SelectTrigger id="upazila" className="w-full">
                  <SelectValue
                    placeholder={
                      district ? "Select upazila" : "Select a district first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {upazilas.map((upazilaName) => (
                    <SelectItem key={upazilaName} value={upazilaName}>
                      {upazilaName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

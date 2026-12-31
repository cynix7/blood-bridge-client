"use server"

import { protectedMutation } from "@/core/server"
import type { AdminUser } from "@/lib/admin-users"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

/** Your backend's user document as returned by GET /dashboard/all-users. */
type RawAdminUser = Omit<AdminUser, "id"> & {
  _id?: string
  id?: string
}

/**
 * GET /dashboard/all-users — fetch every registered user for the admin
 * "All Users" page.
 */
export const getAllUsers = async (): Promise<AdminUser[]> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/dashboard/all-users`,
      "GET"
    )

    if (!response.ok) {
      let detail = ""
      try {
        const body = await response.json()
        detail = typeof body?.message === "string" ? body.message : ""
      } catch {
        // Body isn't JSON — fall back to the generic message.
      }
      throw new Error(detail || "Failed to fetch users")
    }

    const users: unknown = await response.json()
    const rows = (Array.isArray(users) ? users : []) as RawAdminUser[]

    return rows.map((doc) => ({
      ...doc,
      id: doc._id ?? doc.id ?? "",
    }))
  } catch (error) {
    console.error("Error fetching users:", error)
    throw error
  }
}

"use server"

import { protectedMutation } from "@/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

/**
 * GET /donors/count — how many donors are registered. Powers the
 * "Total Donors" card on the admin/volunteer dashboard overview.
 */
export const getDonorCount = async (): Promise<number> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/donors/count`,
      "GET"
    )

    if (!response.ok) {
      throw new Error("Failed to fetch donor count")
    }

    const body = (await response.json()) as { totalDonors?: number }
    return typeof body.totalDonors === "number" ? body.totalDonors : 0
  } catch (error) {
    console.error("Error fetching donor count:", error)
    throw error
  }
}

export type DonorSearchResult = {
  id: string
  name: string
  email: string
  image?: string | null
  blood_group: string
  district: string
  upazila: string
}

type RawDonorSearchResult = Omit<DonorSearchResult, "id"> & {
  _id?: string
  id?: string
}

/**
 * GET /donors/search — public endpoint to search active donors by blood
 * group, district, and upazila.
 */
export const searchDonors = async (params: {
  blood_group?: string
  district?: string
  upazila?: string
}): Promise<DonorSearchResult[]> => {
  try {
    const url = new URL(`${BASE_URL}/donors/search`)
    for (const [key, value] of Object.entries(params)) {
      if (value) url.searchParams.set(key, value)
    }

    const response = await fetch(url.toString(), { cache: "no-store" })
    if (!response.ok) {
      let detail = ""
      try {
        const body = await response.json()
        detail = typeof body?.message === "string" ? body.message : ""
      } catch {
        // Ignore non-JSON error bodies.
      }
      throw new Error(detail || "Failed to search donors")
    }

    const donors: unknown = await response.json()
    const rows = (Array.isArray(donors) ? donors : []) as RawDonorSearchResult[]
    return rows.map((doc) => ({
      ...doc,
      id: doc._id ?? doc.id ?? "",
    }))
  } catch (error) {
    console.error("Error searching donors:", error)
    throw error
  }
}

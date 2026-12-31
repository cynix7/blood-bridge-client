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

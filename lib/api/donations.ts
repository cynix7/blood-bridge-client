"use server"

import { protectedMutation } from "@/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

/**
 * Throws with the backend's own `message` when the response is not ok,
 * otherwise with the fallback. Returns the parsed JSON on success.
 */
async function parseActionResponse(
  response: Response,
  fallbackMessage: string
) {
  if (!response.ok) {
    let detail = ""
    try {
      const body = await response.json()
      detail = typeof body?.message === "string" ? body.message : ""
    } catch {
      // Body isn't JSON — fall back to the generic message.
    }
    throw new Error(detail || fallbackMessage)
  }
  return response.json()
}

export const createDonation = async (
  donationData: Record<string, string>
) => {
  try {
    const url = `${BASE_URL}/donations`
    const response = await protectedMutation(url, "POST", donationData)

    return await parseActionResponse(
      response,
      "Failed to create the donation request"
    )
  } catch (error) {
    console.error("Error creating donation request:", error)
    throw error
  }
}

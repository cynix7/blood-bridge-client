"use server"

import { protectedMutation } from "@/core/server"
import type { DonationRequest, DonationStatus } from "@/lib/donation-requests"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

/** Your backend's donation document as returned by GET /donations. */
type RawDonation = Omit<DonationRequest, "id"> & {
  _id?: string
  id?: string
  createdAt?: string
}

type DonationQuery = {
  /** Pass to get one donor's own requests (the donor dashboard). */
  requester_email?: string
  blood_group?: string
  status?: string
}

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

/**
 * GET /donations — fetch donation requests. Pass `requester_email` to get
 * one donor's own requests, or nothing for every request (admin page).
 * Filters mirror your backend: requester_email, blood_group, status.
 */
export const getDonations = async (
  params: DonationQuery = {}
): Promise<DonationRequest[]> => {
  try {
    const url = new URL(`${BASE_URL}/donations`)
    for (const [key, value] of Object.entries(params)) {
      if (value) url.searchParams.set(key, value)
    }

    const response = await protectedMutation(url.toString(), "GET")
    const donations: unknown = await parseActionResponse(
      response,
      "Failed to fetch donations"
    )

    // Your API returns `_id` / `createdAt` — normalise them to the `id` /
    // `created_at` shape the UI uses.
    const rows = (Array.isArray(donations) ? donations : []) as RawDonation[]
    return rows.map((doc) => ({
      ...doc,
      id: doc._id ?? doc.id ?? "",
      created_at: doc.created_at ?? doc.createdAt,
    }))
  } catch (error) {
    console.error("Error fetching donations:", error)
    throw error
  }
}

/**
 * GET /donations/pending — public endpoint for the Blood Donation Requests
 * page. Uses plain `fetch` (no auth token) so unauthenticated visitors can
 * browse pending requests.
 */
export const getPendingDonations = async (): Promise<DonationRequest[]> => {
  try {
    const response = await fetch(`${BASE_URL}/donations/pending`, {
      cache: "no-store",
    })
    const donations: unknown = await parseActionResponse(
      response,
      "Failed to fetch pending donation requests"
    )

    const rows = (Array.isArray(donations) ? donations : []) as RawDonation[]
    return rows.map((doc) => ({
      ...doc,
      id: doc._id ?? doc.id ?? "",
      created_at: doc.created_at ?? doc.createdAt,
    }))
  } catch (error) {
    console.error("Error fetching pending donations:", error)
    throw error
  }
}

/**
 * GET /donations/:id — private endpoint to fetch a single donation request.
 * Returns `null` when not found so the page can call `notFound()`.
 */
export const getDonationById = async (
  id: string
): Promise<DonationRequest | null> => {
  try {
    const response = await protectedMutation(`${BASE_URL}/donations/${id}`, "GET")

    if (response.status === 404) {
      return null
    }

    const doc = (await parseActionResponse(
      response,
      "Failed to fetch donation request details"
    )) as RawDonation

    return {
      ...doc,
      id: doc._id ?? doc.id ?? "",
      created_at: doc.created_at ?? doc.createdAt,
    }
  } catch (error) {
    console.error("Error fetching donation details:", error)
    throw error
  }
}

/**
 * PATCH /donations/:id — confirm a donation by changing its status from
 * "pending" to "inprogress" and recording the logged-in donor's name & email.
 */
export const confirmDonation = async (
  id: string,
  donorData: { donor_name: string; donor_email: string }
): Promise<DonationRequest> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/donations/${id}`,
      "PATCH",
      {
        status: "inprogress",
        donor_name: donorData.donor_name,
        donor_email: donorData.donor_email,
      }
    )

    const body = (await parseActionResponse(
      response,
      "Failed to confirm donation"
    )) as { donation?: RawDonation }

    const doc = body.donation
    if (!doc) {
      throw new Error("Updated donation was not returned by the server")
    }

    return {
      ...doc,
      id: doc._id ?? doc.id ?? "",
      created_at: doc.created_at ?? doc.createdAt,
    }
  } catch (error) {
    console.error("Error confirming donation:", error)
    throw error
  }
}

/**
 * PATCH /donations/:id — update a donation request's status (e.g.
 * "inprogress" → "done" or "canceled").
 */
export const updateDonationStatus = async (
  id: string,
  status: DonationStatus
): Promise<DonationRequest> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/donations/${id}`,
      "PATCH",
      { status }
    )

    const body = (await parseActionResponse(
      response,
      "Failed to update donation status"
    )) as { donation?: RawDonation }

    const doc = body.donation
    if (!doc) {
      throw new Error("Updated donation was not returned by the server")
    }

    return {
      ...doc,
      id: doc._id ?? doc.id ?? "",
      created_at: doc.created_at ?? doc.createdAt,
    }
  } catch (error) {
    console.error("Error updating donation status:", error)
    throw error
  }
}

/**
 * PATCH /donations/:id — update an existing donation request's fields.
 */
export const updateDonation = async (
  id: string,
  donationData: Record<string, string>
): Promise<DonationRequest> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/donations/${id}`,
      "PATCH",
      donationData
    )

    const body = (await parseActionResponse(
      response,
      "Failed to update donation request"
    )) as { donation?: RawDonation }

    const doc = body.donation
    if (!doc) {
      throw new Error("Updated donation was not returned by the server")
    }

    return {
      ...doc,
      id: doc._id ?? doc.id ?? "",
      created_at: doc.created_at ?? doc.createdAt,
    }
  } catch (error) {
    console.error("Error updating donation request:", error)
    throw error
  }
}

/**
 * DELETE /donations/:id — delete a donation request.
 */
export const deleteDonation = async (id: string): Promise<void> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/donations/${id}`,
      "DELETE"
    )

    await parseActionResponse(response, "Failed to delete donation request")
  } catch (error) {
    console.error("Error deleting donation request:", error)
    throw error
  }
}

"use server"

import { protectedMutation } from "@/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

export type FundingRecord = {
  id: string
  donor_name: string
  donor_email: string
  amount: number
  transaction_id?: string
  created_at?: string
}

type RawFundingRecord = Omit<FundingRecord, "id"> & {
  _id?: string
  id?: string
  paidAt?: string
  createdAt?: string
}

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
      // Ignore non-JSON error bodies.
    }
    throw new Error(detail || fallbackMessage)
  }
  return response.json()
}

/**
 * GET /funding — private endpoint returning all paid funding records.
 */
export const getFundings = async (): Promise<FundingRecord[]> => {
  try {
    const response = await protectedMutation(`${BASE_URL}/funding`, "GET")
    const fundings: unknown = await parseActionResponse(
      response,
      "Failed to fetch funding records"
    )

    const rows = (Array.isArray(fundings) ? fundings : []) as RawFundingRecord[]
    return rows.map((doc) => ({
      id: doc._id ?? doc.id ?? "",
      donor_name: doc.donor_name,
      donor_email: doc.donor_email,
      amount: doc.amount,
      transaction_id: doc.transaction_id,
      created_at: doc.paidAt ?? doc.createdAt ?? doc.created_at,
    }))
  } catch (error) {
    console.error("Error fetching fundings:", error)
    throw error
  }
}

/**
 * GET /funding/total — total paid funding amount for the dashboard stat card.
 */
export const getTotalFunding = async (): Promise<number> => {
  try {
    const response = await protectedMutation(`${BASE_URL}/funding/total`, "GET")
    const body = (await parseActionResponse(
      response,
      "Failed to fetch total funding"
    )) as { totalFunding?: number }

    return typeof body.totalFunding === "number" ? body.totalFunding : 0
  } catch (error) {
    console.error("Error fetching total funding:", error)
    throw error
  }
}

/**
 * POST /funding/init — initialize an SSLCommerz payment session and return
 * the hosted GatewayPageURL to redirect the user to.
 */
export const initiateFunding = async (data: {
  amount: number
  donor_name: string
  donor_email: string
}): Promise<string> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/funding/init`,
      "POST",
      data
    )
    const body = (await parseActionResponse(
      response,
      "Failed to initialize SSLCommerz payment"
    )) as { gatewayUrl?: string }

    if (!body.gatewayUrl) {
      throw new Error("Payment gateway URL was not returned")
    }

    return body.gatewayUrl
  } catch (error) {
    console.error("Error initiating funding payment:", error)
    throw error
  }
}

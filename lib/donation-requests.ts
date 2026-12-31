// Shared types for donation requests. The data itself always comes from
// your API — nothing here is seeded with demo data.

export type DonationStatus = "pending" | "inprogress" | "done" | "canceled"

/** All statuses, in flow order — used by the filter on My Donation Requests. */
export const DONATION_STATUSES: DonationStatus[] = [
  "pending",
  "inprogress",
  "done",
  "canceled",
]

/** Human-readable label for each status. */
export const STATUS_LABEL: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
}

/**
 * One donation request, shaped exactly like the create form collects it
 * (see app/dashboard/create-donation-request/page.tsx) plus the fields
 * your backend adds.
 */
export type DonationRequest = {
  id: string

  // Requester (read-only fields on the create form)
  requester_name: string
  requester_email: string

  // Recipient
  recipient_name: string
  recipient_district: string
  recipient_upazila: string

  // Where the donor goes
  hospital_name: string
  address: string

  // Donation details
  blood_group: string
  donation_date: string // "YYYY-MM-DD" (from <input type="date">)
  donation_time: string // "HH:MM" (from <input type="time">)
  request_message: string

  // Never collected in the form — added as "pending" on create.
  status: DonationStatus

  // The donor who picked the request up. Your backend fills these in
  // while the status is "inprogress"; the table only shows them then.
  donor_name?: string
  donor_email?: string

  // Used to pick the 3 most recent requests on the dashboard home.
  created_at?: string
}

// Shared types for the admin "All Users" page. The rows themselves always
// come from your API — nothing here is seeded with demo data.

export type UserStatus = "active" | "blocked"

/** All statuses, for the filter dropdown. */
export const USER_STATUSES: UserStatus[] = ["active", "blocked"]

/** Human-readable label for each status. */
export const USER_STATUS_LABEL: Record<UserStatus, string> = {
  active: "Active",
  blocked: "Blocked",
}

/**
 * One row of the admin user table, shaped like what your API returns.
 *
 * `status` is optional on purpose: the active/blocked field does not
 * exist on the user model yet (see the TODO in the create-donation-request
 * page). Until your backend adds it, every user is treated as "active".
 */
export type AdminUser = {
  id: string
  name: string
  email: string
  image?: string | null
  role: "admin" | "donor" | "volunteer"
  status?: UserStatus
}

import type { BetterAuthClientPlugin } from "better-auth/client"
import { createAuthClient } from "better-auth/react"

/**
 * Type-only plugin: mirrors `user.additionalFields` from lib/auth.ts so
 * `authClient.useSession().data.user` is typed with `role`, `blood_group`,
 * `district` and `upazila`. It carries no runtime behavior — the server
 * config in lib/auth.ts is the single source of truth for the values.
 */
const inferUserFields = {
  id: "infer-user-fields",
  $InferServerPlugin: {
    schema: {
      user: {
        fields: {
          role: {
            type: ["admin", "donor", "volunteer"] as [
              "admin",
              "donor",
              "volunteer",
            ],
            required: true,
            defaultValue: "donor",
            input: false,
          },
          blood_group: { type: "string", required: true },
          district: { type: "string", required: true },
          upazila: { type: "string", required: true },
          status: {
            type: ["active", "blocked"] as ["active", "blocked"],
            required: true,
            defaultValue: "active",
            input: false,
          },
        },
      },
    },
  },
} as const satisfies BetterAuthClientPlugin

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL,
  plugins: [inferUserFields],
})

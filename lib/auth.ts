import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL as string);
const db = client.db("bloodbridgedb");

export const auth = betterAuth({

    emailAndPassword: { 
    enabled: true, 
  },
  user: {
    // Extra profile fields stored on the user document at sign-up.
    additionalFields: {
      role: {
        // Literal-array type → stored as a string, typed as the union
        // "admin" | "donor" | "volunteer" on both server and client.
        type: ["admin", "donor", "volunteer"] as [
          "admin",
          "donor",
          "volunteer",
        ],
        // Every new account starts as a donor. `input: false` means the
        // value is applied server-side only — a client that tries to send
        // `role: "admin"` at sign-up gets the default instead (changing a
        // role later must go through a trusted server call).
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
  database: mongodbAdapter(db, {
    client,
  }),
  // Issues JWT session tokens and serves them as a JWKS at
  // /api/auth/jwks — the backend verifies the Bearer tokens we send
  // against that endpoint (see core/server.ts getToken).
  plugins: [jwt()],
});
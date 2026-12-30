import { betterAuth } from "better-auth";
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
      blood_group: { type: "string", required: true },
      district: { type: "string", required: true },
      upazila: { type: "string", required: true },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
"use server"

import { protectedMutation } from "@/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
}

/**
 * POST /chats/general — send a message to the BloodBridge AI assistant and
 * return the assistant's reply text.
 */
export const sendChatMessage = async (
  message: string,
  history: { role: "user" | "assistant"; content: string }[] = []
): Promise<string> => {
  try {
    const response = await protectedMutation(
      `${BASE_URL}/chats/general`,
      "POST",
      { message, history }
    )

    if (!response.ok) {
      let detail = ""
      try {
        const body = await response.json()
        detail = typeof body?.message === "string" ? body.message : ""
      } catch {
        // Ignore non-JSON error bodies.
      }
      throw new Error(detail || "Failed to get AI response")
    }

    const body = (await response.json()) as { message?: string }
    return typeof body.message === "string" ? body.message : ""
  } catch (error) {
    console.error("Error sending chat message:", error)
    throw error
  }
}

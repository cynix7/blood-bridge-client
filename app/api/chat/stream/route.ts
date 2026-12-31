import { headers } from "next/headers"
import { auth } from "@/lib/auth"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8000"

export async function POST(req: Request) {
  const reqHeaders = await headers()
  const session = await auth.api.getSession({ headers: reqHeaders })

  if (!session?.session?.token) {
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    })
  }

  const { token } = await auth.api.getToken({ headers: reqHeaders })
  const body = await req.json()

  const backendRes = await fetch(`${BASE_URL}/chats/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (!backendRes.ok || !backendRes.body) {
    const errorText = await backendRes.text().catch(() => "")
    return new Response(
      errorText || JSON.stringify({ message: "Failed to stream AI response" }),
      {
        status: backendRes.status || 500,
        headers: { "Content-Type": "application/json" },
      }
    )
  }

  return new Response(backendRes.body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  })
}

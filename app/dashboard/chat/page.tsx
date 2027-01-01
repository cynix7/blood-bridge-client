"use client"

import * as React from "react"
import { BotIcon, SendIcon, SparklesIcon, UserIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"
import type { ChatMessage } from "@/lib/api/chat"
import { authClient } from "@/lib/auth-client"

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <React.Fragment key={index}>{part}</React.Fragment>
  })
}

const SUGGESTED_PROMPTS = [
  "Who is eligible to donate blood?",
  "How often can I donate blood safely?",
  "What should I eat and drink before donating?",
  "Which blood groups are compatible with O-?",
]

export default function DashboardChatPage() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm the BloodBridge AI Assistant. Ask me anything about blood donation eligibility, preparation, compatibility, or how BloodBridge works.",
    },
  ])
  const [input, setInput] = React.useState("")
  const [isSending, setIsSending] = React.useState(false)

  const bottomRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isSending])

  async function submitPrompt(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isSending) return

    const userMsg: ChatMessage = {
      id: `user-${crypto.randomUUID()}`,
      role: "user",
      content: trimmed,
    }

    const history = messages
      .filter((m) => m.id !== "welcome")
      .map(({ role, content }) => ({ role, content }))

    const assistantId = `assistant-${crypto.randomUUID()}`
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: "assistant", content: "" },
    ])
    setInput("")
    setIsSending(true)

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      })

      if (!response.ok || !response.body) {
        let detail = ""
        try {
          const errBody = await response.json()
          detail = typeof errBody?.message === "string" ? errBody.message : ""
        } catch {
          // Ignore non-JSON error bodies.
        }
        throw new Error(detail || "Could not reach AI assistant.")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      const chunks: string[] = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        chunks.push(decoder.decode(value, { stream: true }))
        const currentText = chunks.join("")
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: currentText } : m
          )
        )
      }

      chunks.push(decoder.decode())
      const finalText = chunks.join("")
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  finalText ||
                  "I received your message, but could not generate a reply.",
              }
            : m
        )
      )
    } catch (err) {
      setMessages((prev) =>
        prev.filter((m) => m.id !== assistantId || m.content.length > 0)
      )
      toast.error(
        err instanceof Error ? err.message : "Could not reach AI assistant."
      )
    } finally {
      setIsSending(false)
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submitPrompt(input)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      void submitPrompt(input)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <SparklesIcon className="size-4" />
          </span>
          <h1 className="font-heading text-2xl font-semibold">AI Assistant</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Ask questions about blood donation, compatibility, and donor
          preparation{user?.name ? `, ${user.name.split(" ")[0]}` : ""}.
        </p>
      </div>

      <Card className="flex min-h-[520px] flex-1 flex-col">
        <CardHeader className="border-b border-border/60 pb-3">
          <CardTitle className="text-base">BloodBridge AI Chat</CardTitle>
          <CardDescription>
            Powered by Gemini. Press Enter to send, Shift+Enter for a new line.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-4 overflow-y-auto py-4">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <Button
                  key={prompt}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isSending}
                  onClick={() => void submitPrompt(prompt)}
                  className="h-auto py-1.5 text-xs"
                >
                  {prompt}
                </Button>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3">
            {messages.map((msg) => {
              const isUser = msg.role === "user"
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-start gap-2.5",
                    isUser && "flex-row-reverse"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    )}
                  >
                    {isUser ? (
                      <UserIcon className="size-4" />
                    ) : (
                      <BotIcon className="size-4" />
                    )}
                  </span>
                  <div
                    className={cn(
                      "max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-wrap",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "border bg-muted/40 text-foreground"
                    )}
                  >
                    {msg.content ? (
                      isUser ? (
                        msg.content
                      ) : (
                        renderFormattedText(msg.content)
                      )
                    ) : (
                      <span className="text-muted-foreground">Thinking…</span>
                    )}
                  </div>
                </div>
              )
            })}

            <div ref={bottomRef} />
          </div>
        </CardContent>

        <CardFooter className="border-t border-border/60 pt-4">
          <form
            onSubmit={handleFormSubmit}
            className="flex w-full items-end gap-2"
          >
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about blood donation…"
              rows={2}
              disabled={isSending}
              className="min-h-[44px] flex-1 resize-none"
            />
            <Button
              type="submit"
              disabled={isSending || !input.trim()}
              className="shrink-0"
            >
              <SendIcon className="mr-1.5 size-4" />
              Send
            </Button>
          </form>
        </CardFooter>
      </Card>
    </main>
  )
}

"use client"

import { FormEvent, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function ContactForm() {
  const [sending, setSending] = useState(false)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget

    // Collect the message as a plain object: { name, email, message }.
    const data = Object.fromEntries(new FormData(form).entries())

    // ── Send the message yourself ─────────────────────────────────────
    // `data` is ready to go, e.g.:
    //   await fetch("/api/contact", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(data),
    //   })
    console.log("contact form:", data)
    // ──────────────────────────────────────────────────────────────────

    setSending(true)
    try {
      toast.success("Message received — we'll get back to you shortly.")
      form.reset()
    } finally {
      setSending(false)
    }
  }

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="font-heading text-xl">Send a message</CardTitle>
        <CardDescription>
          Drop us a line and our team will get back to you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-name">Name</Label>
            <Input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-email">Email</Label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              name="message"
              placeholder="How can we help?"
              rows={5}
              required
              className="resize-none"
            />
          </div>
          <Button type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send message"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

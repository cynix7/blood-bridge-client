"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeftIcon, ChevronRightIcon, QuoteIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/reveal"
import { cn } from "cn"

const QUOTES = [
  {
    quote:
      "A single pint can save three lives; a single gesture can create a million smiles.",
    author: "World Blood Donor Day",
    role: "Global Blood Donation Initiative",
  },
  {
    quote:
      "Tears of a mother cannot save her child, but your blood can give them another tomorrow.",
    author: "BloodBridge Community",
    role: "Voluntary Donor Network",
  },
  {
    quote:
      "Donate blood today so someone else can celebrate their birthdays, graduations, and quiet mornings.",
    author: "Dr. Farhana Rahman",
    role: "Hematology & Transfusion Specialist",
  },
  {
    quote:
      "You don’t need a cape to be a hero — just twenty minutes and a willing heart.",
    author: "Ariful Islam",
    role: "12-Time Voluntary Donor, Dhaka",
  },
]

export function QuoteCarousel() {
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)

  const total = QUOTES.length

  const next = React.useCallback(() => {
    setIndex((prev) => (prev + 1) % total)
  }, [total])

  const prev = React.useCallback(() => {
    setIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  React.useEffect(() => {
    if (paused) return
    const timer = window.setInterval(next, 6000)
    return () => window.clearInterval(timer)
  }, [paused, next])

  const current = QUOTES[index]

  return (
    <section className="border-t bg-muted/20">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Words that inspire action
          </h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Stories and reminders from donors, doctors, and families across our
            community.
          </p>
        </Reveal>

        <Reveal delayMs={120} className="mx-auto mt-10 max-w-3xl">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative overflow-hidden rounded-2xl border border-primary/15 bg-card p-6 shadow-sm sm:p-10"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <QuoteIcon className="size-5" />
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  onClick={prev}
                  aria-label="Previous quote"
                >
                  <ChevronLeftIcon className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  onClick={next}
                  aria-label="Next quote"
                >
                  <ChevronRightIcon className="size-4" />
                </Button>
              </div>
            </div>

            <div className="min-h-[128px] sm:min-h-[112px]">
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="flex flex-col gap-4"
                >
                  <p className="font-heading text-lg leading-relaxed font-medium text-foreground sm:text-xl">
                    “{current.quote}”
                  </p>
                  <footer className="flex flex-col text-sm">
                    <span className="font-semibold text-primary">
                      {current.author}
                    </span>
                    <span className="text-muted-foreground">
                      {current.role}
                    </span>
                  </footer>
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2">
              {QUOTES.map((q, dotIdx) => (
                <button
                  key={q.author}
                  type="button"
                  onClick={() => setIndex(dotIdx)}
                  aria-label={`Go to quote ${dotIdx + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    dotIdx === index
                      ? "w-6 bg-primary"
                      : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                  )}
                />
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

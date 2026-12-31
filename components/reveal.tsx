"use client"

import * as React from "react"

import { cn } from "cn"

type RevealProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Animation delay in ms — use it to stagger sibling elements. */
  delayMs?: number
}

// shadcn enter animation (tw-animate-css). `motion-safe:` so reduced-motion
// users simply see the content, and `fill-mode-backwards` keeps it hidden
// while a staggered delayMs elapses before the animation starts.
const REVEAL_CLASSES = [
  "motion-safe:animate-in",
  "fade-in",
  "slide-in-from-bottom-4",
  "fill-mode-backwards",
  "duration-700",
  "ease-out",
]

/**
 * Reveals its children the first time they scroll into view: fades in and
 * slides up. The content is hidden with `opacity-0` until the observer
 * fires, then the animation classes are added straight to the DOM (the
 * element is only observed once, so React never needs to re-render).
 */
export function Reveal({
  className,
  delayMs = 0,
  style,
  children,
  ...props
}: RevealProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const node = containerRef.current
    if (!node) return

    const reveal = () => {
      node.classList.remove("opacity-0")
      node.classList.add(...REVEAL_CLASSES)
    }

    // No IntersectionObserver (browsers this stack does not support anyway):
    // show the content immediately.
    if (typeof IntersectionObserver === "undefined") {
      reveal()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          reveal()
          observer.disconnect()
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -40px 0px" }
    )
    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className={cn("opacity-0", className)}
      style={delayMs ? { animationDelay: `${delayMs}ms`, ...style } : style}
      {...props}
    >
      {children}
    </div>
  )
}

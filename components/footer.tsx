import Link from "next/link"
import { DropletIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"

import { Reveal } from "@/components/reveal"

const socialLinks = [
  {
    href: "https://facebook.com",
    label: "Facebook",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    href: "https://x.com",
    label: "X (Twitter)",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <path d="M4 4l16 16" />
        <path d="M20 4L4 20" />
      </svg>
    ),
  },
  {
    href: "https://instagram.com",
    label: "Instagram",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    href: "https://linkedin.com",
    label: "LinkedIn",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    href: "https://github.com/cynix7",
    label: "GitHub",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
]

const exploreLinks = [
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
  { href: "/funding", label: "Funding" },
  { href: "/register", label: "Join as a donor" },
]

const accountLinks = [
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Create account" },
  { href: "/dashboard", label: "Dashboard" },
]

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold tracking-tight">{children}</h3>
  )
}

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <Reveal className="flex flex-col gap-3">
          <Link
            href="/"
            className="flex w-fit items-center gap-2 font-heading font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex size-7 items-center justify-center rounded-md bg-destructive/15 text-destructive">
              <DropletIcon className="size-4" />
            </span>
            <span className="text-base tracking-tight">
              Blood<span className="text-muted-foreground">Bridge</span>
            </span>
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Connecting voluntary blood donors with the people who need them —
            fast, free and near you.
          </p>
          <div className="flex items-center gap-2 pt-1">
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="flex size-8 items-center justify-center rounded-md border border-border/60 bg-background text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={75}>
          <nav aria-label="Explore" className="flex flex-col gap-3">
            <ColumnHeading>Explore</ColumnHeading>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>

        <Reveal delayMs={150}>
          <nav aria-label="Account" className="flex flex-col gap-3">
            <ColumnHeading>Account</ColumnHeading>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>

        <Reveal delayMs={225} className="flex flex-col gap-3">
          <ColumnHeading>Contact</ColumnHeading>
          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            <li>
              <a
                href="tel:+8801711234567"
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                <PhoneIcon className="size-4 text-destructive" />
                +880 1711-234567
              </a>
            </li>
            <li>
              <a
                href="mailto:support@bloodbridge.com"
                className="flex items-center gap-2 transition-colors hover:text-foreground"
              >
                <MailIcon className="size-4 text-destructive" />
                support@bloodbridge.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0 text-destructive" />
              Dhanmondi, Dhaka 1205, Bangladesh
            </li>
          </ul>
        </Reveal>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} BloodBridge. All rights reserved.</p>
          <p>Every drop counts.</p>
        </div>
      </div>
    </footer>
  )
}

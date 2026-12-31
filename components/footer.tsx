import Link from "next/link"
import { DropletIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"

import { Reveal } from "@/components/reveal"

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

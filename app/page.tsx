import Image from "next/image"
import Link from "next/link"
import {
  BadgeCheckIcon,
  BellRingIcon,
  DropletIcon,
  HeartHandshakeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SearchIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { ContactForm } from "@/components/contact-form"
import { Footer } from "@/components/footer"
import { QuoteCarousel } from "@/components/quote-carousel"
import { Reveal } from "@/components/reveal"
import { BLOOD_GROUPS } from "@/lib/constants"

const features = [
  {
    icon: BellRingIcon,
    title: "Urgent requests, live",
    description:
      "Blood banks and families post requests that reach nearby donors the moment they go up.",
  },
  {
    icon: MapPinIcon,
    title: "Donors near you",
    description:
      "Search verified donors by blood group across all 64 districts and 495 upazilas of Bangladesh.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Profiles you can trust",
    description:
      "Every donor signs up with their blood group and location, so you know who you are talking to.",
  },
  {
    icon: HeartHandshakeIcon,
    title: "Blood and beyond",
    description:
      "Can not donate right now? Support funding campaigns that cover treatment for those in need.",
  },
]

const stats = [
  { value: "64", label: "Districts covered" },
  { value: "495", label: "Upazilas covered" },
  { value: "8", label: "Blood groups" },
  { value: "24/7", label: "Emergency requests" },
]

function Banner() {
  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/[0.06] via-background to-muted/30">
      {/* Subtle radial glow and dot grid for depth. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-foreground opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(currentColor 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
          <Reveal className="flex w-full justify-center lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              <DropletIcon className="size-3.5 text-destructive" />
              64 districts · 495 upazilas · one mission
            </span>
          </Reveal>

          <Reveal delayMs={100} className="flex w-full justify-center lg:justify-start">
            <h1 className="max-w-2xl font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
              Find the right blood,{" "}
              <span className="text-primary">right when it matters</span>
            </h1>
          </Reveal>

          <Reveal delayMs={200} className="flex w-full justify-center lg:justify-start">
            <p className="max-w-xl leading-relaxed text-balance text-muted-foreground">
              BloodBridge connects voluntary donors with patients in need. Search
              donors by blood group, district and upazila — or join as a donor and
              save a life today.
            </p>
          </Reveal>

          <Reveal delayMs={300} className="flex w-full justify-center lg:justify-start">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className={buttonVariants({ size: "lg", className: "h-11 px-6" })}
              >
                Join as a donor
              </Link>
              <Link
                href="/search"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 px-6",
                })}
              >
                <SearchIcon />
                Search Donors
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={400} className="flex w-full justify-center lg:justify-start">
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 lg:justify-start">
              {BLOOD_GROUPS.map((group) => (
                <Link
                  key={group}
                  href="/search"
                  className="rounded-md border bg-background px-2.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                >
                  {group}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delayMs={200} className="mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-lg">
            <Image
              src="/images/hero-blood-donation.jpg"
              alt="Voluntary blood donor smiling in a modern clinic"
              width={800}
              height={600}
              priority
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Featured() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Why donors choose BloodBridge
        </h2>
        <p className="mt-3 text-muted-foreground">
          Everything you need to give blood or find a donor — in one place.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <Reveal
              key={feature.title}
              delayMs={index * 100}
              className="h-full"
            >
              <div className="flex h-full flex-col rounded-xl border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
                <span className="flex size-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-medium">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </Reveal>
          )
        })}
      </div>

      <Reveal delayMs={150} className="mt-12">
        <dl className="grid grid-cols-2 gap-6 rounded-xl border bg-muted/30 p-6 text-center sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="sr-only">{stat.label}</dt>
              <dd>
                <span className="block font-heading text-3xl font-semibold text-destructive">
                  {stat.value}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}

function Contact() {
  const channels = [
    {
      icon: PhoneIcon,
      label: "Blood helpline",
      value: "+880 1711-234567",
      href: "tel:+8801711234567",
    },
    {
      icon: MailIcon,
      label: "Email",
      value: "support@bloodbridge.com",
      href: "mailto:support@bloodbridge.com",
    },
    {
      icon: MapPinIcon,
      label: "Office",
      value: "Dhanmondi, Dhaka 1205, Bangladesh",
    },
  ]

  return (
    <section id="contact" className="border-t bg-muted/20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Contact us
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Questions about donating, a blood request, or a partnership? Reach
            the BloodBridge team — we usually reply within one working day.
          </p>

          <ul className="mt-8 flex flex-col gap-5">
            {channels.map((channel) => {
              const Icon = channel.icon
              const body = (
                <>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted-foreground">
                      {channel.label}
                    </span>
                    <span className="block font-medium">{channel.value}</span>
                  </span>
                </>
              )
              return (
                <li key={channel.label}>
                  {channel.href ? (
                    <a
                      href={channel.href}
                      className="flex items-center gap-3 rounded-lg outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {body}
                    </a>
                  ) : (
                    <span className="flex items-center gap-3">{body}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </Reveal>

        <Reveal delayMs={150}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <>
      <Banner />
      <Featured />
      <QuoteCarousel />
      <Contact />
      <Footer />
    </>
  )
}

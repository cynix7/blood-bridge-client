# BloodBridge

BloodBridge is a full-stack blood donation and donor-matching web application that connects voluntary blood donors with patients in need across all 64 districts and 495 upazilas of Bangladesh, while supporting role-based dashboards, organizational funding, and an AI blood-donation assistant.

## Live URL

- **Client:** `https://blood-bridge-client.vercel.app` *(update with your deployed Vercel frontend URL)*
- **Server API:** `https://blood-bridge-server.vercel.app` *(update with your deployed Vercel backend URL)*

## Purpose

Finding compatible blood quickly during medical emergencies is often fragmented and slow. BloodBridge centralizes pending blood donation requests, verified donor search by blood group and location, and transparent donor-to-recipient request tracking in a single responsive platform.

## Key Features

- **Public Home & Donor Search (`/`, `/search`):**
  - Hero banner with quick navigation to donor registration and search.
  - Search active donors by **blood group** (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), **district**, and **upazila**.
  - Contact form, helpline details, and responsive footer with social links.
- **Public Donation Requests (`/donation-requests`) & Private Details (`/donations/[id]`):**
  - Browse all `pending` blood donation requests publicly.
  - Authenticated users can view full request details and confirm a donation (`pending` → `inprogress`) with read-only donor details.
- **Authentication & Profile (`/register`, `/login`, `/dashboard/profile`):**
  - Email/password registration and login powered by Better Auth with ImageBB avatar upload, blood group, district/upazila, default `donor` role, and `active` status.
  - Editable profile page with read-only email protection.
- **Role-Based Dashboards (`/dashboard`):**
  - **Donor:** Welcome overview with up to 3 recent requests, create/edit/delete donation requests, status management (`inprogress` → `done` / `canceled`), and paginated/filtered request history (`/dashboard/my-donation-requests`). Blocked users are prevented from creating requests.
  - **Admin:** Overview statistics (Total Donors, Total Funding, Total Requests), user management (`/dashboard/all-users`) to block/unblock users and promote roles (`volunteer` / `admin`), and full donation request management (`/dashboard/all-blood-donation-request`).
  - **Volunteer:** Overview statistics and donation request status management with restricted edit/delete/view permissions.
- **Funding (`/funding`):**
  - Private funding ledger displaying contributor name, amount, and date, integrated with **SSLCommerz** checkout.
- **Streaming AI Assistant (`/dashboard/chat`):**
  - Real-time streaming Gemini AI chat assistant available to all signed-in dashboard users, highlighting key information in bold.
- **JWT-Protected APIs:**
  - Private backend endpoints verified via Better Auth JWKS (`jose` JWT verification).

## NPM Packages Used (`blood-bridge-client`)

### Dependencies
- `next` (`16.5.3`) — React framework with App Router and Server Actions
- `react` (`19.3.1`) & `react-dom` (`19.3.1`) — UI rendering
- `better-auth` (`^1.7.32`) & `@better-auth/mongo-adapter` (`^1.7.32`) — Authentication, session management, and JWT/JWKS plugin
- `mongodb` (`^7.10.1`) — MongoDB driver for Better Auth adapter
- `@base-ui/react` (`^1.10.0`) & `shadcn` (`^4.24.1`) — Accessible UI primitives and component system
- `lucide-react` (`^1.97.0`) — Icon library
- `class-variance-authority` (`^0.7.1`) & `cn` (`^0.5.2`) — Component variant and className utilities
- `next-themes` (`^0.4.6`) — Light/dark theme support
- `sonner` (`^2.0.8`) — Toast notifications
- `framer-motion` — Scroll-reveal and staggered card animations
- `tw-animate-css` (`^1.5.0`) — Tailwind CSS animations

### Dev Dependencies
- `typescript` (`^5`), `@types/node` (`^20`), `@types/react` (`^19`), `@types/react-dom` (`^19`)
- `tailwindcss` (`^4`), `@tailwindcss/postcss` (`^4`)
- `eslint` (`^10`), `eslint-config-next` (`16.5.3`)
- `prettier` (`^3.10.3`), `prettier-plugin-tailwindcss` (`^0.8.1`)

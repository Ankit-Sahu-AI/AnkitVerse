# AnkitVerse

Personal website of **Ankit Sahu** — a BCA 1st-year student from Haridwar building Python CLI tools & AI workflows straight from an Android phone.

## Build Progress
- [x] **Step 1:** Project Setup (React + Vite, Tailwind CSS v4, React Router, Lucide Icons, Three.js, Supabase client)
- [x] **Step 2:** Design System & Layout ("Calm Intelligence" — `#FAFAF7`, `#0F172A`, `#4F46E5`, `#38BDF8`, Space Grotesk + Inter, Light theme default + Dark mode toggle, frosted glass Navbar with sliding pill)
- [x] **Home Page:** Non-overlapping mobile-first hero + interactive lightweight 3D friendly AI robot head + smooth mouse & touch micro-interactions
- [x] **About Page:** Real details, Education (no percentage), separate **Using** / **Currently learning** skills, 2026–2029 roadmap
- [x] **Projects Page:** Auto-fetched from GitHub user `Ankit-Sahu-AI` (public API, no PAT), excludes `Ankit-Sahu-AI`, `ankit-portfolio`, forks & archived repos, sorted by weighted visitor rating `(sum + 9) / (count + 3)` with preferred tie-break order, 15-min `localStorage` cache + rate-limit handling
- [x] **Reviews Page:** 1–5 star ratings and comments for the site or a project, pending manual approval (`is_approved = false`), honeypot + 60s cooldown + validation
- [x] **Challenges Page:** Strictly private write-only submissions (contact details & task details are never publicly readable), honeypot + 60s cooldown + validation
- [x] **Contact Page:** Honest closing message + verified public links only (GitHub, Instagram, Email)
- [x] **Supabase SQL Schema:** Ready at `supabase/schema.sql` (strict RLS, least-privilege `GRANT`/`REVOKE`, `CHECK` constraints, `security_invoker` rating view)
- [x] **Deployed:** Live on Vercel at [ankitverse.vercel.app](https://ankitverse.vercel.app) with Supabase connected

## Local Development

```bash
npm install
npm run dev
```

Build check:

```bash
npm run build
```

## Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project values:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_public_key_here
```

## Security & Privacy Notes (Important for Public Repo)
- **No secret keys in code:** Never commit `.env` or put a Supabase secret / `service_role` key in frontend code. Only use your public **publishable** (or legacy `anon`) key with strict Row Level Security (`supabase/schema.sql`).
- **Private personal details:** Never add phone numbers, 12th percentage, or unverified links anywhere in this public repository.
- **Reviews & Challenges privacy:**
  - Visitors can read **only** reviews where `is_approved = true`.
  - Visitors can **only** `INSERT` challenges — `SELECT`, `UPDATE`, and `DELETE` are completely revoked for public roles.
- **Spam protection & known risk (Turnstile skipped for now):**
  - Cloudflare Turnstile is intentionally **left out** for now (we do not add client-only CAPTCHA without server-side verification).
  - Forms use a hidden **honeypot field**, **60-second client cooldown**, and **Postgres `CHECK` constraints**.
  - **Known spam risk:** Because direct public `INSERT` requests are allowed via the Supabase publishable/`anon` key, a technical user could bypass frontend checks and submit spam directly to the API endpoint.
  - **Future upgrade path:** To close that gap later, deploy a **Supabase Edge Function** that verifies Turnstile server-side, rate-limits requests, and uses the secret key inside the function — then remove direct `anon` `INSERT` policies in RLS.

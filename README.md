# Nroma — Digital Agency Website

Official bilingual (`ar` / `en`) website and content management platform for **Nroma**, a creative marketing and branding agency.

**Live Demo:** [https://nroma.co](https://nroma.co)

---

## Overview

Built to serve as Nroma's primary digital presence, this application pairs a high-performance, static-first bilingual marketing front end (with full RTL Arabic and LTR English support) with a protected server-rendered admin dashboard for managing clients, case studies, testimonials, and brand assets.

---

## Key Features

- **Bilingual Arabic & English Routing:** Dedicated `/ar/` (RTL, default) and `/en/` (LTR) routes with centralized translation dictionaries and locale-preserving language switching.
- **Light & Dark Themes:** CSS custom property theme tokens with system preference detection, `localStorage` persistence, and zero-flash inline initialization.
- **CSS-First Animations & Scroll Interactions:** Lightweight CSS transitions/keyframes, scroll-progress indicators, and a scroll-driven tennis ball animation without heavy animation frameworks.
- **Portfolio & Case Study Workflow:** Interactive case study showcase, full-archive `/work/` page, modal preview, and a protected case-study request + consultation booking flow (`/request-case-study/`).
- **Contact & Transactional Email:** Validated contact and case-study request forms backed by server-side **Resend** API endpoints with honeypot spam protection.
- **Protected Admin Dashboard:** Server-side **Supabase Auth** + `public.profiles` role verification enforced in Astro middleware (`/dashboard/*`) for managing projects, clients, testimonials, and brand logos.
- **Technical SEO & Analytics:** Canonical URLs, `hreflang` pairs (`ar`, `en`, `x-default`), Open Graph, Twitter Cards, JSON-LD structured data (`Organization`, `WebSite`, `BreadcrumbList`), automated XML sitemaps (`@astrojs/sitemap`), `robots.txt`, and Google Tag Manager (`GTM-NNV645RH`).
- **Automated Supabase Keep-Alive:** Daily **Vercel Cron** job (`/api/cron/supabase-keepalive`) secured with `CRON_SECRET` performing a lightweight, RLS-compliant read query.

---

## Tech Stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Framework | **Astro 7** | Static-first marketing pages + SSR API routes & dashboard |
| Styling | **Tailwind CSS v4** | Design tokens (`@theme inline`), RTL/LTR logical utilities, dark/light themes |
| Language | **JavaScript & TypeScript** | Vanilla JS islands, Astro components, JSDoc/TS typechecking (`astro check`) |
| Database & Auth | **Supabase** | PostgreSQL storage, Row Level Security (RLS), SSR cookie-based Auth |
| Email | **Resend** | Server-side transactional notifications for contact & case study requests |
| Hosting & Cron | **Vercel** | Serverless adapter (`@astrojs/vercel`), edge redirects, daily Cron execution |

---

## Architecture Overview

```mermaid
flowchart LR
  Visitor["Visitor Browser (AR RTL / EN LTR)"] -->|"Static HTML / CSS / Minimal JS"| VercelEdge["Vercel Edge & CDN"]
  VercelEdge -->|"Public Pages (/ar/, /en/)"| StaticPages["Prerendered Astro Pages"]
  VercelEdge -->|"API & Dashboard (/api/*, /dashboard/*)"| Middleware["Astro Middleware (src/middleware.js)"]
  Middleware -->|"Auth Check (SSR Cookies)"| SupabaseAuth["Supabase Auth + public.profiles"]
  Middleware -->|"Form Submissions"| ResendAPI["Resend Email API"]
  Middleware -->|"CMS & Public Data"| SupabaseDB["Supabase PostgreSQL (RLS)"]
  VercelCron["Vercel Cron (0 8 * * *)"] -->|"Bearer CRON_SECRET"| KeepAlive["/api/cron/supabase-keepalive"]
  KeepAlive -->|"Minimal Read (brand_logos)"| SupabaseDB
```

- **Presentation Layer (`src/components/`, `src/layouts/`):** Semantic HTML5 Astro components, shared `BaseLayout.astro`, and lightweight vanilla JS controllers.
- **Internationalization (`src/lib/i18n/`):** Centralized translation dictionaries and URL/direction helpers.
- **SEO (`src/lib/seo/`):** Per-locale canonicals, `hreflang` links, Open Graph, Twitter meta, and JSON-LD builders.
- **Server-Side Services (`src/lib/supabase/`, `src/pages/api/`):** Strict separation between public client configuration and server-only privileged operations (`admin.js`, `server.js`, Resend endpoints, and cron handler).

---

## Project Structure

```text
nroma-digital-agency/
├── .github/workflows/       # GitHub Actions CI (typecheck, tests, build)
├── docs/                    # Architecture, SEO, QA, and design system docs
├── public/                  # Static fonts, optimized WebP images, favicons, robots.txt
├── src/
│   ├── components/          # UI, layout (Header/Footer), home, about, work, contact
│   ├── data/                # Static fallback datasets for resilient builds
│   ├── layouts/             # Shared BaseLayout.astro
│   ├── lib/                 # i18n, seo, supabase (server/admin), branding, testimonials
│   ├── pages/               # Localized pages (/ar/, /en/), dashboard, and /api/ endpoints
│   ├── styles/              # Global Tailwind v4 theme & animation stylesheets
│   └── middleware.js        # Route protection, trailing-slash policy, API passthrough
├── supabase/migrations/     # SQL schema, RLS policies, and admin provisioning
├── tests/                   # Automated unit & integration tests (node:test)
├── .env.example             # Safe environment variable template
├── astro.config.mjs         # Astro, Vercel adapter, i18n, and sitemap config
├── vercel.json              # Vercel Cron schedule and root redirect
├── README.md
└── SECURITY.md
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 22.22.0`
- **npm** (comes with Node.js)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/Ali-mohamed10/Nroma.git
cd Nroma

# 2. Install dependencies
npm ci

# 3. Configure environment variables
cp .env.example .env
# Populate .env with your Supabase, Resend, and CRON_SECRET values

# 4. Start the development server
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Astro dev server (`http://localhost:4321`) |
| `npm run build` | Build static pages and Vercel serverless functions |
| `npm run preview` | Preview the production build locally |
| `npm run lint` / `npm run check` | Run `astro check` diagnostics across all `.astro` and `.js` files |
| `npm test` | Run automated unit/integration tests via `node --test` |

---

## Environment Variables

Configure these variables in `.env` locally and in **Vercel → Project → Settings → Environment Variables** for production:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | Public | Canonical production URL (`https://nroma.co`) |
| `PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous key (paired with strict RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Privileged Supabase key for server-side admin/CMS queries |
| `RESEND_API_KEY` | **Server-Only** | Resend API key for contact & case-study request emails |
| `RESEND_FROM_EMAIL` | **Server-Only** | Verified sender address (`@nroma.co`) |
| `CONTACT_NOTIFICATION_EMAIL` | **Server-Only** | Comma-separated internal recipient email(s) |
| `CRON_SECRET` | **Server-Only** | Secret token used by Vercel Cron to authenticate `/api/cron/supabase-keepalive` |

---

## Engineering Highlights

- **Zero-Framework Marketing Front End:** Static Astro rendering with vanilla JS islands keeps client-side JavaScript minimal while delivering smooth scroll-driven visuals.
- **Resilient Build & Fallback Pattern:** Public marketing pages query Supabase at build/request time via server-side services and gracefully fall back to verified local datasets if database credentials are absent in CI.
- **Defense-in-Depth Admin Protection:** Middleware (`src/middleware.js`) verifies Supabase Auth JWTs and checks `public.profiles` (`role = 'admin'`, `status = 'active'`) server-side before rendering any `/dashboard/*` route, while skipping trailing-slash redirects on `/api/*` so Vercel Cron webhooks execute without `301` interruption.

---

## Deployment

Deployed on **Vercel** using `@astrojs/vercel`:
- `vercel.json` configures the permanent `/` → `/ar/` redirect and schedules `/api/cron/supabase-keepalive` at `0 8 * * *` (UTC).
- Note: Daily keep-alive queries are a best-effort measure to reduce inactivity-based pausing on Supabase's Free plan and do not guarantee uninterrupted uptime compared to a paid Supabase plan.

---

## Security

All privileged keys are isolated to server-side endpoints and environment variables. See [SECURITY.md](./SECURITY.md) for responsible vulnerability reporting guidelines.

---

## Author

**Ali Mohamed**  
- Portfolio: [https://ali-dev400.vercel.app/](https://ali-dev400.vercel.app/)  
- GitHub: [https://github.com/Ali-mohamed10](https://github.com/Ali-mohamed10)

---

## Ownership and Usage

This repository showcases a production client project built for **Nroma Agency** (`https://nroma.co`).  
- The **Nroma** brand name, logos, visual assets, photography, audio testimonials, and Arabic/English copy remain the exclusive property of **Nroma Agency**.
- Public visibility of this repository is provided for portfolio and code-review purposes only and does **not** grant an open-source license or unrestricted reuse/redistribution rights.

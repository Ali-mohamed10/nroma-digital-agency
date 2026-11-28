# Technical Architecture

## Stack
- Astro with file-based routes and static-first output; enable server rendering/hybrid adapter where needed for secure form endpoints.
- Tailwind CSS v4 via official Vite integration.
- Supabase for approved structured content and lead records where required.
- Resend for email notifications, invoked only from trusted server-side code.
- TypeScript optional; prefer JavaScript if consistent with the repository.

## Proposed structure
```
src/
  components/{layout,ui,sections,forms}/
  layouts/BaseLayout.astro
  pages/ar/{index,about,work,contact}.astro
  pages/en/{index,about,work,contact}.astro
  pages/api/{contact,case-study-request}.ts
  lib/{i18n,validation,supabase,resend,seo}/
  content/{ar,en}/
  styles/index.css
public/
  images/
docs/Design Reference/
```
Adapt routing to Astro's built-in i18n routing to avoid duplicating whole page implementations; use shared page components and locale dictionaries.

## Security boundaries
Never put `RESEND_API_KEY`, Supabase service role key or other server secrets in `PUBLIC_*` variables. Validate and normalize inputs on server, apply payload size limits, rate limits/honeypot, protect against injection, and return generic safe errors. Configure Resend domain verification and sender/recipient addresses. Consider storing leads in Supabase with RLS; public visitors must not read submitted leads. Ensure private case-study documents are access-controlled and never directly linked in public pages.

## Environment example (names only)
```
PUBLIC_SITE_URL=https://example.com
PUBLIC_SUPABASE_URL=
PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
CONTACT_NOTIFICATION_EMAIL=
```
Only define variables actually used; document the hosting platform's secret configuration. `PUBLIC_SUPABASE_ANON_KEY` may be exposed by design, but must be paired with strict RLS.

## Localization
Arabic default or locale negotiation with deterministic redirect from `/`; language switch preserves equivalent route. Use translated titles, descriptions, nav, forms and validation errors. Implement `hreflang` pairs including `x-default`, self-canonical per locale, localized Open Graph and a bilingual sitemap.

## Performance
Prefer Astro HTML and optimized images (AVIF/WebP, dimensions, responsive srcset), preload only critical assets, defer noncritical JS, self-host fonts where appropriate, minimize hydration/islands, avoid unnecessary third-party scripts, test real device/network conditions.

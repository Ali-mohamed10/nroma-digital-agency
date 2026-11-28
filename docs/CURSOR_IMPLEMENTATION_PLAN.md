# Cursor Implementation Plan

## Master instruction for Cursor
Read every file under `docs/`, then inspect `docs/Design Reference/` and the current repository. Treat the design reference and approved copy as authoritative. Build the Naroma agency website in Astro + Tailwind CSS v4 with Arabic/English, RTL/LTR, accessible dark/light mode, Supabase as required, and secure Resend-powered forms. Work in phases. Never change unrelated code or invent brand assets, campaign metrics, testimonials, SEO data or secrets. Keep components small and reusable; avoid React unless a genuine interactive island needs it. Do not add Framer Motion or `next-themes`. Use CSS animation and native Astro features. Report files changed, tests performed, blockers and any client inputs needed.

## Phase 1 — Audit and foundation
Inspect repository and design assets. Set up Astro, Tailwind v4, locale routing, shared layout, typography, CSS variables, theme toggle and SEO metadata utilities. Validate build.

## Phase 2 — Shared UI
Build responsive header/navigation, footer, buttons, headings, cards, language switcher and reusable section wrappers. Test RTL and theme variants.

## Phase 3 — Pages
Implement Home, About, Work and Contact in both locales, using shared components and real client-approved content. Design each section around reference assets.

## Phase 4 — Lead flows
Implement secure contact and full-case-study request forms with validation, spam controls, server-side Resend notifications, optional Supabase persistence with RLS and accessible feedback. Never expose confidential case-study reports.

## Phase 5 — SEO and performance
Apply the full `SEO_CHECKLIST.md`. Optimize imagery/fonts, reduce JavaScript, add CSS-only motion, ensure responsive behavior and accessible reduced-motion mode.

## Phase 6 — QA and handoff
Run build, lint/type checks if configured, functional tests, accessibility checks and Lighthouse. Fix high-priority issues. Provide deployment and env-variable documentation; identify remaining content/access requirements.

## Coding conventions
Prefer semantic Astro templates, small modules, readable names, 2-space indentation, consistent semicolons in JS, no duplicated create/edit logic, CSS variables for branding and no unnecessary runtime dependencies. `React.memo`, `useMemo` and `useCallback` only apply if React islands are genuinely introduced and profiling warrants them.

# Design System

## Reference-first design
Before writing UI, inspect everything in `docs/Design Reference/`: logo versions, colors, fonts, layout samples, image treatments and motion references. Record exact decisions in project CSS. If a reference is missing, use a restrained design default and flag it for review.

## Visual direction
Premium modern agency aesthetic, bold editorial typography, generous whitespace, deliberate contrast, striking but purposeful imagery, clear content hierarchy and responsive composition. Avoid template-looking gradients and excessive decorative motion.

## CSS architecture
Use a global `src/styles/index.css` with Tailwind v4 and centralized semantic variables. Example (placeholder palette; replace with brand values):

```css
@import 'tailwindcss';

:root {
  --main-color: #635bff;
  --background-color: #ffffff;
  --foreground-color: #141414;
  --surface-color: #f5f5f6;
  --border-color: #e5e5e8;
}

:root[data-theme='dark'] {
  --background-color: #111114;
  --foreground-color: #f7f7f8;
  --surface-color: #1d1d22;
  --border-color: #36363d;
}

@theme inline {
  --color-main: var(--main-color);
  --color-background: var(--background-color);
  --color-foreground: var(--foreground-color);
  --color-surface: var(--surface-color);
  --color-border: var(--border-color);
}

@layer components {
  .container-site { @apply mx-auto w-full max-w-7xl px-5 md:px-8; }
  .section-space { @apply py-16 md:py-24; }
  .section-heading { @apply text-3xl font-bold leading-tight md:text-5xl; }
  .button-primary { @apply inline-flex items-center justify-center rounded-full bg-main px-6 py-3 font-semibold text-white; }
  .surface-card { @apply rounded-2xl border border-border bg-surface; }
}
```

## Light/dark
Use a tiny Astro-compatible theme initialization script, persisted preference and system preference fallback; set `data-theme` before paint to avoid flash. `next-themes` is designed for Next.js and is not the default choice for an Astro-first site.

## Typography and RTL
Use licensed local/web fonts matching brand references, with Arabic-capable font. Set `<html lang>` and `dir` per locale. Prefer CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`) and verify icons, arrows and carousels in RTL.

## Motion
CSS transitions/keyframes plus minimal IntersectionObserver for scroll reveal. Respect `prefers-reduced-motion: reduce`, never animate large layout shifts, and do not install Framer Motion for this project. Keep interaction accessible with visible keyboard focus.

## Reusability
Create reusable SectionHeading, Button, Container, WorkCard, ContactForm, CaseStudyRequestForm, Header and Footer components. Reuse class tokens rather than repeating long Tailwind strings everywhere.

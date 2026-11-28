
---
description: "Naroma Agency project rules for Astro, Tailwind CSS v4, Supabase, Resend, SEO, performance, accessibility, and maintainable code."
alwaysApply: true
---

# Naroma Agency — Project Rules

## 1. Project Context

- This project is the official bilingual website for Naroma, a creative marketing and branding agency.
- The website contains four primary pages:
  - Home
  - About Us
  - Our Work
  - Contact Us
- The website must support Arabic and English.
- Arabic is RTL, and English is LTR.
- The project must support both light and dark themes.
- The website must be responsive, accessible, SEO-friendly, and optimized for performance.

## 2. Mandatory Documentation

Before implementing or modifying any feature:

1. Read `docs/README.md`.
2. Read the relevant documentation inside `docs/`.
3. Follow `docs/DESIGN_SYSTEM.md`.
4. Follow `docs/TECHNICAL_ARCHITECTURE.md`.
5. Follow `docs/SEO_CHECKLIST.md`.
6. Follow `docs/QUALITY_ASSURANCE.md`.
7. Check `docs/Design Reference/` for branding, logos, colors, typography, and visual references.

Never invent brand colors, fonts, visual identities, business claims, campaign results, or client testimonials.

If documentation conflicts with existing code, investigate the conflict before making changes.

## 3. Technology Stack

Use the following stack:

- Astro
- JavaScript
- Tailwind CSS v4
- Supabase
- Resend
- Astro-compatible localization
- CSS animations

Rules:

- Prefer Astro components for static content.
- Use client-side JavaScript only when necessary.
- Avoid unnecessary frameworks and dependencies.
- Do not introduce React unless interactive functionality genuinely requires it.
- Do not use React hooks or React.memo in Astro components.
- If React islands are introduced, use hooks and memoization only where appropriate.
- Do not use Framer Motion.
- Do not use next-themes because it is designed for Next.js.
- Implement lightweight theme management compatible with Astro.

## 4. Clean Code & Architecture

- Write clean, readable, maintainable code.
- Use reusable components.
- Avoid duplicated markup and logic.
- Keep components small and focused.
- Use meaningful names for files, functions, and variables.
- Follow the existing project structure.
- Use 2-space indentation.
- Use semicolons in JavaScript.
- Avoid unnecessary abstractions.
- Avoid unused imports and dependencies.
- Remove obsolete code after refactoring.
- Never rewrite working functionality unnecessarily.
- Keep business logic separate from presentation.
- Prefer simple solutions over complex architectures.
- Use shared layouts for repeated page structures.

## 5. Semantic HTML

Semantic HTML is mandatory.

- Use proper HTML5 semantic elements.
- Use `header`, `nav`, `main`, `section`, `article`, and `footer` appropriately.
- Use one primary `main` landmark per page.
- Use a logical heading hierarchy.
- Use one clear H1 per page.
- Do not skip heading levels unnecessarily.
- Use buttons for actions.
- Use anchor elements for navigation.
- Never use clickable div elements as button replacements.
- Use lists for list-based content.
- Use accessible forms with associated labels.
- Provide meaningful alternative text for informative images.
- Use empty alt attributes for decorative images.
- Use appropriate ARIA attributes only when native HTML semantics are insufficient.
- Avoid unnecessary wrapper elements.
- Ensure all interactive elements are keyboard accessible.

## 6. Performance Optimization

Performance is a top priority.

Target Lighthouse scores of 90+ for:

- Performance
- Accessibility
- Best Practices
- SEO

These are measurable targets, not guaranteed scores.

Requirements:

- Minimize client-side JavaScript.
- Prefer Astro's static rendering.
- Hydrate interactive components only when necessary.
- Avoid unnecessary third-party scripts.
- Optimize all images.
- Prefer WebP or AVIF where appropriate.
- Use responsive images and appropriate sizes.
- Lazy-load below-the-fold images.
- Do not lazy-load the main LCP image.
- Prevent layout shifts by reserving image and media dimensions.
- Optimize font loading.
- Use `font-display: swap` when appropriate.
- Minimize unused CSS and JavaScript.
- Avoid unnecessary network requests.
- Avoid heavy animation libraries.
- Reduce excessive DOM complexity.
- Avoid expensive scroll event handlers.
- Use passive event listeners when appropriate.
- Prevent memory leaks.
- Test mobile performance first.

Core Web Vitals targets:

- LCP <= 2.5 seconds
- INP <= 200 milliseconds
- CLS <= 0.1

Measure performance using Lighthouse and real-user data where available.

Never sacrifice accessibility or functionality solely to improve Lighthouse scores.

## 7. Tailwind CSS v4 & Design System

Use Tailwind CSS v4.

- Define global CSS variables in the project's global stylesheet, such as `src/styles/index.css`.
- Connect theme tokens to Tailwind v4 using `@theme inline` where appropriate.
- Use semantic design tokens rather than hardcoded colors.
- Support light and dark themes.
- Reuse spacing, typography, and color tokens.
- Avoid excessive arbitrary values.
- Avoid duplicated utility combinations when a shared component or class would be clearer.
- Keep global CSS organized.

Example:

:root {
  --main-color: #000000;
}

@theme inline {
  --color-main: var(--main-color);
}

This allows usage such as `text-main` and `bg-main`.

The example color is a placeholder, not an approved Naroma brand color.

Always use the actual values from `docs/Design Reference/`.

## 8. Responsive Design

- Follow a mobile-first approach.
- Support mobile, tablet, laptop, and desktop screens.
- Avoid horizontal overflow.
- Use flexible layouts.
- Use responsive typography.
- Ensure touch targets are comfortably sized.
- Keep navigation usable on smaller screens.
- Test both Arabic and English layouts.
- Ensure RTL does not break spacing, icons, or alignment.
- Prefer logical CSS properties where appropriate.

## 9. Animations

- Use lightweight CSS transitions and keyframe animations.
- Do not use Framer Motion.
- Avoid heavy animation dependencies.
- Use subtle entrance animations.
- Use IntersectionObserver only when scroll-triggered reveals are needed.
- Do not run unnecessary JavaScript on every scroll event.
- Prefer animating `transform` and `opacity`.
- Avoid animating layout-heavy properties when possible.
- Keep animations smooth and professional.
- Respect `prefers-reduced-motion`.
- Ensure content remains accessible when JavaScript is disabled.
- Never hide essential content permanently behind animation states.

## 10. SEO

SEO must be considered during development, not added only at launch.

Requirements:

- Use localized routes such as `/ar/` and `/en/`.
- Implement correct canonical URLs.
- Implement hreflang tags.
- Provide localized metadata.
- Generate unique titles and meta descriptions.
- Use descriptive URLs.
- Create XML sitemaps.
- Configure robots.txt.
- Add Open Graph and Twitter/X metadata.
- Use appropriate structured data.
- Ensure search engines can crawl important content.
- Prevent accidental noindex directives.
- Avoid duplicate content.
- Avoid broken internal links.
- Use descriptive image alt text.
- Maintain a logical internal linking structure.
- Ensure important pages are discoverable.
- Use semantic HTML.
- Optimize Core Web Vitals.
- Avoid unnecessary client-side rendering for SEO-critical content.

Do not fabricate keyword volume, keyword difficulty, competitor metrics, rankings, or search performance data.

Keyword research must use verified data when available.

## 11. Localization

- Support Arabic and English consistently.
- Arabic pages must use `lang="ar"` and `dir="rtl"`.
- English pages must use `lang="en"` and `dir="ltr"`.
- Use centralized translation dictionaries or an equivalent Astro-compatible approach.
- Avoid hardcoding translated UI strings across components.
- Keep translated content consistent.
- Preserve the client's approved Arabic copy.
- Translate naturally rather than word-for-word.
- Ensure language switching preserves the corresponding page where possible.
- Ensure correct canonical and hreflang relationships.
- Use RTL-safe styling.

## 12. Light & Dark Themes

- Implement theme switching without unnecessary dependencies.
- Support system color preferences.
- Persist user preference when appropriate.
- Prevent visible theme flashing during initial load.
- Keep all theme colors controlled through CSS variables.
- Ensure sufficient contrast in both themes.
- Keep logos, illustrations, borders, and shadows visually appropriate for each theme.
- Do not introduce next-themes.

## 13. Supabase

- Use Supabase only where it provides real value.
- Never expose Supabase service-role keys in client-side code.
- Use environment variables for configuration.
- Apply Row Level Security to relevant tables.
- Validate data before database operations.
- Keep sensitive operations server-side.
- Avoid unnecessary database requests.
- Select only the required fields.
- Handle loading and error states properly.
- Do not expose confidential lead information publicly.

## 14. Resend & Forms

Use Resend for:

- Contact form notifications.
- Full Case Study request notifications.

Requirements:

- Send emails from server-side endpoints.
- Never expose Resend API keys in browser code.
- Validate and sanitize form input.
- Use appropriate input length limits.
- Implement spam protection and rate limiting.
- Handle errors safely.
- Do not leak technical errors to visitors.
- Show clear success and error messages.
- Prevent duplicate submissions where practical.
- Never claim that a message was sent before the server confirms success.
- Use accessible form labels and validation messages.

## 15. Case Studies

Public case studies should include:

- Client or project name when approved.
- Challenge.
- Solution.
- Approved results or outcomes.
- CTA to request the full case study.

Full case studies and confidential reports must not be publicly accessible.

The request flow should collect:

- Name.
- Phone number.

Send the request to the agency using the approved server-side workflow.

Do not expose confidential campaign performance reports.

Never invent client names, campaign metrics, ROAS, revenue, conversion rates, or results.

## 16. Accessibility

- Aim for WCAG 2.2 AA compliance.
- Support keyboard navigation.
- Provide visible focus indicators.
- Ensure sufficient color contrast.
- Use descriptive accessible names.
- Use proper form labels.
- Respect reduced-motion preferences.
- Avoid keyboard traps.
- Make dialogs and menus accessible.
- Ensure text remains readable when zoomed.
- Include a skip-to-content link.
- Test accessibility in Arabic and English.

## 17. Security

- Keep secrets in environment variables.
- Never commit credentials.
- Never expose private keys in browser bundles.
- Validate all server-side inputs.
- Apply least-privilege permissions.
- Use safe error handling.
- Avoid exposing sensitive user data.
- Protect public forms against automated abuse.
- Use secure HTTPS endpoints.
- Avoid logging sensitive lead information unnecessarily.

## 18. Testing & Quality Assurance

Before marking any feature as complete:

1. Check functionality.
2. Check mobile responsiveness.
3. Check Arabic RTL.
4. Check English LTR.
5. Check light and dark themes.
6. Check semantic HTML.
7. Check accessibility.
8. Check SEO metadata.
9. Check performance impact.
10. Check browser console errors.
11. Check broken links.
12. Check forms and validation.
13. Run the available project checks.

Never claim tests passed unless they were actually executed.

## 19. Implementation Workflow

For every task:

1. Understand the request.
2. Read relevant project documentation.
3. Inspect existing implementation.
4. Reuse existing components and utilities.
5. Make the smallest safe changes necessary.
6. Preserve existing functionality.
7. Validate the result.
8. Summarize what changed.
9. Report any unresolved issues.

Do not introduce unrelated features.

Do not change the design without a clear reason.

Do not add dependencies unless necessary.

Do not replace working code solely because another approach is fashionable.

## 20. Final Priorities

Always prioritize:

1. Correct functionality.
2. Security.
3. Accessibility and semantic HTML.
4. Performance.
5. SEO.
6. Responsive design.
7. Clean, maintainable code.
8. Visual consistency with the approved Naroma design system.

The final implementation must be professional, lightweight, maintainable, and production-ready.

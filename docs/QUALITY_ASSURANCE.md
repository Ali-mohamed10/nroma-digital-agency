# Quality Assurance and Launch

## Accessibility
- Semantic header/nav/main/section/footer, heading order, proper button/link roles.
- Keyboard navigation, visible focus, skip link, accessible form labels and errors.
- Sufficient contrast in both themes; accessible modals if used.
- Reduced-motion support and RTL/LTR reading order.

## Functional
- Test all eight primary locale pages (4 pages × 2 languages), navigation and language switching.
- Test theme persistence, system theme and no-flash loading.
- Validate contact and case-study forms: success, required fields, invalid email/phone, rate limiting, spam handling, network failure and server failure.
- Confirm Resend sends only server-side and never leaks credentials.
- Confirm case-study private assets cannot be accessed anonymously.

## SEO
- Check title, description, canonical, hreflang, Open Graph, sitemap, robots, structured data and no accidental noindex.
- Check redirects and 404 handling in production.

## Performance
- Test Lighthouse on representative pages in mobile/desktop modes; aim for >=90 performance, accessibility, best practices and SEO where feasible.
- Verify image compression, responsive sizing, font loading, no layout shifts and minimal JS.
- Check 320px mobile to large desktop, Safari/Chrome/Firefox as practical.

## Release
- Confirm production environment variables and verified Resend domain.
- Test forms with real destination inboxes.
- Add privacy policy/consent where required.
- Document unresolved content gaps and deployment steps.

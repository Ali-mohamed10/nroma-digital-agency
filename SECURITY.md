# Security Policy

## Reporting a Vulnerability

We take the security of the Nroma website and its backend integrations seriously.

If you discover a security vulnerability, please **do not** disclose it publicly in a GitHub issue, pull request, or comment. Instead, report it privately via **GitHub Private Vulnerability Reporting** (Security Advisories) on this repository or by contacting the repository owner directly through the contact channel listed in `README.md`.

Please include:
- A clear description of the vulnerability and its potential impact.
- Steps to reproduce or a minimal proof of concept.
- Any affected endpoints, routes, or components.

## Scope & Security Practices

- **No Secrets in Source Control:** All privileged credentials (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CRON_SECRET`) are stored exclusively in server-side environment variables and are never exposed to client bundles.
- **Database Access:** Public reads use least-privilege access with PostgreSQL Row Level Security (RLS). Administrative mutations require server-side Supabase Auth verification and role checks in `public.profiles`.
- **Automated Endpoints:** Cron endpoints validate `Authorization: Bearer <CRON_SECRET>` using constant-time comparison and fail closed when unconfigured.
- **Public Forms:** Contact and case-study request endpoints validate and sanitize inputs server-side, enforce length limits, and include honeypot spam protection.

## Disclosure Expectations

Please allow reasonable time for investigation and remediation before any public disclosure. Never test vulnerabilities against production data, send unsolicited emails, or attempt unauthorized access to administrative accounts.

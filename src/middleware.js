/**
 * Nroma — Server-Side Route Protection Middleware
 *
 * Enforces server-side authentication and admin authorization for all dashboard routes.
 *
 * Rules:
 * 1. Unauthenticated users visiting /dashboard/* are redirected to /dashboard/login/.
 * 2. Already authenticated admins visiting /dashboard/login/ are redirected to /dashboard/.
 * 3. Authenticated non-admin users receive a 403 Forbidden access denied response.
 * 4. Public marketing pages and auth endpoints remain unaffected.
 */
import { getAuthenticatedAdmin } from './lib/supabase/server.js';

export async function onRequest(context, next) {
  const { url } = context;
  const pathname = url.pathname;

  // 1. Allow API routes to proceed unrestricted without trailing-slash redirects
  // (Critical for Vercel Cron jobs and webhooks that do not follow 301 redirects)
  if (pathname.startsWith('/api/')) {
    return next();
  }

  // Enforce trailingSlash: 'always' policy across page routes to prevent 404 in Astro dev & prod
  if (!pathname.endsWith('/') && !pathname.includes('.')) {
    return context.redirect(`${pathname}/${url.search}`, 301);
  }

  // 2. Normalize dashboard path (match /dashboard, /ar/dashboard, and /en/dashboard)
  const isRawDashboardRoute = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isArDashboardRoute = pathname === '/ar/dashboard' || pathname.startsWith('/ar/dashboard/');
  const isEnDashboardRoute = pathname === '/en/dashboard' || pathname.startsWith('/en/dashboard/');
  const isDashboardRoute = isRawDashboardRoute || isArDashboardRoute || isEnDashboardRoute;
  if (!isDashboardRoute) {
    return next();
  }

  // Enforce trailingSlash: 'always' policy on dashboard routes to prevent 404 in Astro dev & prod
  if (!pathname.endsWith('/')) {
    return context.redirect(`${pathname}/${url.search}`, 301);
  }

  const isLoginRoute = pathname === '/dashboard/login/' || pathname === '/ar/dashboard/login/' || pathname === '/en/dashboard/login/';
  const isLogoutRoute = pathname === '/dashboard/logout/' || pathname === '/ar/dashboard/logout/' || pathname === '/en/dashboard/logout/';

  // If visiting logout route, proceed directly so the logout handler can execute
  if (isLogoutRoute) {
    if (isRawDashboardRoute && typeof context.rewrite === 'function') {
      return context.rewrite('/ar/dashboard/logout/');
    }
    return next();
  }

  // 3. Verify server-side session and admin authorization in database
  const { user, profile, isAdmin } = await getAuthenticatedAdmin(context);

  // Case A: User is visiting the login page
  if (isLoginRoute) {
    if (isAdmin) {
      // Already authenticated as admin: redirect to appropriate dashboard
      const targetDashboard = isEnDashboardRoute ? '/en/dashboard/' : '/ar/dashboard/';
      return context.redirect(targetDashboard, 302);
    }
    // Not logged in or not admin: render login page via internal rewrite if accessing unlocalized route
    if (isRawDashboardRoute && typeof context.rewrite === 'function') {
      return context.rewrite('/ar/dashboard/login/');
    }
    return next();
  }

  // Case B: User is visiting protected /dashboard or nested routes
  if (!user) {
    // Unauthenticated: redirect to login matching current language
    const targetLogin = isEnDashboardRoute ? '/en/dashboard/login/' : '/ar/dashboard/login/';
    return context.redirect(targetLogin, 302);
  }

  if (!isAdmin) {
    // Authenticated non-admin: access denied 403
    return new Response(
      `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>403 — غير مصرح بالوصول | Nroma</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0f; color: #f0f0f2; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
    .card { background: #16161f; border: 1px solid #2a2a38; border-radius: 16px; padding: 40px 32px; max-width: 440px; }
    h1 { color: #ef4444; margin: 0 0 12px; font-size: 24px; }
    p { color: #9ca3af; margin: 0 0 24px; font-size: 14px; line-height: 1.6; }
    a { display: inline-block; background: #6d40db; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; font-size: 13px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>403 — الوصول مرفوض</h1>
    <p>هذا الحساب (${user.email || ''}) لا يملك صلاحية المسؤول (Admin) للوصول إلى لوحة تحكم وكالة ناروما.</p>
    <a href="/api/auth/logout/">تسجيل الخروج والعودة</a>
  </div>
</body>
</html>`,
      {
        status: 403,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      }
    );
  }

  // User is verified admin: attach locals and proceed
  context.locals.user = user;
  context.locals.admin = profile;

  if (isRawDashboardRoute && typeof context.rewrite === 'function') {
    return context.rewrite('/ar' + pathname);
  }

  return next();
}

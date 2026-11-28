/**
 * Nroma — Admin Logout API Endpoint
 *
 * Securely signs out the authenticated user, invalidates Supabase tokens,
 * removes authentication cookies, and redirects to /dashboard/login/.
 */
import { createAstroSupabaseClient } from '../../../lib/supabase/server.js';

export const prerender = false;

async function handleLogout(context) {
  try {
    const supabase = createAstroSupabaseClient(context);
    await supabase.auth.signOut();
  } catch (err) {
    console.error('[Logout Error]:', err);
  }

  // Explicitly clear standard Supabase auth cookie keys if any remain
  const allCookies = context.request.headers.get('Cookie') || '';
  const cookieMatches = allCookies.match(/sb-[a-zA-Z0-9_-]+-auth-token[^\s;=]*/g);
  if (cookieMatches) {
    cookieMatches.forEach((cookieName) => {
      context.cookies.delete(cookieName, { path: '/' });
    });
  }

  const referer = context.request.headers.get('referer') || '';
  const url = new URL(context.request.url);
  const isEn = url.searchParams.get('lang') === 'en' || referer.includes('/en/');
  const targetLogin = isEn ? '/en/dashboard/login/' : '/ar/dashboard/login/';

  const acceptsJson = (context.request.headers.get('accept') || '').includes('application/json');
  if (acceptsJson) {
    return new Response(JSON.stringify({ success: true, redirect: targetLogin }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return context.redirect(targetLogin, 302);
}

export async function POST(context) {
  return handleLogout(context);
}

export async function GET(context) {
  return handleLogout(context);
}


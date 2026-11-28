/**
 * Nroma — Supabase Server & SSR Auth Client
 *
 * Provides server-side Supabase client with cookie management compatible with
 * Astro SSR and Vercel serverless environment using @supabase/ssr.
 * Also provides server-side admin authorization verification.
 */
import { createServerClient, parseCookieHeader } from '@supabase/ssr';

/**
 * Creates an Astro SSR-compatible Supabase client using request cookies.
 *
 * @param {import('astro').APIContext | { request: Request; cookies: any }} context
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function createAstroSupabaseClient(context) {
  const env = (typeof process !== 'undefined' && process.env)
    ? process.env
    : (typeof import.meta !== 'undefined' && import.meta.env)
      ? import.meta.env
      : {};

  const supabaseUrl = env.PUBLIC_SUPABASE_URL
    || (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SUPABASE_URL);

  const supabaseAnonKey = env.PUBLIC_SUPABASE_ANON_KEY
    || (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SUPABASE_ANON_KEY);

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY must be configured.');
  }

  const isProd = (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production')
    || Boolean(typeof import.meta !== 'undefined' && import.meta.env?.PROD);

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        const cookieHeader = context.request.headers.get('Cookie') ?? '';
        return parseCookieHeader(cookieHeader);
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          context.cookies.set(name, value, {
            ...options,
            path: '/',
            sameSite: 'lax',
            secure: isProd,
            httpOnly: options?.httpOnly ?? true,
          });
        });
      },
    },
  });
}

/**
 * Validates the current session and verifies whether the authenticated user
 * has an active 'admin' role in the database (public.profiles).
 *
 * Defense-in-depth: Never trusts client state or user metadata.
 * Uses the cryptographically verified user.id against the database.
 *
 * @param {import('astro').APIContext | { request: Request; cookies: any }} context
 * @returns {Promise<{ user: any | null, profile: any | null, isAdmin: boolean }>}
 */
export async function getAuthenticatedAdmin(context) {
  try {
    const supabase = createAstroSupabaseClient(context);

    // 1. Validate session & verify JWT with Supabase Auth server
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { user: null, profile: null, isAdmin: false };
    }

    // 2. Query public.profiles using the user's UUID
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, role, status')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return { user, profile: null, isAdmin: false };
    }

    // 3. Verify role and active status
    const isAdmin = profile.role === 'admin' && profile.status === 'active';

    return {
      user,
      profile,
      isAdmin,
    };
  } catch (err) {
    console.error('[Auth Authorization Error]:', err);
    return { user: null, profile: null, isAdmin: false };
  }
}

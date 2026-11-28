/**
 * Admin Session Verification API Endpoint — /api/admin/auth-status/
 *
 * Lightweight check to determine if the active session belongs to an authorized Super Admin.
 * Used by frontend components (e.g. Clients.astro) for progressive UI enhancement.
 */
import { getAuthenticatedAdmin } from '../../../lib/supabase/server.js';

export const prerender = false;

export async function GET(context) {
  try {
    const { user, profile, isAdmin } = await getAuthenticatedAdmin(context);

    if (!isAdmin || !user) {
      return new Response(
        JSON.stringify({ isAdmin: false }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store, no-cache, must-revalidate, private',
          },
        }
      );
    }

    return new Response(
      JSON.stringify({
        isAdmin: true,
        email: user.email,
        name: profile?.full_name || 'Admin',
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ isAdmin: false, error: 'Authorization check failed' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}


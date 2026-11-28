/**
 * Nroma — Supabase Admin Client (Server-Only)
 *
 * Privileged client using SUPABASE_SERVICE_ROLE_KEY.
 * CRITICAL SECURITY BOUNDARY:
 * - This file must NEVER be imported in client-side code or browser bundles.
 * - Used strictly for server-side role management and provisioning.
 */
import { createClient } from '@supabase/supabase-js';

const env = (typeof process !== 'undefined' && process.env)
  ? process.env
  : (typeof import.meta !== 'undefined' && import.meta.env)
    ? import.meta.env
    : {};

const supabaseUrl = env.PUBLIC_SUPABASE_URL
  || (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_SUPABASE_URL);

const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY
  || (typeof import.meta !== 'undefined' && import.meta.env?.SUPABASE_SERVICE_ROLE_KEY);

/**
 * Creates the privileged Supabase admin client.
 * Bypasses Row Level Security (RLS) for trusted administrative procedures.
 *
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function getSupabaseAdmin() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for privileged admin operations.');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Assigns or updates the 'admin' role for a given user UUID in public.profiles.
 *
 * @param {string} userId - Supabase auth user UUID
 * @param {string} email - Verified user email address
 * @returns {Promise<{ success: boolean, profile?: any, error?: string }>}
 */
export async function assignAdminRole(userId, email) {
  try {
    const admin = getSupabaseAdmin();

    const { data, error } = await admin
      .from('profiles')
      .upsert(
        {
          id: userId,
          email: email.trim().toLowerCase(),
          role: 'admin',
          status: 'active',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, profile: data };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

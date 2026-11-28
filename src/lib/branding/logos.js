/**
 * Nroma — Official Brand Logos Single Source of Truth
 *
 * Centralizes retrieval and fallback management for the brand logo variants:
 * 1. Arabic Light Mode (arLight)
 * 2. Arabic Dark Mode (arDark)
 * 3. English Light Mode (enLight)
 * 4. English Dark Mode (enDark)
 * 5. Footer Brand Star Icon (logoStar)
 */
import { getSupabaseAdmin } from '../supabase/admin.js';

export const DEFAULT_BRAND_LOGOS = {
  arLight: '/images/logo/logo-ar-light.webp',
  arDark: '/images/logo/logo-ar-dark.webp',
  enLight: '/images/logo/logo-en-light.webp',
  enDark: '/images/logo/logo-en-dark.webp',
  logoStar: '/images/logo/logo-star.webp',
};

/**
 * Normalizes database row columns into camelCase logo URLs.
 * @param {Record<string, any>} row
 * @returns {{ arLight: string, arDark: string, enLight: string, enDark: string, logoStar: string }}
 */
export function normalizeLogoRow(row) {
  if (!row) return { ...DEFAULT_BRAND_LOGOS };
  return {
    arLight: row.ar_light || DEFAULT_BRAND_LOGOS.arLight,
    arDark: row.ar_dark || DEFAULT_BRAND_LOGOS.arDark,
    enLight: row.en_light || DEFAULT_BRAND_LOGOS.enLight,
    enDark: row.en_dark || DEFAULT_BRAND_LOGOS.enDark,
    logoStar: row.logo_star || DEFAULT_BRAND_LOGOS.logoStar,
  };
}

/**
 * Retrieves the active brand logo URLs from Supabase.
 * Always falls back to local high-fidelity WebP assets on any error.
 * @returns {Promise<{ arLight: string, arDark: string, enLight: string, enDark: string, logoStar: string }>}
 */
export async function getBrandLogos() {
  try {
    const supabase = getSupabaseAdmin();
    const { data: row, error } = await supabase
      .from('brand_logos')
      .select('*')
      .eq('id', 'default')
      .single();

    if (error || !row) {
      return { ...DEFAULT_BRAND_LOGOS };
    }

    return normalizeLogoRow(row);
  } catch (err) {
    // Fail-safe fallback to local assets
    return { ...DEFAULT_BRAND_LOGOS };
  }
}

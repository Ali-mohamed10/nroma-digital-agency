/**
 * Public Brand Logos API Endpoint — /api/brand-logos/
 *
 * Returns the current active 4 brand logo variants in JSON format.
 */
import { getBrandLogos } from '../../../lib/branding/logos.js';

export const prerender = false;

export async function GET() {
  try {
    const logos = await getBrandLogos();

    return new Response(
      JSON.stringify({ success: true, logos }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


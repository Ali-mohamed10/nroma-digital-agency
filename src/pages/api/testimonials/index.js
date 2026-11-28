/**
 * Public Testimonials API — /api/testimonials/
 *
 * Fetches the active list of testimonials for client-side rendering or updates.
 */
import { getTestimonials } from '../../../lib/testimonials/index.js';

export const prerender = false;

export async function GET(context) {
  try {
    const url = new URL(context.request.url);
    const locale = url.searchParams.get('lang') || 'ar';

    const testimonials = await getTestimonials(locale);

    return new Response(
      JSON.stringify({ success: true, testimonials }),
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


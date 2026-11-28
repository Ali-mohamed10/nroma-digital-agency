/**
 * Public Clients API Endpoint — /api/clients/
 *
 * Fetches the active client logos list ordered by sort_order.
 */
import { getSupabaseAdmin } from '../../../lib/supabase/admin.js';

export const prerender = false;

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data: clients, error } = await supabase
      .from('clients')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      return new Response(
        JSON.stringify({ success: false, error: error.message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, clients: clients || [] }),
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


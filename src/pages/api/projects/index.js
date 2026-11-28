/**
 * Public Projects / Case Studies API Endpoint — /api/projects/
 *
 * Fetches the published case studies list ordered by sort_order.
 * Returns normalized camelCase structure compatible with CaseStudyCard.astro.
 */
import { getSupabaseAdmin } from '../../../lib/supabase/admin.js';
import { projects as fallbackProjects } from '../../../data/projects.js';

export const prerender = false;

/**
 * Normalizes a snake_case database project row into camelCase.
 */
export function normalizeProjectRow(p) {
  return {
    id: p.id,
    slug: p.slug,
    clientNameAr: p.client_name_ar,
    clientNameEn: p.client_name_en,
    partnerBadgeAr: p.partner_badge_ar || '',
    partnerBadgeEn: p.partner_badge_en || '',
    categoryAr: p.category_ar,
    categoryEn: p.category_en,
    headlineAr: p.headline_ar,
    headlineEn: p.headline_en,
    descriptionAr: p.description_ar,
    descriptionEn: p.description_en,
    problemAr: p.problem_ar || '',
    problemEn: p.problem_en || '',
    solutionAr: p.solution_ar || '',
    solutionEn: p.solution_en || '',
    resultAr: p.result_ar || '',
    resultEn: p.result_en || '',
    metrics: Array.isArray(p.metrics) ? p.metrics : [],
    servicesAr: Array.isArray(p.services_ar) ? p.services_ar : [],
    servicesEn: Array.isArray(p.services_en) ? p.services_en : [],
    image: p.image,
    imageAltAr: p.image_alt_ar || '',
    imageAltEn: p.image_alt_en || '',
    featured: Boolean(p.featured),
    published: Boolean(p.published),
    year: p.year || '2026',
    sortOrder: p.sort_order ?? 0,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  };
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data: rows, error } = await supabase
      .from('projects')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error || !rows || rows.length === 0) {
      if (error) console.error('[Projects API Error]:', error.message);
      return new Response(
        JSON.stringify({ success: true, projects: fallbackProjects, source: 'fallback' }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=30, s-maxage=120',
          },
        }
      );
    }

    const projects = rows.map(normalizeProjectRow);

    return new Response(
      JSON.stringify({ success: true, projects, source: 'database' }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (err) {
    console.error('[Projects API Exception]:', err);
    return new Response(
      JSON.stringify({ success: true, projects: fallbackProjects, source: 'fallback_error' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}


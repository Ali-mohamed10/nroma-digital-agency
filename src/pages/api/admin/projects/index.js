/**
 * Admin Project / Case Study Creation API — /api/admin/projects/
 *
 * Handles creation of new case studies, including image upload to Supabase Storage.
 * Strictly protected: Only authorized admins can invoke this endpoint.
 */
import { getAuthenticatedAdmin } from '../../../../lib/supabase/server.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';
import { normalizeProjectRow } from '../../projects/index.js';

export const prerender = false;

export async function POST(context) {
  try {
    // 1. Strict Server-Side Authorization Check
    const { isAdmin, user } = await getAuthenticatedAdmin(context);
    if (!isAdmin || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'غير مصرح لك بإجراء هذه العملية.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Parse Multipart Form Data
    const formData = await context.request.formData();
    const clientNameAr = (formData.get('clientNameAr') || '').toString().trim();
    const clientNameEn = (formData.get('clientNameEn') || '').toString().trim();
    const categoryAr = (formData.get('categoryAr') || '').toString().trim();
    const categoryEn = (formData.get('categoryEn') || '').toString().trim();
    const headlineAr = (formData.get('headlineAr') || '').toString().trim();
    const headlineEn = (formData.get('headlineEn') || '').toString().trim();
    const descriptionAr = (formData.get('descriptionAr') || '').toString().trim();
    const descriptionEn = (formData.get('descriptionEn') || '').toString().trim();
    const partnerBadgeAr = (formData.get('partnerBadgeAr') || '').toString().trim();
    const partnerBadgeEn = (formData.get('partnerBadgeEn') || '').toString().trim();

    // Narrative
    const problemAr = (formData.get('problemAr') || '').toString().trim();
    const problemEn = (formData.get('problemEn') || '').toString().trim();
    const solutionAr = (formData.get('solutionAr') || '').toString().trim();
    const solutionEn = (formData.get('solutionEn') || '').toString().trim();
    const resultAr = (formData.get('resultAr') || '').toString().trim();
    const resultEn = (formData.get('resultEn') || '').toString().trim();

    // Arrays parsed from JSON string or comma-separated
    let metrics = [];
    try {
      const rawMetrics = formData.get('metrics');
      if (rawMetrics) {
        metrics = JSON.parse(rawMetrics.toString());
      }
    } catch (_) {
      metrics = [];
    }

    let servicesAr = [];
    try {
      const rawServicesAr = formData.get('servicesAr');
      if (rawServicesAr) {
        servicesAr = typeof rawServicesAr === 'string' && rawServicesAr.startsWith('[')
          ? JSON.parse(rawServicesAr)
          : rawServicesAr.toString().split(',').map((s) => s.trim()).filter(Boolean);
      }
    } catch (_) {
      servicesAr = [];
    }

    let servicesEn = [];
    try {
      const rawServicesEn = formData.get('servicesEn');
      if (rawServicesEn) {
        servicesEn = typeof rawServicesEn === 'string' && rawServicesEn.startsWith('[')
          ? JSON.parse(rawServicesEn)
          : rawServicesEn.toString().split(',').map((s) => s.trim()).filter(Boolean);
      }
    } catch (_) {
      servicesEn = [];
    }

    const featured = formData.get('featured') === 'true' || formData.get('featured') === 'on';
    const published = formData.get('published') !== 'false';
    const year = (formData.get('year') || '2026').toString().trim();
    const imageAltAr = (formData.get('imageAltAr') || `${clientNameAr} — نروما`).toString().trim();
    const imageAltEn = (formData.get('imageAltEn') || `${clientNameEn} — Nroma Showcase`).toString().trim();
    const file = formData.get('file');

    // 3. Validation
    if (!clientNameAr || !clientNameEn) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى إدخال اسم العميل أو المشروع بالعربية والإنجليزية.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!categoryAr || !headlineAr || !descriptionAr) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى إكمال الحقول الأساسية (التصنيف، العنوان الرئيسي، والوصف).' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!file || typeof file === 'string' || !(file instanceof Blob) || file.size === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى اختيار صورة رئيسية لدراسة الحالة (نسبة 4:5).' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return new Response(
        JSON.stringify({ success: false, error: 'حجم الصورة يتجاوز الحد المسموح به (5 ميجابايت).' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Generate Slugs & Identifiers
    const baseSlug = clientNameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || `project-${Date.now()}`;

    const id = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
    const slug = id;
    const fileExt = file.name ? file.name.split('.').pop()?.toLowerCase() || 'webp' : 'webp';
    const storagePath = `projects/${slug}.${fileExt}`;

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const supabase = getSupabaseAdmin();

    // 5. Upload Image to Storage Bucket 'project-images'
    const { error: uploadError } = await supabase.storage
      .from('project-images')
      .upload(storagePath, fileBuffer, {
        contentType: file.type || 'image/webp',
        upsert: true,
      });

    if (uploadError) {
      console.error('[Storage Project Upload Error]:', uploadError);
      return new Response(
        JSON.stringify({ success: false, error: `فشل رفع الصورة: ${uploadError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from('project-images')
      .getPublicUrl(storagePath);

    const imageUrl = publicUrlData.publicUrl;

    // 6. Calculate Sort Order
    const { data: lastProject } = await supabase
      .from('projects')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextSortOrder = (lastProject?.[0]?.sort_order || 0) + 1;

    // 7. Insert Record into public.projects
    const insertPayload = {
      id,
      slug,
      client_name_ar: clientNameAr,
      client_name_en: clientNameEn,
      partner_badge_ar: partnerBadgeAr || `${clientNameAr.toUpperCase()} • دراسة حالة`,
      partner_badge_en: partnerBadgeEn || `${clientNameEn.toUpperCase()} • CASE STUDY`,
      category_ar: categoryAr,
      category_en: categoryEn || categoryAr,
      headline_ar: headlineAr,
      headline_en: headlineEn || headlineAr,
      description_ar: descriptionAr,
      description_en: descriptionEn || descriptionAr,
      problem_ar: problemAr,
      problem_en: problemEn,
      solution_ar: solutionAr,
      solution_en: solutionEn,
      result_ar: resultAr,
      result_en: resultEn,
      metrics,
      services_ar: servicesAr,
      services_en: servicesEn,
      image: imageUrl,
      image_alt_ar: imageAltAr,
      image_alt_en: imageAltEn,
      featured,
      published,
      year,
      sort_order: nextSortOrder,
    };

    const { data: newProject, error: insertError } = await supabase
      .from('projects')
      .insert(insertPayload)
      .select()
      .single();

    if (insertError) {
      console.error('[DB Insert Project Error]:', insertError);
      return new Response(
        JSON.stringify({ success: false, error: `فشل حفظ دراسة الحالة: ${insertError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, project: normalizeProjectRow(newProject) }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Project Create API Exception]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء معالجة الطلب.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


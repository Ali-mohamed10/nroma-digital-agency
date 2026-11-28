/**
 * Admin Project / Case Study Management API — /api/admin/projects/[id]/
 *
 * Supports PUT (Update/Replace Case Study & Image) and DELETE (Remove Case Study).
 * Strictly protected: Requires verified Admin session.
 */
import { getAuthenticatedAdmin } from '../../../../lib/supabase/server.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';
import { normalizeProjectRow } from '../../projects/index.js';

export const prerender = false;

/**
 * Extracts storage relative path from a Supabase Storage public URL.
 * Example: https://ldhadmivjgrcagxmlrfg.supabase.co/storage/v1/object/public/project-images/projects/abc.webp
 * Returns: projects/abc.webp
 */
function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/project-images\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export async function PUT(context) {
  try {
    const { isAdmin, user } = await getAuthenticatedAdmin(context);
    if (!isAdmin || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'غير مصرح لك بإجراء هذه العملية.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { id } = context.params;
    if (!id) {
      return new Response(
        JSON.stringify({ success: false, error: 'معرف دراسة الحالة مطلوب.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = getSupabaseAdmin();

    // Check existing project
    const { data: existingProject, error: fetchError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existingProject) {
      return new Response(
        JSON.stringify({ success: false, error: 'لم يتم العثور على دراسة الحالة المطلوبة.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const formData = await context.request.formData();
    const updateData = {
      updated_at: new Date().toISOString(),
    };

    // Text fields
    const clientNameAr = formData.get('clientNameAr')?.toString().trim();
    if (clientNameAr) updateData.client_name_ar = clientNameAr;

    const clientNameEn = formData.get('clientNameEn')?.toString().trim();
    if (clientNameEn) updateData.client_name_en = clientNameEn;

    const categoryAr = formData.get('categoryAr')?.toString().trim();
    if (categoryAr) updateData.category_ar = categoryAr;

    const categoryEn = formData.get('categoryEn')?.toString().trim();
    if (categoryEn) updateData.category_en = categoryEn;

    const headlineAr = formData.get('headlineAr')?.toString().trim();
    if (headlineAr) updateData.headline_ar = headlineAr;

    const headlineEn = formData.get('headlineEn')?.toString().trim();
    if (headlineEn) updateData.headline_en = headlineEn;

    const descriptionAr = formData.get('descriptionAr')?.toString().trim();
    if (descriptionAr) updateData.description_ar = descriptionAr;

    const descriptionEn = formData.get('descriptionEn')?.toString().trim();
    if (descriptionEn) updateData.description_en = descriptionEn;

    const partnerBadgeAr = formData.get('partnerBadgeAr')?.toString().trim();
    if (partnerBadgeAr !== undefined) updateData.partner_badge_ar = partnerBadgeAr;

    const partnerBadgeEn = formData.get('partnerBadgeEn')?.toString().trim();
    if (partnerBadgeEn !== undefined) updateData.partner_badge_en = partnerBadgeEn;

    // Narrative
    const problemAr = formData.get('problemAr')?.toString().trim();
    if (problemAr !== undefined) updateData.problem_ar = problemAr;

    const problemEn = formData.get('problemEn')?.toString().trim();
    if (problemEn !== undefined) updateData.problem_en = problemEn;

    const solutionAr = formData.get('solutionAr')?.toString().trim();
    if (solutionAr !== undefined) updateData.solution_ar = solutionAr;

    const solutionEn = formData.get('solutionEn')?.toString().trim();
    if (solutionEn !== undefined) updateData.solution_en = solutionEn;

    const resultAr = formData.get('resultAr')?.toString().trim();
    if (resultAr !== undefined) updateData.result_ar = resultAr;

    const resultEn = formData.get('resultEn')?.toString().trim();
    if (resultEn !== undefined) updateData.result_en = resultEn;

    // Arrays
    const rawMetrics = formData.get('metrics');
    if (rawMetrics) {
      try {
        updateData.metrics = JSON.parse(rawMetrics.toString());
      } catch (_) {}
    }

    const rawServicesAr = formData.get('servicesAr');
    if (rawServicesAr) {
      try {
        updateData.services_ar = typeof rawServicesAr === 'string' && rawServicesAr.startsWith('[')
          ? JSON.parse(rawServicesAr)
          : rawServicesAr.toString().split(',').map((s) => s.trim()).filter(Boolean);
      } catch (_) {}
    }

    const rawServicesEn = formData.get('servicesEn');
    if (rawServicesEn) {
      try {
        updateData.services_en = typeof rawServicesEn === 'string' && rawServicesEn.startsWith('[')
          ? JSON.parse(rawServicesEn)
          : rawServicesEn.toString().split(',').map((s) => s.trim()).filter(Boolean);
      } catch (_) {}
    }

    // Flags
    const featuredRaw = formData.get('featured');
    if (featuredRaw !== null && featuredRaw !== undefined) {
      updateData.featured = featuredRaw === 'true' || featuredRaw === 'on';
    }

    const publishedRaw = formData.get('published');
    if (publishedRaw !== null && publishedRaw !== undefined) {
      updateData.published = publishedRaw === 'true' || publishedRaw === 'on';
    }

    const year = formData.get('year')?.toString().trim();
    if (year) updateData.year = year;

    const imageAltAr = formData.get('imageAltAr')?.toString().trim();
    if (imageAltAr) updateData.image_alt_ar = imageAltAr;

    const imageAltEn = formData.get('imageAltEn')?.toString().trim();
    if (imageAltEn) updateData.image_alt_en = imageAltEn;

    // Check optional image file replacement
    const file = formData.get('file');
    if (file && typeof file !== 'string' && file instanceof Blob && file.size > 0) {
      if (file.size > 5 * 1024 * 1024) {
        return new Response(
          JSON.stringify({ success: false, error: 'حجم الصورة الجديدة يتجاوز الحد المسموح به (5 ميجابايت).' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const fileExt = file.name ? file.name.split('.').pop()?.toLowerCase() || 'webp' : 'webp';
      const storagePath = `projects/${existingProject.slug || id}-${Date.now()}.${fileExt}`;
      const fileBuffer = Buffer.from(await file.arrayBuffer());

      // Upload new image
      const { error: uploadError } = await supabase.storage
        .from('project-images')
        .upload(storagePath, fileBuffer, {
          contentType: file.type || 'image/webp',
          upsert: true,
        });

      if (uploadError) {
        return new Response(
          JSON.stringify({ success: false, error: `فشل رفع الصورة البديلة: ${uploadError.message}` }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from('project-images')
        .getPublicUrl(storagePath);

      updateData.image = publicUrlData.publicUrl;

      // Clean up previous storage file if it was hosted on Supabase Storage
      const oldStoragePath = extractStoragePath(existingProject.image);
      if (oldStoragePath) {
        await supabase.storage.from('project-images').remove([oldStoragePath]);
      }
    }

    // Update database row
    const { data: updatedProject, error: updateError } = await supabase
      .from('projects')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return new Response(
        JSON.stringify({ success: false, error: `فشل تعديل بيانات دراسة الحالة: ${updateError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, project: normalizeProjectRow(updatedProject) }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Project PUT API Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ أثناء تعديل دراسة الحالة.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function DELETE(context) {
  try {
    const { isAdmin, user } = await getAuthenticatedAdmin(context);
    if (!isAdmin || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'غير مصرح لك بإجراء هذه العملية.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { id } = context.params;
    if (!id) {
      return new Response(
        JSON.stringify({ success: false, error: 'معرف دراسة الحالة مطلوب.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = getSupabaseAdmin();

    // 1. Fetch project record to find image URL
    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('id, image')
      .eq('id', id)
      .single();

    if (fetchError || !project) {
      return new Response(
        JSON.stringify({ success: false, error: 'لم يتم العثور على دراسة الحالة المراد حذفها.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Delete storage file if stored on Supabase
    const storagePath = extractStoragePath(project.image);
    if (storagePath) {
      await supabase.storage.from('project-images').remove([storagePath]);
    }

    // 3. Delete database row
    const { error: deleteError } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (deleteError) {
      return new Response(
        JSON.stringify({ success: false, error: `فشل حذف دراسة الحالة: ${deleteError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, deletedId: id }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Project DELETE API Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ أثناء حذف دراسة الحالة.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


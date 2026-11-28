/**
 * Admin Brand Logos Management API — /api/admin/brand-logos/
 *
 * Handles replacement of any of the 4 brand logo variants:
 * - arLight (Arabic Light Mode)
 * - enLight (English Light Mode)
 * - arDark (Arabic Dark Mode)
 * - enDark (English Dark Mode)
 *
 * Automatically uploads to Supabase Storage bucket 'brand-assets',
 * cleans up old storage files, and updates public.brand_logos table.
 * Strictly protected: Only authorized admins can invoke this endpoint.
 */
import { getAuthenticatedAdmin } from '../../../../lib/supabase/server.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';
import { normalizeLogoRow } from '../../../../lib/branding/logos.js';

export const prerender = false;

/**
 * Extracts storage relative path from a Supabase Storage public URL.
 * Example: https://ldhadmivjgrcagxmlrfg.supabase.co/storage/v1/object/public/brand-assets/logos/abc.webp
 * Returns: logos/abc.webp
 */
function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/brand-assets\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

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

    const formData = await context.request.formData();
    const supabase = getSupabaseAdmin();

    // Fetch current row to clean up old assets if replaced
    const { data: currentRow } = await supabase
      .from('brand_logos')
      .select('*')
      .eq('id', 'default')
      .single();

    const variants = [
      { key: 'ar_light', formField: 'file_ar_light', prefix: 'ar-light' },
      { key: 'en_light', formField: 'file_en_light', prefix: 'en-light' },
      { key: 'ar_dark', formField: 'file_ar_dark', prefix: 'ar-dark' },
      { key: 'en_dark', formField: 'file_en_dark', prefix: 'en-dark' },
      { key: 'logo_star', formField: 'file_logo_star', prefix: 'logo-star' },
    ];

    const updateData = {
      updated_at: new Date().toISOString(),
    };

    let filesProcessed = 0;

    for (const v of variants) {
      const file = formData.get(v.formField);
      if (file && typeof file !== 'string' && file instanceof Blob && file.size > 0) {
        if (file.size > 5 * 1024 * 1024) {
          return new Response(
            JSON.stringify({ success: false, error: `حجم ملف (${v.prefix}) يتجاوز الحد المسموح به (5 ميجابايت).` }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const fileExt = file.name ? file.name.split('.').pop()?.toLowerCase() || 'webp' : 'webp';
        const storagePath = `logos/${v.prefix}-${Date.now()}.${fileExt}`;
        const fileBuffer = Buffer.from(await file.arrayBuffer());

        // Upload to brand-assets
        const { error: uploadError } = await supabase.storage
          .from('brand-assets')
          .upload(storagePath, fileBuffer, {
            contentType: file.type || 'image/webp',
            upsert: true,
          });

        if (uploadError) {
          console.error(`[Brand Logo Upload Error for ${v.prefix}]:`, uploadError);
          return new Response(
            JSON.stringify({ success: false, error: `فشل رفع شعار ${v.prefix}: ${uploadError.message}` }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const { data: publicUrlData } = supabase.storage
          .from('brand-assets')
          .getPublicUrl(storagePath);

        updateData[v.key] = publicUrlData.publicUrl;
        filesProcessed++;

        // Clean up old file if it was on Supabase Storage
        if (currentRow && currentRow[v.key]) {
          const oldPath = extractStoragePath(currentRow[v.key]);
          if (oldPath) {
            await supabase.storage.from('brand-assets').remove([oldPath]);
          }
        }
      }
    }

    if (filesProcessed === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى اختيار شعار واحد على الأقل للرفع والتبديل.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Upsert into public.brand_logos
    const { data: updatedRow, error: updateError } = await supabase
      .from('brand_logos')
      .upsert({ id: 'default', ...updateData }, { onConflict: 'id' })
      .select()
      .single();

    if (updateError) {
      console.error('[Brand Logos DB Update Error]:', updateError);
      return new Response(
        JSON.stringify({ success: false, error: `فشل تحديث بيانات الشعارات: ${updateError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, logos: normalizeLogoRow(updatedRow) }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Brand Logos API Exception]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء معالجة الطلب.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


/**
 * Admin Client Logo Creation API — /api/admin/clients/
 *
 * Handles client creation and image upload to Supabase Storage.
 * Strictly protected: Only authorized admins can invoke this endpoint.
 */
import { getAuthenticatedAdmin } from '../../../../lib/supabase/server.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';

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
    const name = (formData.get('name') || '').toString().trim();
    const arName = (formData.get('arName') || '').toString().trim();
    const sectorAr = (formData.get('sectorAr') || '').toString().trim();
    const sectorEn = (formData.get('sectorEn') || '').toString().trim();
    const isBadge = formData.get('isBadge') === 'true' || formData.get('isBadge') === 'on';
    const width = parseInt(formData.get('width')?.toString() || '300', 10);
    const height = parseInt(formData.get('height')?.toString() || '150', 10);
    const file = formData.get('file');

    if (!name || !arName) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى إدخال اسم العميل بالعربية والإنجليزية.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!file || typeof file === 'string' || !(file instanceof Blob) || file.size === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى اختيار صورة الشعار للرفع.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Validate image file constraints
    if (file.size > 5 * 1024 * 1024) {
      return new Response(
        JSON.stringify({ success: false, error: 'حجم الصورة يتجاوز الحد المسموح به (5 ميجابايت).' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || `client-${Date.now()}`;

    const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
    const fileExt = file.name ? file.name.split('.').pop()?.toLowerCase() || 'webp' : 'webp';
    const storagePath = `logos/${slug}.${fileExt}`;

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const supabase = getSupabaseAdmin();

    // 4. Upload to Supabase Storage Bucket 'client-logos'
    const { error: uploadError } = await supabase.storage
      .from('client-logos')
      .upload(storagePath, fileBuffer, {
        contentType: file.type || 'image/webp',
        upsert: true,
      });

    if (uploadError) {
      console.error('[Storage Upload Error]:', uploadError);
      return new Response(
        JSON.stringify({ success: false, error: `فشل رفع الصورة: ${uploadError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 5. Get Public CDN URL
    const { data: publicUrlData } = supabase.storage
      .from('client-logos')
      .getPublicUrl(storagePath);

    const logoUrl = publicUrlData.publicUrl;

    // 6. Compute Sort Order
    const { data: lastClients } = await supabase
      .from('clients')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextSortOrder = (lastClients?.[0]?.sort_order || 0) + 1;

    // 7. Insert Client Record in Database
    const { data: newClient, error: insertError } = await supabase
      .from('clients')
      .insert({
        slug,
        name,
        ar_name: arName,
        logo_url: logoUrl,
        sector_ar: sectorAr || (arName.includes('طبي') ? 'قطاع صحي' : 'خدمات عامة'),
        sector_en: sectorEn || 'Business Services',
        width: isNaN(width) ? 300 : width,
        height: isNaN(height) ? 150 : height,
        is_badge: isBadge,
        sort_order: nextSortOrder,
      })
      .select()
      .single();

    if (insertError) {
      console.error('[DB Insert Error]:', insertError);
      return new Response(
        JSON.stringify({ success: false, error: `فشل حفظ البيانات: ${insertError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, client: newClient }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Client Create API Exception]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ غير متوقع أثناء معالجة الطلب.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


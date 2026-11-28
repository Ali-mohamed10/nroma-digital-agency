/**
 * Admin Client Logo Management API — /api/admin/clients/[id]/
 *
 * Supports PUT (Update/Replace Logo) and DELETE (Remove Logo).
 * Strictly protected: Requires verified Admin session.
 */
import { getAuthenticatedAdmin } from '../../../../lib/supabase/server.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';

export const prerender = false;

/**
 * Extracts storage relative path from a Supabase Storage public URL.
 * Example: https://ldhadmivjgrcagxmlrfg.supabase.co/storage/v1/object/public/client-logos/logos/abc.webp
 * Returns: logos/abc.webp
 */
function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/client-logos\/(.+)$/);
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
        JSON.stringify({ success: false, error: 'معرف العميل مطلوب.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = getSupabaseAdmin();

    // Check existing client
    const { data: existingClient, error: fetchError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existingClient) {
      return new Response(
        JSON.stringify({ success: false, error: 'لم يتم العثور على العميل المطلوب.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const formData = await context.request.formData();
    const name = formData.get('name')?.toString().trim();
    const arName = formData.get('arName')?.toString().trim();
    const sectorAr = formData.get('sectorAr')?.toString().trim();
    const sectorEn = formData.get('sectorEn')?.toString().trim();
    const isBadgeRaw = formData.get('isBadge');
    const isBadge = isBadgeRaw === 'true' || isBadgeRaw === 'on';
    const file = formData.get('file');

    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (name) updateData.name = name;
    if (arName) updateData.ar_name = arName;
    if (sectorAr) updateData.sector_ar = sectorAr;
    if (sectorEn) updateData.sector_en = sectorEn;
    if (isBadgeRaw !== null && isBadgeRaw !== undefined) updateData.is_badge = isBadge;

    // Check if new image file was uploaded to replace the existing logo
    if (file && typeof file !== 'string' && file instanceof Blob && file.size > 0) {
      if (file.size > 5 * 1024 * 1024) {
        return new Response(
          JSON.stringify({ success: false, error: 'حجم الصورة الجديدة يتجاوز الحد المسموح به (5 ميجابايت).' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const fileExt = file.name ? file.name.split('.').pop()?.toLowerCase() || 'webp' : 'webp';
      const storagePath = `logos/${existingClient.slug}-${Date.now()}.${fileExt}`;
      const fileBuffer = Buffer.from(await file.arrayBuffer());

      // Upload new image
      const { error: uploadError } = await supabase.storage
        .from('client-logos')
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
        .from('client-logos')
        .getPublicUrl(storagePath);

      updateData.logo_url = publicUrlData.publicUrl;

      // Clean up previous storage file if it was hosted on Supabase Storage
      const oldStoragePath = extractStoragePath(existingClient.logo_url);
      if (oldStoragePath) {
        await supabase.storage.from('client-logos').remove([oldStoragePath]);
      }
    }

    // Update database
    const { data: updatedClient, error: updateError } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return new Response(
        JSON.stringify({ success: false, error: `فشل تعديل بيانات العميل: ${updateError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, client: updatedClient }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Client PUT API Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ أثناء تعديل الشعار.' }),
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
        JSON.stringify({ success: false, error: 'معرف العميل مطلوب.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = getSupabaseAdmin();

    // 1. Fetch client record to find logo URL
    const { data: client, error: fetchError } = await supabase
      .from('clients')
      .select('id, logo_url')
      .eq('id', id)
      .single();

    if (fetchError || !client) {
      return new Response(
        JSON.stringify({ success: false, error: 'لم يتم العثور على العميل المراد حذفه.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Delete storage file if stored on Supabase
    const storagePath = extractStoragePath(client.logo_url);
    if (storagePath) {
      await supabase.storage.from('client-logos').remove([storagePath]);
    }

    // 3. Delete database row
    const { error: deleteError } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (deleteError) {
      return new Response(
        JSON.stringify({ success: false, error: `فشل حذف العميل: ${deleteError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, deletedId: id }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Client DELETE API Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ أثناء حذف الشعار.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


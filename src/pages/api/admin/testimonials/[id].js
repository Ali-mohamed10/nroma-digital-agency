/**
 * Admin Testimonial Item Management API — /api/admin/testimonials/[id]/
 *
 * Supports PUT (Update Testimonial & Audio) and DELETE (Remove Testimonial).
 * Strictly protected: Requires active verified admin credentials.
 */
import { getAuthenticatedAdmin } from '../../../../lib/supabase/server.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';

export const prerender = false;

/**
 * Extracts storage relative path from a Supabase Storage public URL.
 * Example: https://ldhadmivjgrcagxmlrfg.supabase.co/storage/v1/object/public/testimonials-audio/audio/xyz.mp3
 * Returns: audio/xyz.mp3
 */
function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/testimonials-audio\/(.+)$/);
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
        JSON.stringify({ success: false, error: 'معرف التقييم مطلوب.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from('testimonials')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return new Response(
        JSON.stringify({ success: false, error: 'لم يتم العثور على التقييم المطلوب.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const formData = await context.request.formData();
    const type = formData.get('type')?.toString().trim() || existing.type;
    const authorAr = formData.get('authorAr')?.toString().trim();
    const authorEn = formData.get('authorEn')?.toString().trim();
    const roleAr = formData.get('roleAr')?.toString().trim();
    const roleEn = formData.get('roleEn')?.toString().trim();
    const companyAr = formData.get('companyAr')?.toString().trim();
    const companyEn = formData.get('companyEn')?.toString().trim();
    const quoteAr = formData.get('quoteAr')?.toString().trim();
    const quoteEn = formData.get('quoteEn')?.toString().trim();
    let audioUrl = formData.get('audioUrl')?.toString().trim();
    const duration = formData.get('duration')?.toString().trim();
    const ratingRaw = formData.get('rating');
    const rating = ratingRaw ? Math.min(5, Math.max(1, parseInt(ratingRaw.toString(), 10))) : existing.rating;
    const avatarText = formData.get('avatarText')?.toString().trim();
    const audioFile = formData.get('audioFile');

    const updateData = {
      type,
      updated_at: new Date().toISOString(),
    };

    if (authorAr !== undefined) updateData.author_ar = authorAr;
    if (authorEn !== undefined) updateData.author_en = authorEn;
    if (roleAr !== undefined) updateData.role_ar = roleAr;
    if (roleEn !== undefined) updateData.role_en = roleEn;
    if (companyAr !== undefined) updateData.company_ar = companyAr;
    if (companyEn !== undefined) updateData.company_en = companyEn;
    if (quoteAr !== undefined) updateData.quote_ar = quoteAr;
    if (quoteEn !== undefined) updateData.quote_en = quoteEn;
    if (duration !== undefined) updateData.duration = duration;
    if (rating !== undefined) updateData.rating = rating;
    if (avatarText !== undefined) updateData.avatar_text = avatarText;

    // Handle new audio file replacement
    if (audioFile && typeof audioFile !== 'string' && audioFile instanceof Blob && audioFile.size > 0) {
      if (audioFile.size > 15 * 1024 * 1024) {
        return new Response(
          JSON.stringify({ success: false, error: 'حجم الملف الصوتي الجديد يتجاوز 15 ميجابايت.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const ext = (audioFile.name || '').split('.').pop()?.toLowerCase() || 'mp3';
      const fileSlug = `voice-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
      const newStoragePath = `audio/${fileSlug}`;

      const buffer = Buffer.from(await audioFile.arrayBuffer());
      const { error: uploadError } = await supabase.storage
        .from('testimonials-audio')
        .upload(newStoragePath, buffer, {
          contentType: audioFile.type || 'audio/mpeg',
          upsert: true,
        });

      if (uploadError) {
        return new Response(
          JSON.stringify({ success: false, error: `فشل رفع الملف الصوتي الجديد: ${uploadError.message}` }),
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from('testimonials-audio')
        .getPublicUrl(newStoragePath);

      updateData.audio_url = publicUrlData.publicUrl;

      // Clean up previous audio file if it was hosted in testimonials-audio bucket
      const oldStoragePath = extractStoragePath(existing.audio_url);
      if (oldStoragePath) {
        await supabase.storage.from('testimonials-audio').remove([oldStoragePath]);
      }
    } else if (audioUrl) {
      updateData.audio_url = audioUrl;
    }

    const { data: updatedRow, error: updateError } = await supabase
      .from('testimonials')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return new Response(
        JSON.stringify({ success: false, error: `فشل تحديث التقييم: ${updateError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, testimonial: updatedRow }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Admin Testimonial PUT Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ أثناء تحديث التقييم.' }),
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
        JSON.stringify({ success: false, error: 'معرف التقييم مطلوب.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from('testimonials')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return new Response(
        JSON.stringify({ success: false, error: 'لم يتم العثور على التقييم المطلوب.' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Delete record from database
    const { error: deleteError } = await supabase
      .from('testimonials')
      .delete()
      .eq('id', id);

    if (deleteError) {
      return new Response(
        JSON.stringify({ success: false, error: `فشل حذف التقييم: ${deleteError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Clean up audio file from storage if present
    const storagePath = extractStoragePath(existing.audio_url);
    if (storagePath) {
      await supabase.storage.from('testimonials-audio').remove([storagePath]);
    }

    return new Response(
      JSON.stringify({ success: true, message: 'تم حذف التقييم بنجاح.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Admin Testimonial DELETE Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ أثناء حذف التقييم.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


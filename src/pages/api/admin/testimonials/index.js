/**
 * Admin Testimonials Creation API — /api/admin/testimonials/
 *
 * Handles creation of new written or audio voice-note client testimonials.
 * Strictly protected: Requires active verified admin credentials.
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
    const type = (formData.get('type') || 'text').toString().trim();
    const authorAr = (formData.get('authorAr') || '').toString().trim();
    const authorEn = (formData.get('authorEn') || '').toString().trim();
    const roleAr = (formData.get('roleAr') || '').toString().trim();
    const roleEn = (formData.get('roleEn') || '').toString().trim();
    const companyAr = (formData.get('companyAr') || '').toString().trim();
    const companyEn = (formData.get('companyEn') || '').toString().trim();
    const quoteAr = (formData.get('quoteAr') || '').toString().trim();
    const quoteEn = (formData.get('quoteEn') || '').toString().trim();
    let audioUrl = (formData.get('audioUrl') || '').toString().trim();
    let duration = (formData.get('duration') || '').toString().trim();
    const rating = Math.min(5, Math.max(1, parseInt(formData.get('rating')?.toString() || '5', 10)));
    let avatarText = (formData.get('avatarText') || '').toString().trim();

    if (!authorAr && !companyAr) {
      return new Response(
        JSON.stringify({ success: false, error: 'يُرجى إدخال اسم صاحب التقييم أو اسم الشركة بالعربية.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!avatarText) {
      avatarText = (authorAr || companyAr || 'ن').charAt(0);
    }

    const supabase = getSupabaseAdmin();

    // 3. Handle Audio File Upload if Type is 'audio'
    if (type === 'audio') {
      const audioFile = formData.get('audioFile');

      if (audioFile && typeof audioFile !== 'string' && audioFile instanceof Blob && audioFile.size > 0) {
        // Validate audio file constraints (max 15MB)
        if (audioFile.size > 15 * 1024 * 1024) {
          return new Response(
            JSON.stringify({ success: false, error: 'حجم الملف الصوتي يتجاوز 15 ميجابايت.' }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const ext = (audioFile.name || '').split('.').pop()?.toLowerCase() || 'mp3';
        const fileSlug = `voice-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;
        const storagePath = `audio/${fileSlug}`;

        const buffer = Buffer.from(await audioFile.arrayBuffer());
        const { error: uploadError } = await supabase.storage
          .from('testimonials-audio')
          .upload(storagePath, buffer, {
            contentType: audioFile.type || 'audio/mpeg',
            upsert: true,
          });

        if (uploadError) {
          console.error('[Audio Upload Error]:', uploadError);
          return new Response(
            JSON.stringify({ success: false, error: `فشل رفع الملف الصوتي: ${uploadError.message}` }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
          );
        }

        const { data: publicUrlData } = supabase.storage
          .from('testimonials-audio')
          .getPublicUrl(storagePath);

        audioUrl = publicUrlData.publicUrl;
      }

      if (!audioUrl) {
        return new Response(
          JSON.stringify({ success: false, error: 'يُرجى رفع ملف صوتي أو إدخال رابط صوتي مباشر.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    } else {
      // Type is 'text' -> Require quote text
      if (!quoteAr && !quoteEn) {
        return new Response(
          JSON.stringify({ success: false, error: 'يُرجى كتابة نص التقييم.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // 4. Compute Sort Order
    const { data: lastTestimonials } = await supabase
      .from('testimonials')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextSortOrder = (lastTestimonials?.[0]?.sort_order || 0) + 1;

    // 5. Insert Record into Database
    const { data: newRow, error: insertError } = await supabase
      .from('testimonials')
      .insert({
        type,
        author_ar: authorAr,
        author_en: authorEn,
        role_ar: roleAr,
        role_en: roleEn,
        company_ar: companyAr,
        company_en: companyEn,
        quote_ar: quoteAr,
        quote_en: quoteEn,
        audio_url: audioUrl,
        duration: duration || '0:15',
        rating,
        avatar_text: avatarText,
        sort_order: nextSortOrder,
        is_published: true,
      })
      .select()
      .single();

    if (insertError) {
      console.error('[Database Insert Error]:', insertError);
      return new Response(
        JSON.stringify({ success: false, error: `فشل حفظ التقييم في قاعدة البيانات: ${insertError.message}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, testimonial: newRow }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('[Admin Testimonials POST Error]:', err);
    return new Response(
      JSON.stringify({ success: false, error: err instanceof Error ? err.message : 'حدث خطأ غير متوقع على الخادم.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


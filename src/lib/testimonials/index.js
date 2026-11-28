/**
 * Nroma — Testimonials Single Source of Truth & Fallbacks
 *
 * Centralizes retrieval, normalization, and reliable fallbacks for both
 * written text testimonials and verified audio voice notes.
 */
import { getSupabaseAdmin } from '../supabase/admin.js';

export const DEFAULT_STATIC_TESTIMONIALS = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    type: 'text',
    authorAr: 'شادن المطيري',
    authorEn: 'Shaden Al-Mutairi',
    roleAr: 'المؤسس والرئيس التنفيذي',
    roleEn: 'Founder & CEO',
    companyAr: 'طوق للعبايات',
    companyEn: 'Touq Abayas',
    quoteAr: 'نروما فهموا هويتنا من أول جلسة، وقدموا لنا استراتيجية محتوى وهوية بصرية نقلت مبيعات متجرنا لمستوى مختلف تماماً... شركاء نجاح حقيقيين.',
    quoteEn: 'Nroma understood our brand identity from day one, delivering a content and visual strategy that completely transformed our store’s sales. True success partners.',
    audioUrl: '',
    duration: '',
    rating: 5,
    avatarText: 'ش',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    type: 'text',
    authorAr: 'كادي الرويشدي',
    authorEn: 'Kadi Al-Ruwaishedi',
    roleAr: 'المؤسس والرئيس التنفيذي',
    roleEn: 'Founder & CEO',
    companyAr: 'منصة تطبيق خابر للتواصل الاجتماعي',
    companyEn: 'Khabar Social Platform',
    quoteAr: 'إطلاق تطبيق في سوق تنافسي يحتاج شريك فاهم سلوك المستخدم... نروما صنعوا لنا هوية بصرية وحملة إطلاق صنعت صدى غير مسبوق في المملكة.',
    quoteEn: 'Launching in a competitive landscape requires a team that deeply grasps user behavior. Nroma crafted a visual identity and rollout campaign that made an unprecedented splash across KSA.',
    audioUrl: '',
    duration: '',
    rating: 5,
    avatarText: 'ك',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    type: 'text',
    authorAr: 'عبدالعزيز',
    authorEn: 'Abdulaziz',
    roleAr: 'مدير التسويق',
    roleEn: 'Marketing Director',
    companyAr: 'مجمع عذب',
    companyEn: 'Athb Complex',
    quoteAr: 'الاحترافية والالتزام بالمواعيد وسرعة التجاوب شيء استثنائي مع نروما. النتائج على الأرض والأرقام كانت أكبر برهان على جودة عملهم.',
    quoteEn: 'The punctuality, responsiveness, and sheer professionalism were exceptional. The hard data and tangible ground results proved the value of working with Nroma.',
    audioUrl: '',
    duration: '',
    rating: 5,
    avatarText: 'ع',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: '00000000-0000-0000-0000-000000000004',
    type: 'text',
    authorAr: 'سارة سعود',
    authorEn: 'Sara Saud',
    roleAr: 'إدارة العلامة',
    roleEn: 'Brand Management',
    companyAr: 'قهوة فنجان',
    companyEn: 'Finjan Cafe',
    quoteAr: 'نروما ما يصممون مجرد إعلانات، نروما يبنون مجتمع حول العلامة التجارية. التفاعل مع فروعنا تضاعف بشكل ملحوظ بفضل خطتهم المبتكرة.',
    quoteEn: "Nroma doesn't just create ads—they cultivate a dedicated community around the brand. Engagement across our branches multiplied noticeably thanks to their inventive strategy.",
    audioUrl: '',
    duration: '',
    rating: 5,
    avatarText: 'س',
    sortOrder: 4,
    isPublished: true,
  },
  {
    id: '00000000-0000-0000-0000-000000000005',
    type: 'audio',
    authorAr: 'المؤسسة والرئيسة التنفيذية',
    authorEn: 'Founder & CEO',
    roleAr: 'الكويت',
    roleEn: 'Kuwait',
    companyAr: 'لونار للأزياء',
    companyEn: 'Lunar Fashion',
    quoteAr: '',
    quoteEn: '',
    audioUrl: '/images/our%20rate/%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%D8%A9%20%D9%88%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AA%D9%86%D9%81%D9%8A%D8%B0%D9%8A%D8%A9%20%D9%84%D9%80%20%D9%84%D9%88%D9%86%D8%A7%D8%B1%20%D9%84%D9%84%D8%A3%D8%B2%D9%8A%D8%A7%D8%A1%20-%20%D8%A7%D9%84%D9%83%D9%88%D9%8A%D8%AA.mpeg',
    duration: '0:25',
    rating: 5,
    avatarText: 'ل',
    sortOrder: 5,
    isPublished: true,
  },
  {
    id: '00000000-0000-0000-0000-000000000006',
    type: 'audio',
    authorAr: 'عزام الراجحي',
    authorEn: 'Azzam Al-Rajhi',
    roleAr: 'المؤسس والرئيس التنفيذي',
    roleEn: 'Founder & CEO',
    companyAr: 'المتنقل لغسيل السيارات',
    companyEn: 'Al-Mutanaqqil Car Wash',
    quoteAr: '',
    quoteEn: '',
    audioUrl: '/images/our%20rate/%D8%B9%D8%B2%D8%A7%D9%85%20%D8%A7%D9%84%D8%B1%D8%A7%D8%AC%D8%AD%D9%8A%20-%20%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%20%D9%88%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3%20%D8%A7%D9%84%D8%AA%D9%86%D9%81%D9%8A%D8%B0%D9%8A%20%D9%84%D9%84%D9%85%D8%AA%D9%86%D9%82%D9%84%20%D9%84%D8%BA%D8%B3%D9%8A%D9%84%20%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA.mpeg',
    duration: '0:32',
    rating: 5,
    avatarText: 'ع',
    sortOrder: 6,
    isPublished: true,
  },
  {
    id: '00000000-0000-0000-0000-000000000007',
    type: 'audio',
    authorAr: 'المدير التنفيذي وصاحب التطبيق',
    authorEn: 'CEO & App Founder',
    roleAr: 'السعودية',
    roleEn: 'Saudi Arabia',
    companyAr: 'تطبيق ذبيحتي',
    companyEn: 'Zabeehati App',
    quoteAr: '',
    quoteEn: '',
    audioUrl: '/images/our%20rate/%D8%B9%D9%85%D9%8A%D9%84%20%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%20%D8%B0%D8%A8%D9%8A%D8%AD%D8%AA%D9%8A-%20%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9-%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D8%B1%20%D8%A7%D9%84%D8%AA%D9%86%D9%81%D9%8A%D8%B0%D9%8A%20%D9%88%D8%B5%D8%A7%D8%AD%D8%A8%20%D8%A7%D9%84%D8%AA%D8%B7%D8%A8%D9%8A%D9%82.ogg',
    duration: '0:14',
    rating: 5,
    avatarText: 'ذ',
    sortOrder: 7,
    isPublished: true,
  },
];

/**
 * Normalizes a database row into a structured testimonial object.
 * @param {Record<string, any>} row
 * @param {string} [locale='ar']
 */
export function normalizeTestimonial(row, locale = 'ar') {
  if (!row) return null;
  const isAr = locale === 'ar';
  const author = isAr ? (row.author_ar || row.author_en) : (row.author_en || row.author_ar);
  const role = isAr ? (row.role_ar || row.role_en) : (row.role_en || row.role_ar);
  const company = isAr ? (row.company_ar || row.company_en) : (row.company_en || row.company_ar);
  const quote = isAr ? (row.quote_ar || row.quote_en) : (row.quote_en || row.quote_ar);

  // Derive initial avatar letter if not explicitly specified
  let avatar = row.avatar_text || '';
  if (!avatar && author) {
    avatar = author.trim().charAt(0);
  }

  return {
    id: row.id,
    type: row.type || 'text',
    author,
    authorAr: row.author_ar || '',
    authorEn: row.author_en || '',
    role,
    roleAr: row.role_ar || '',
    roleEn: row.role_en || '',
    company,
    companyAr: row.company_ar || '',
    companyEn: row.company_en || '',
    quote: quote || '',
    quoteAr: row.quote_ar || '',
    quoteEn: row.quote_en || '',
    audioUrl: row.audio_url || '',
    duration: row.duration || '0:15',
    rating: typeof row.rating === 'number' ? row.rating : 5,
    avatarText: avatar || 'ن',
    sortOrder: row.sort_order || 0,
    isPublished: row.is_published !== false,
  };
}

/**
 * Fetches active testimonials from Supabase database with fallback to default static testimonials.
 * @param {string} [locale='ar']
 * @returns {Promise<Array<ReturnType<typeof normalizeTestimonial>>>}
 */
export async function getTestimonials(locale = 'ar') {
  try {
    const supabase = getSupabaseAdmin();
    const { data: rows, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error || !rows || rows.length === 0) {
      return DEFAULT_STATIC_TESTIMONIALS.map((item) => normalizeTestimonial({
        id: item.id,
        type: item.type,
        author_ar: item.authorAr,
        author_en: item.authorEn,
        role_ar: item.roleAr,
        role_en: item.roleEn,
        company_ar: item.companyAr,
        company_en: item.companyEn,
        quote_ar: item.quoteAr,
        quote_en: item.quoteEn,
        audio_url: item.audioUrl,
        duration: item.duration,
        rating: item.rating,
        avatar_text: item.avatarText,
        sort_order: item.sortOrder,
        is_published: item.isPublished,
      }, locale));
    }

    return rows.map((r) => normalizeTestimonial(r, locale));
  } catch (err) {
    console.error('[getTestimonials fallback]:', err);
    return DEFAULT_STATIC_TESTIMONIALS.map((item) => normalizeTestimonial({
      id: item.id,
      type: item.type,
      author_ar: item.authorAr,
      author_en: item.authorEn,
      role_ar: item.roleAr,
      role_en: item.roleEn,
      company_ar: item.companyAr,
      company_en: item.companyEn,
      quote_ar: item.quoteAr,
      quote_en: item.quoteEn,
      audio_url: item.audioUrl,
      duration: item.duration,
      rating: item.rating,
      avatar_text: item.avatarText,
      sort_order: item.sortOrder,
      is_published: item.isPublished,
    }, locale));
  }
}


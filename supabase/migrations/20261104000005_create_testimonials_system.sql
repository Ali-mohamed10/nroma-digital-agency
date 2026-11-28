-- ============================================================
-- Nroma Agency — Testimonials Management System Migration
-- ============================================================

-- 1. Create table public.testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'text' CHECK (type IN ('text', 'audio')),
  author_ar text NOT NULL,
  author_en text NOT NULL DEFAULT '',
  role_ar text NOT NULL DEFAULT '',
  role_en text NOT NULL DEFAULT '',
  company_ar text NOT NULL DEFAULT '',
  company_en text NOT NULL DEFAULT '',
  quote_ar text DEFAULT '',
  quote_en text DEFAULT '',
  audio_url text DEFAULT '',
  duration text DEFAULT '',
  rating integer DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  avatar_text text DEFAULT '',
  sort_order integer DEFAULT 0,
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- 2. Enable RLS
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public testimonials are viewable by everyone" ON public.testimonials;
DROP POLICY IF EXISTS "Admins can insert testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Admins can update testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Admins can delete testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Service role full access on testimonials" ON public.testimonials;

-- Public read access
CREATE POLICY "Public testimonials are viewable by everyone"
  ON public.testimonials FOR SELECT
  USING (true);

-- Admin mutation access
CREATE POLICY "Admins can insert testimonials"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

CREATE POLICY "Admins can update testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

CREATE POLICY "Admins can delete testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

CREATE POLICY "Service role full access on testimonials"
  ON public.testimonials FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. Storage bucket for testimonials-audio
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'testimonials-audio',
  'testimonials-audio',
  true,
  15728640,
  ARRAY['audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/wav', 'audio/x-m4a', 'audio/aac', 'audio/webm', 'audio/mp4']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 15728640,
  allowed_mime_types = ARRAY['audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/wav', 'audio/x-m4a', 'audio/aac', 'audio/webm', 'audio/mp4'];

DROP POLICY IF EXISTS "Public can view testimonials audio" ON storage.objects;
CREATE POLICY "Public can view testimonials audio"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'testimonials-audio');

DROP POLICY IF EXISTS "Admins can upload testimonials audio" ON storage.objects;
CREATE POLICY "Admins can upload testimonials audio"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'testimonials-audio' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can delete testimonials audio" ON storage.objects;
CREATE POLICY "Admins can delete testimonials audio"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'testimonials-audio' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Service role full access on testimonials audio" ON storage.objects;
CREATE POLICY "Service role full access on testimonials audio"
  ON storage.objects FOR ALL
  TO service_role
  USING (bucket_id = 'testimonials-audio')
  WITH CHECK (bucket_id = 'testimonials-audio');

-- 4. Initial Seed Data (7 approved Nroma client stories)
INSERT INTO public.testimonials (
  id,
  type,
  author_ar,
  author_en,
  role_ar,
  role_en,
  company_ar,
  company_en,
  quote_ar,
  quote_en,
  audio_url,
  duration,
  rating,
  avatar_text,
  sort_order,
  is_published
)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    'text',
    'شادن المطيري',
    'Shaden Al-Mutairi',
    'المؤسس والرئيس التنفيذي',
    'Founder & CEO',
    'طوق للعبايات',
    'Touq Abayas',
    'نروما فهموا هويتنا من أول جلسة، وقدموا لنا استراتيجية محتوى وهوية بصرية نقلت مبيعات متجرنا لمستوى مختلف تماماً... شركاء نجاح حقيقيين.',
    'Nroma understood our brand identity from day one, delivering a content and visual strategy that completely transformed our store’s sales. True success partners.',
    '',
    '',
    5,
    'ش',
    1,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'text',
    'كادي الرويشدي',
    'Kadi Al-Ruwaishedi',
    'المؤسس والرئيس التنفيذي',
    'Founder & CEO',
    'منصة تطبيق خابر للتواصل الاجتماعي',
    'Khabar Social Platform',
    'إطلاق تطبيق في سوق تنافسي يحتاج شريك فاهم سلوك المستخدم... نروما صنعوا لنا هوية بصرية وحملة إطلاق صنعت صدى غير مسبوق في المملكة.',
    'Launching in a competitive landscape requires a team that deeply grasps user behavior. Nroma crafted a visual identity and rollout campaign that made an unprecedented splash across KSA.',
    '',
    '',
    5,
    'ك',
    2,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'text',
    'عبدالعزيز',
    'Abdulaziz',
    'مدير التسويق',
    'Marketing Director',
    'مجمع عذب',
    'Athb Complex',
    'الاحترافية والالتزام بالمواعيد وسرعة التجاوب شيء استثنائي مع نروما. النتائج على الأرض والأرقام كانت أكبر برهان على جودة عملهم.',
    'The punctuality, responsiveness, and sheer professionalism were exceptional. The hard data and tangible ground results proved the value of working with Nroma.',
    '',
    '',
    5,
    'ع',
    3,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'text',
    'سارة سعود',
    'Sara Saud',
    'إدارة العلامة',
    'Brand Management',
    'قهوة فنجان',
    'Finjan Cafe',
    'نروما ما يصممون مجرد إعلانات، نروما يبنون مجتمع حول العلامة التجارية. التفاعل مع فروعنا تضاعف بشكل ملحوظ بفضل خطتهم المبتكرة.',
    'Nroma doesn''t just create ads—they cultivate a dedicated community around the brand. Engagement across our branches multiplied noticeably thanks to their inventive strategy.',
    '',
    '',
    5,
    'س',
    4,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    'audio',
    'المؤسسة والرئيسة التنفيذية',
    'Founder & CEO',
    'الكويت',
    'Kuwait',
    'لونار للأزياء',
    'Lunar Fashion',
    '',
    '',
    '/images/our%20rate/%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%D8%A9%20%D9%88%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%A9%20%D8%A7%D9%84%D8%AA%D9%86%D9%81%D9%8A%D8%B0%D9%8A%D8%A9%20%D9%84%D9%80%20%D9%84%D9%88%D9%86%D8%A7%D8%B1%20%D9%84%D9%84%D8%A3%D8%B2%D9%8A%D8%A7%D8%A1%20-%20%D8%A7%D9%84%D9%83%D9%88%D9%8A%D8%AA.mpeg',
    '0:25',
    5,
    'ل',
    5,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    'audio',
    'عزام الراجحي',
    'Azzam Al-Rajhi',
    'المؤسس والرئيس التنفيذي',
    'Founder & CEO',
    'المتنقل لغسيل السيارات',
    'Al-Mutanaqqil Car Wash',
    '',
    '',
    '/images/our%20rate/%D8%B9%D8%B2%D8%A7%D9%85%20%D8%A7%D9%84%D8%B1%D8%A7%D8%AC%D8%AD%D9%8A%20-%20%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%20%D9%88%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3%20%D8%A7%D9%84%D8%AA%D9%86%D9%81%D9%8A%D8%B0%D9%8A%20%D9%84%D9%84%D9%85%D8%AA%D9%86%D9%82%D9%84%20%D9%84%D8%BA%D8%B3%D9%8A%D9%84%20%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA.mpeg',
    '0:32',
    5,
    'ع',
    6,
    true
  ),
  (
    '00000000-0000-0000-0000-000000000007',
    'audio',
    'المدير التنفيذي وصاحب التطبيق',
    'CEO & App Founder',
    'السعودية',
    'Saudi Arabia',
    'تطبيق ذبيحتي',
    'Zabeehati App',
    '',
    '',
    '/images/our%20rate/%D8%B9%D9%85%D9%8A%D9%84%20%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%20%D8%B0%D8%A8%D9%8A%D8%AD%D8%AA%D9%8A-%20%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9-%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D8%B1%20%D8%A7%D9%84%D8%AA%D9%86%D9%81%D9%8A%D8%B0%D9%8A%20%D9%88%D8%B5%D8%A7%D8%AD%D8%A8%20%D8%A7%D9%84%D8%AA%D8%B7%D8%A8%D9%8A%D9%82.ogg',
    '0:14',
    5,
    'ذ',
    7,
    true
  )
ON CONFLICT (id) DO NOTHING;


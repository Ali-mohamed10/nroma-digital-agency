-- ============================================================
-- Nroma Agency — Brand Logos System Provisioning
-- Target: 4 Variants (AR Light, EN Light, AR Dark, EN Dark)
-- ============================================================

-- 1. Create public.brand_logos table
CREATE TABLE IF NOT EXISTS public.brand_logos (
  id text PRIMARY KEY DEFAULT 'default',
  ar_light text NOT NULL DEFAULT '/images/logo/logo-ar-light.webp',
  ar_dark text NOT NULL DEFAULT '/images/logo/logo-ar-dark.webp',
  en_light text NOT NULL DEFAULT '/images/logo/logo-en-light.webp',
  en_dark text NOT NULL DEFAULT '/images/logo/logo-en-dark.webp',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Create updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_brand_logos_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_brand_logos_updated ON public.brand_logos;
CREATE TRIGGER on_brand_logos_updated
  BEFORE UPDATE ON public.brand_logos
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_brand_logos_updated_at();

-- 3. Enable RLS
ALTER TABLE public.brand_logos ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies on public.brand_logos
DROP POLICY IF EXISTS "Public can view brand logos" ON public.brand_logos;
CREATE POLICY "Public can view brand logos"
  ON public.brand_logos
  FOR SELECT
  TO public
  USING (true);

DROP POLICY IF EXISTS "Admins can update brand logos" ON public.brand_logos;
CREATE POLICY "Admins can update brand logos"
  ON public.brand_logos
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );

-- 5. Seed default initial row
INSERT INTO public.brand_logos (id, ar_light, ar_dark, en_light, en_dark)
VALUES (
  'default',
  '/images/logo/logo-ar-light.webp',
  '/images/logo/logo-ar-dark.webp',
  '/images/logo/logo-en-light.webp',
  '/images/logo/logo-en-dark.webp'
)
ON CONFLICT (id) DO NOTHING;

-- 6. Storage Bucket: brand-assets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'brand-assets',
  'brand-assets',
  true,
  5242880,
  ARRAY['image/webp', 'image/png', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/webp', 'image/png', 'image/svg+xml'];

-- Storage bucket RLS policies
DROP POLICY IF EXISTS "Public can view brand assets" ON storage.objects;
CREATE POLICY "Public can view brand assets"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'brand-assets');

DROP POLICY IF EXISTS "Admins can upload brand assets" ON storage.objects;
CREATE POLICY "Admins can upload brand assets"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'brand-assets'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can update brand assets" ON storage.objects;
CREATE POLICY "Admins can update brand assets"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'brand-assets'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can delete brand assets" ON storage.objects;
CREATE POLICY "Admins can delete brand assets"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'brand-assets'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );


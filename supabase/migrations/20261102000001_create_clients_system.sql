-- ============================================================
-- Nroma Agency — Client Logos Management System Migration
-- ============================================================

-- 1. Create table public.clients
CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  ar_name text NOT NULL,
  logo_url text NOT NULL,
  sector_ar text NOT NULL,
  sector_en text NOT NULL,
  width integer DEFAULT 300,
  height integer DEFAULT 150,
  is_badge boolean DEFAULT false,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- 2. Enable RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public clients are viewable by everyone" ON public.clients;
DROP POLICY IF EXISTS "Admins can insert clients" ON public.clients;
DROP POLICY IF EXISTS "Admins can update clients" ON public.clients;
DROP POLICY IF EXISTS "Admins can delete clients" ON public.clients;
DROP POLICY IF EXISTS "Service role full access on clients" ON public.clients;

-- Public read access
CREATE POLICY "Public clients are viewable by everyone"
  ON public.clients FOR SELECT
  USING (true);

-- Admin mutation access
CREATE POLICY "Admins can insert clients"
  ON public.clients FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

CREATE POLICY "Admins can update clients"
  ON public.clients FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

CREATE POLICY "Admins can delete clients"
  ON public.clients FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

CREATE POLICY "Service role full access on clients"
  ON public.clients FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. Storage bucket for client-logos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'client-logos',
  'client-logos',
  true,
  5242880,
  ARRAY['image/webp', 'image/png', 'image/svg+xml', 'image/jpeg', 'image/jpg']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/webp', 'image/png', 'image/svg+xml', 'image/jpeg', 'image/jpg'];

DROP POLICY IF EXISTS "Public can view client logos" ON storage.objects;
CREATE POLICY "Public can view client logos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'client-logos');

DROP POLICY IF EXISTS "Admins can upload client logos" ON storage.objects;
CREATE POLICY "Admins can upload client logos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'client-logos' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can update client logos" ON storage.objects;
CREATE POLICY "Admins can update client logos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'client-logos' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can delete client logos" ON storage.objects;
CREATE POLICY "Admins can delete client logos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'client-logos' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin' AND profiles.status = 'active'
    )
  );


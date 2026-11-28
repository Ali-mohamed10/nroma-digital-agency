-- ============================================================
-- Nroma Agency — Projects & Case Studies System Provisioning
-- ============================================================

-- 1. Create public.projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  client_name_ar text NOT NULL,
  client_name_en text NOT NULL,
  partner_badge_ar text,
  partner_badge_en text,
  category_ar text NOT NULL,
  category_en text NOT NULL,
  headline_ar text NOT NULL,
  headline_en text NOT NULL,
  description_ar text NOT NULL,
  description_en text NOT NULL,
  problem_ar text,
  problem_en text,
  solution_ar text,
  solution_en text,
  result_ar text,
  result_en text,
  metrics jsonb NOT NULL DEFAULT '[]'::jsonb,
  services_ar jsonb NOT NULL DEFAULT '[]'::jsonb,
  services_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  image text NOT NULL,
  image_alt_ar text,
  image_alt_en text,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  year text NOT NULL DEFAULT '2026',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Create updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_project_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_project_updated ON public.projects;
CREATE TRIGGER on_project_updated
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_project_updated_at();

-- 3. Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
DROP POLICY IF EXISTS "Public can view published projects" ON public.projects;
CREATE POLICY "Public can view published projects"
  ON public.projects
  FOR SELECT
  TO public
  USING (published = true);

DROP POLICY IF EXISTS "Admins can perform all actions on projects" ON public.projects;
CREATE POLICY "Admins can perform all actions on projects"
  ON public.projects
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

-- 5. Storage Bucket: project-images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-images',
  'project-images',
  true,
  5242880,
  ARRAY['image/webp', 'image/png', 'image/jpeg']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/webp', 'image/png', 'image/jpeg'];

-- Storage bucket RLS policies
DROP POLICY IF EXISTS "Public can view project images" ON storage.objects;
CREATE POLICY "Public can view project images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "Admins can upload project images" ON storage.objects;
CREATE POLICY "Admins can upload project images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'project-images'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can update project images" ON storage.objects;
CREATE POLICY "Admins can update project images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'project-images'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );

DROP POLICY IF EXISTS "Admins can delete project images" ON storage.objects;
CREATE POLICY "Admins can delete project images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'project-images'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.status = 'active'
    )
  );


-- ============================================================
-- Migration: Add logo_star to public.brand_logos
-- Allows dynamic customization of the brand star icon in the Footer.
-- ============================================================

ALTER TABLE public.brand_logos
ADD COLUMN IF NOT EXISTS logo_star text NOT NULL DEFAULT '/images/logo/logo-star.webp';


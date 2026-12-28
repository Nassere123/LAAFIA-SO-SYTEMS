-- ==============================================================================
-- 0002 — HÉBERGEMENTS (LOGEMENTS PHYSIQUES) & MÉDIAS
-- Note : Le numéro "01" peut exister dans plusieurs établissements.
--        Toute écriture cible l'identifiant UUID stable (studios.id).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.studios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  number TEXT NOT NULL,
  name TEXT NOT NULL,
  unit_type TEXT NOT NULL DEFAULT 'Studio'
    CHECK (unit_type IN ('Chambre', 'Studio', 'Appartement', 'Suite', 'Villa')),
  description TEXT,
  capacity INTEGER NOT NULL DEFAULT 2 CHECK (capacity > 0),
  beds_summary TEXT NOT NULL DEFAULT '1 lit double',
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_hour_xof INTEGER NOT NULL DEFAULT 5000 CHECK (price_hour_xof >= 0),
  price_day_xof INTEGER NOT NULL DEFAULT 35000 CHECK (price_day_xof > 0),
  price_week_xof INTEGER NOT NULL DEFAULT 210000 CHECK (price_week_xof >= 0),
  price_month_xof INTEGER NOT NULL DEFAULT 750000 CHECK (price_month_xof >= 0),
  housekeeping_status TEXT NOT NULL DEFAULT 'clean'
    CHECK (housekeeping_status IN ('clean', 'dirty', 'in_progress', 'inspection')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (residence_id, number),
  UNIQUE (id, residence_id, organization_id),
  FOREIGN KEY (residence_id, organization_id) REFERENCES public.residences(id, organization_id) ON DELETE CASCADE
);

-- Photos séparées (publiables vs en attente)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  studio_id UUID,
  storage_bucket TEXT NOT NULL CHECK (storage_bucket IN ('public-media', 'pending-media', 'private-documents')),
  storage_path TEXT NOT NULL,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_cover BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (residence_id, organization_id) REFERENCES public.residences(id, organization_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_studios_residence ON public.studios(residence_id);
CREATE INDEX IF NOT EXISTS idx_studios_org ON public.studios(organization_id);
CREATE INDEX IF NOT EXISTS idx_media_studio ON public.media_assets(studio_id);

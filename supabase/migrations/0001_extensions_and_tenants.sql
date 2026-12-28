-- ==============================================================================
-- 0001 — EXTENSIONS, ORGANISATIONS, PROFILS, ADHÉSIONS & AFFECTATIONS PAR SITE
-- Laafia So V2 — Architecture Multi-Exploitants Isolée
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Compatibilité pour tests PostgreSQL locaux hors Supabase
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN
    CREATE SCHEMA auth;
    CREATE TABLE auth.users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE FUNCTION auth.uid() RETURNS UUID LANGUAGE sql STABLE AS $fn$
      SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::UUID;
    $fn$;
  END IF;
END $$;

-- Profils utilisateurs (séparés du rôle exercé dans une organisation)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  is_platform_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Organisations exploitantes (chaque propriétaire / hôtelier est isolé)
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Adhésions d'un utilisateur à une organisation
CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'receptionist', 'housekeeping')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, user_id)
);

-- Invitations (les employés rejoignent une organisation uniquement sur invitation)
CREATE TABLE IF NOT EXISTS public.staff_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('manager', 'receptionist', 'housekeeping')),
  token_hash TEXT NOT NULL UNIQUE,
  invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Établissements (résidences meublées, hôtels, villas)
CREATE TABLE IF NOT EXISTS public.residences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL,
  establishment_type TEXT NOT NULL DEFAULT 'Résidence meublée'
    CHECK (establishment_type IN ('Résidence meublée', 'Hôtel', 'Villa & Suites')),
  city TEXT NOT NULL,
  neighborhood TEXT,
  country TEXT NOT NULL DEFAULT 'Côte d’Ivoire',
  public_phone TEXT,
  description TEXT,
  booking_mode TEXT NOT NULL DEFAULT 'manual_approval'
    CHECK (booking_mode IN ('manual_approval', 'instant_confirm')),
  pending_hold_short_hours INTEGER NOT NULL DEFAULT 2 CHECK (pending_hold_short_hours > 0),
  pending_hold_long_hours INTEGER NOT NULL DEFAULT 24 CHECK (pending_hold_long_hours > 0),
  free_cancel_hours INTEGER NOT NULL DEFAULT 24 CHECK (free_cancel_hours >= 0),
  petty_cash_alert_xof INTEGER NOT NULL DEFAULT 50000 CHECK (petty_cash_alert_xof >= 0),
  check_in_time TEXT NOT NULL DEFAULT '14:00',
  check_out_time TEXT NOT NULL DEFAULT '12:00',
  cancellation_policy TEXT NOT NULL DEFAULT 'Annulation gratuite jusqu’à 24h avant l’arrivée sans acompte.',
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  validation_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (validation_status IN ('draft', 'pending_review', 'approved', 'rejected', 'suspended')),
  moderation_reason TEXT,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, code),
  UNIQUE (id, organization_id)
);

-- Affectations par site (délégations explicites pour Gérant)
CREATE TABLE IF NOT EXISTS public.staff_site_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.organization_members(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  can_write_operations BOOLEAN NOT NULL DEFAULT FALSE,
  can_manage_pricing BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member_id, residence_id),
  FOREIGN KEY (residence_id, organization_id) REFERENCES public.residences(id, organization_id) ON DELETE CASCADE
);

-- Journal de modération ODACE (séparé de l'audit interne d'une organisation)
CREATE TABLE IF NOT EXISTS public.platform_moderation_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'rejected', 'suspended', 'reactivated')),
  reason TEXT NOT NULL,
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Empêcher l'auto-promotion ODACE depuis une inscription publique
CREATE OR REPLACE FUNCTION public.prevent_platform_admin_self_escalation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.is_platform_admin IS DISTINCT FROM OLD.is_platform_admin THEN
    IF current_setting('app.allow_platform_admin_change', true) IS DISTINCT FROM 'on' THEN
      RAISE EXCEPTION 'Modification non autorisée du statut administrateur ODACE.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_platform_admin ON public.profiles;
CREATE TRIGGER trg_protect_platform_admin
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_platform_admin_self_escalation();

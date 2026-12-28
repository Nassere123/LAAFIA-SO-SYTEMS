-- ==============================================================================
-- 0003 — EXPLOITATION, REGISTRE UNIQUE ROOM_BLOCKS, CAISSE & AUDIT
-- ==============================================================================

-- Clients internes (cloisonnés par organisation — jamais fusionnés entre exploitants)
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  id_type TEXT CHECK (id_type IN ('CNI', 'Passeport', 'Permis', 'Autre')),
  id_number_masked TEXT, -- Jamais de numéro de pièce complet dans les logs
  nationality TEXT DEFAULT 'Ivoirienne',
  is_regular BOOLEAN NOT NULL DEFAULT FALSE,
  observations TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (id, organization_id)
);

-- Réservations (web, comptoir, téléphone, whatsapp)
CREATE TABLE IF NOT EXISTS public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  studio_id UUID NOT NULL,
  traveler_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_id UUID,
  guest_name TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guests_count INTEGER NOT NULL DEFAULT 1 CHECK (guests_count > 0),
  channel TEXT NOT NULL CHECK (channel IN ('web', 'comptoir', 'telephone', 'whatsapp')),
  check_in_expected TIMESTAMPTZ NOT NULL,
  check_out_expected TIMESTAMPTZ NOT NULL,
  duration_unit TEXT NOT NULL DEFAULT 'days' CHECK (duration_unit IN ('hours', 'days', 'weeks', 'months')),
  duration_value INTEGER NOT NULL DEFAULT 1 CHECK (duration_value > 0),
  quoted_amount_xof INTEGER NOT NULL CHECK (quoted_amount_xof >= 0),
  accepted_terms_snapshot TEXT,
  expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'checked_in', 'cancelled', 'rejected', 'expired')),
  decision_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (check_out_expected > check_in_expected),
  FOREIGN KEY (studio_id, residence_id, organization_id)
    REFERENCES public.studios(id, residence_id, organization_id) ON DELETE RESTRICT,
  FOREIGN KEY (client_id, organization_id)
    REFERENCES public.clients(id, organization_id) ON DELETE SET NULL
);

-- Séjours (check-in / check-out)
CREATE TABLE IF NOT EXISTS public.stays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  studio_id UUID NOT NULL,
  reservation_id UUID UNIQUE REFERENCES public.reservations(id) ON DELETE SET NULL,
  client_id UUID,
  guest_name TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  check_in_actual TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  check_out_expected TIMESTAMPTZ NOT NULL,
  check_out_actual TIMESTAMPTZ,
  base_amount_xof INTEGER NOT NULL CHECK (base_amount_xof >= 0),
  overtime_hours INTEGER NOT NULL DEFAULT 0 CHECK (overtime_hours >= 0),
  supplements_xof INTEGER NOT NULL DEFAULT 0 CHECK (supplements_xof >= 0),
  key_note TEXT,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'completed_with_balance')),
  debt_confirmation_reason TEXT,
  debt_confirmed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  debt_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (check_out_expected > check_in_actual),
  FOREIGN KEY (studio_id, residence_id, organization_id)
    REFERENCES public.studios(id, residence_id, organization_id) ON DELETE RESTRICT,
  FOREIGN KEY (client_id, organization_id)
    REFERENCES public.clients(id, organization_id) ON DELETE SET NULL
);

-- Registre UNIQUE des créneaux bloquants (anti double-réservation moteur PostgreSQL)
-- Début inclus, fin exclue : [start, end) => séjours contigus autorisés
CREATE TABLE IF NOT EXISTS public.room_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  studio_id UUID NOT NULL,
  block_type TEXT NOT NULL
    CHECK (block_type IN ('pending_hold', 'confirmed_reservation', 'active_stay', 'maintenance')),
  period TSTZRANGE NOT NULL,
  reservation_id UUID REFERENCES public.reservations(id) ON DELETE SET NULL,
  stay_id UUID REFERENCES public.stays(id) ON DELETE SET NULL,
  reason TEXT,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (lower_inc(period) AND NOT upper_inc(period) AND NOT isempty(period)),
  FOREIGN KEY (studio_id, residence_id, organization_id)
    REFERENCES public.studios(id, residence_id, organization_id) ON DELETE CASCADE,
  CONSTRAINT no_overlapping_active_blocks
    EXCLUDE USING gist (studio_id WITH =, period WITH &&)
    WHERE (is_active = TRUE)
);

-- Séquence unique pour les reçus internes
CREATE SEQUENCE IF NOT EXISTS public.receipt_seq START 1;

-- Versements & reçus (idempotence contre les doubles clics)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  reservation_id UUID REFERENCES public.reservations(id) ON DELETE SET NULL,
  stay_id UUID REFERENCES public.stays(id) ON DELETE SET NULL,
  receipt_number TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  amount_xof INTEGER NOT NULL CHECK (amount_xof > 0),
  payment_method TEXT NOT NULL
    CHECK (payment_method IN ('especes', 'carte', 'wave', 'orange_money', 'mtn_money', 'moov_money')),
  payment_type TEXT NOT NULL
    CHECK (payment_type IN ('acompte', 'solde', 'total', 'supplement', 'correction')),
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'voided', 'refunded')),
  note TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (reservation_id IS NOT NULL OR stay_id IS NOT NULL),
  FOREIGN KEY (residence_id, organization_id)
    REFERENCES public.residences(id, organization_id) ON DELETE CASCADE
);

-- Tâches de ménage (note transmise au départ, bloque la remise de clé suivante)
CREATE TABLE IF NOT EXISTS public.housekeeping_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  studio_id UUID NOT NULL,
  stay_id UUID REFERENCES public.stays(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'dirty'
    CHECK (status IN ('dirty', 'in_progress', 'inspection', 'clean')),
  notes TEXT,
  validated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (studio_id, residence_id, organization_id)
    REFERENCES public.studios(id, residence_id, organization_id) ON DELETE CASCADE
);

-- Dépenses (distinction petite caisse vs dépenses responsables)
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('produits_entretien', 'achats_divers', 'reparations', 'factures', 'salaires')),
  title TEXT NOT NULL,
  amount_xof INTEGER NOT NULL CHECK (amount_xof > 0),
  payment_method TEXT NOT NULL
    CHECK (payment_method IN ('especes', 'carte', 'wave', 'orange_money', 'mtn_money', 'moov_money', 'virement')),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  receipt_ref TEXT,
  attachment_path TEXT,
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (residence_id, organization_id)
    REFERENCES public.residences(id, organization_id) ON DELETE CASCADE
);

-- Visiteurs externes (rattachés au site et au séjour actif)
CREATE TABLE IF NOT EXISTS public.visitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID NOT NULL,
  stay_id UUID REFERENCES public.stays(id) ON DELETE SET NULL,
  studio_id UUID,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  entry_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exit_time TIMESTAMPTZ,
  notes TEXT,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (residence_id, organization_id)
    REFERENCES public.residences(id, organization_id) ON DELETE CASCADE
);

-- Journal d'audit interne (sans secrets ni numéros de pièce complets)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  residence_id UUID REFERENCES public.residences(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blocks_studio ON public.room_blocks(studio_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_res_traveler ON public.reservations(traveler_user_id);
CREATE INDEX IF NOT EXISTS idx_res_residence ON public.reservations(residence_id);
CREATE INDEX IF NOT EXISTS idx_payments_res ON public.payments(reservation_id);
CREATE INDEX IF NOT EXISTS idx_payments_stay ON public.payments(stay_id);

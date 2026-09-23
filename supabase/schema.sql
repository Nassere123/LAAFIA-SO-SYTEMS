-- ==============================================================================
-- SCHEMA SUPABASE / POSTGRESQL — GESTION MULTI-RÉSIDENCES & STUDIOS ILLIMITÉS
-- Architecture SaaS Commercialisable
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLE DES RÉSIDENCES (MULTI-SITES)
CREATE TABLE IF NOT EXISTS public.residences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,            -- 'Résidence Cocody — Maison Lagune'
    code VARCHAR(20) NOT NULL UNIQUE,      -- 'COC', 'MAR', 'ASS'
    city VARCHAR(100) NOT NULL,            -- 'Abidjan', 'Assinie'
    neighborhood VARCHAR(100),             -- 'Cocody Danga', 'Marcory Résidentiel'
    country VARCHAR(80) DEFAULT 'Côte d’Ivoire',
    manager_name VARCHAR(150) DEFAULT 'M. Adama Koné',
    phone VARCHAR(30),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABLE DES STUDIOS (NOMBRE ILLIMITÉ PAR RÉSIDENCE)
CREATE TABLE IF NOT EXISTS public.studios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
    number VARCHAR(20) NOT NULL,           -- '01', '02', '101', 'Villa 1', etc.
    name VARCHAR(120) NOT NULL,            -- 'Studio 01', 'Suite Sable d’Or'
    type VARCHAR(60) DEFAULT 'Standard',   -- 'Standard', 'Deluxe', 'Suite Executive'
    description TEXT DEFAULT 'Studio meublé tout confort, climatisation, wifi, kitchenette équipée, TV satellite',
    price_hour INTEGER DEFAULT 5000,       -- Tarif horaire en FCFA
    price_day INTEGER DEFAULT 35000,       -- Tarif journalier en FCFA
    price_week INTEGER DEFAULT 210000,     -- Tarif hebdomadaire en FCFA
    price_month INTEGER DEFAULT 750000,    -- Tarif mensuel en FCFA
    status VARCHAR(30) NOT NULL DEFAULT 'available' 
        CHECK (status IN ('available', 'occupied', 'reserved', 'cleaning', 'maintenance')),
    current_guest VARCHAR(150),
    current_stay_id UUID,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_studio_per_residence UNIQUE (residence_id, number)
);

-- 4. TABLE DES CLIENTS
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(100),
    id_type VARCHAR(30) NOT NULL DEFAULT 'CNI' CHECK (id_type IN ('CNI', 'Passeport', 'Permis', 'Autre')),
    id_number VARCHAR(100) NOT NULL,
    nationality VARCHAR(80) DEFAULT 'Ivoirienne',
    is_regular BOOLEAN DEFAULT FALSE,
    observations TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABLE DES SÉJOURS (CHECK-IN / CHECK-OUT)
CREATE TABLE IF NOT EXISTS public.stays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    studio_id UUID REFERENCES public.studios(id) ON DELETE RESTRICT,
    studio_number VARCHAR(20) NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    client_phone VARCHAR(30) NOT NULL,
    check_in_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    check_out_expected TIMESTAMPTZ NOT NULL,
    check_out_actual TIMESTAMPTZ,
    duration_type VARCHAR(20) NOT NULL DEFAULT 'days' CHECK (duration_type IN ('hours', 'days', 'weeks', 'months')),
    duration_value INTEGER NOT NULL DEFAULT 1,
    initial_amount INTEGER NOT NULL DEFAULT 0,
    overtime_hours INTEGER DEFAULT 0,
    overtime_amount INTEGER DEFAULT 0,
    total_amount INTEGER NOT NULL DEFAULT 0,
    amount_paid INTEGER NOT NULL DEFAULT 0,
    balance_due INTEGER NOT NULL DEFAULT 0,
    key_handed_over VARCHAR(255),
    receptionist_name VARCHAR(100) NOT NULL DEFAULT 'Mariam A.',
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'overdue')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABLE DES RÉSERVATIONS
CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    client_name VARCHAR(150) NOT NULL,
    client_phone VARCHAR(30) NOT NULL,
    studio_number VARCHAR(20) NOT NULL,
    check_in_expected TIMESTAMPTZ NOT NULL,
    duration_type VARCHAR(20) NOT NULL DEFAULT 'days' CHECK (duration_type IN ('hours', 'days', 'weeks', 'months')),
    duration_value INTEGER NOT NULL DEFAULT 1,
    estimated_amount INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'pending', 'cancelled', 'completed')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABLE DES PAIEMENTS (CAISSE DÉCLARATIVE & REÇUS)
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    stay_id UUID REFERENCES public.stays(id) ON DELETE SET NULL,
    client_name VARCHAR(150) NOT NULL,
    studio_number VARCHAR(20) NOT NULL,
    amount INTEGER NOT NULL CHECK (amount > 0),
    balance_after INTEGER NOT NULL DEFAULT 0,
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('wave', 'orange_money', 'mtn_money', 'moov_money', 'especes', 'carte')),
    payment_type VARCHAR(30) NOT NULL DEFAULT 'total' CHECK (payment_type IN ('acompte', 'solde', 'total', 'supplement')),
    recorded_by VARCHAR(100) NOT NULL DEFAULT 'Mariam A.',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABLE DES DÉPENSES D'EXPLOITATION (CHARGES)
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
    title VARCHAR(250) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('salaires', 'produits_entretien', 'reparations', 'factures', 'achats_divers')),
    amount INTEGER NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(30) DEFAULT 'especes' CHECK (payment_method IN ('especes', 'wave', 'orange_money', 'mtn_money', 'moov_money', 'carte', 'virement')),
    recorded_by VARCHAR(100) DEFAULT 'Mariam A.',
    expense_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABLE DES VISITEURS (REGISTRE SÉCURITÉ)
CREATE TABLE IF NOT EXISTS public.visitors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID NOT NULL REFERENCES public.residences(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    client_visited VARCHAR(150) NOT NULL,
    studio_number VARCHAR(20) NOT NULL,
    entry_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    exit_time TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'parti')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. TABLE DES JOURNAUX D'AUDIT (TRAÇABILITÉ GLOBALE)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    residence_id UUID REFERENCES public.residences(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100),
    details TEXT,
    performed_by VARCHAR(100) NOT NULL DEFAULT 'Mariam A.',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEX D'OPTIMISATION MULTI-SITES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_studios_residence ON public.studios(residence_id);
CREATE INDEX IF NOT EXISTS idx_stays_residence ON public.stays(residence_id);
CREATE INDEX IF NOT EXISTS idx_reservations_residence ON public.reservations(residence_id);
CREATE INDEX IF NOT EXISTS idx_payments_residence ON public.payments(residence_id);
CREATE INDEX IF NOT EXISTS idx_expenses_residence ON public.expenses(residence_id);
CREATE INDEX IF NOT EXISTS idx_visitors_residence ON public.visitors(residence_id);
CREATE INDEX IF NOT EXISTS idx_audit_residence ON public.audit_logs(residence_id);

-- RLS (ROW LEVEL SECURITY)
ALTER TABLE public.residences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select on residences" ON public.residences FOR SELECT USING (true);
CREATE POLICY "Allow all operations for staff on residences" ON public.residences FOR ALL USING (true);
CREATE POLICY "Allow all operations for staff on studios" ON public.studios FOR ALL USING (true);
CREATE POLICY "Allow all operations on clients" ON public.clients FOR ALL USING (true);
CREATE POLICY "Allow all operations on stays" ON public.stays FOR ALL USING (true);
CREATE POLICY "Allow all operations on reservations" ON public.reservations FOR ALL USING (true);
CREATE POLICY "Allow all operations on payments" ON public.payments FOR ALL USING (true);
CREATE POLICY "Allow all operations on expenses" ON public.expenses FOR ALL USING (true);
CREATE POLICY "Allow all operations on visitors" ON public.visitors FOR ALL USING (true);
CREATE POLICY "Allow all operations on audit_logs" ON public.audit_logs FOR ALL USING (true);

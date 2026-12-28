-- ==============================================================================
-- 0004 — FONCTIONS D'ACCÈS, RLS STRICT PAR OPÉRATION & PROJECTION PUBLIQUE
-- Zéro politique USING (true) sur des données privées.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT is_platform_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_owner(target_org UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_members m
    WHERE m.organization_id = target_org
      AND m.user_id = auth.uid()
      AND m.role = 'owner'
      AND m.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_active_org_membership(target_org UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_members m
    WHERE m.organization_id = target_org
      AND m.user_id = auth.uid()
      AND m.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_residence(target_res UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.residences r
    JOIN public.organization_members m ON m.organization_id = r.organization_id
    WHERE r.id = target_res
      AND m.user_id = auth.uid()
      AND m.status = 'active'
      AND (
        m.role = 'owner'
        OR EXISTS (
          SELECT 1 FROM public.staff_site_assignments a
          WHERE a.member_id = m.id AND a.residence_id = r.id
        )
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.can_write_residence_ops(target_res UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.residences r
    JOIN public.organization_members m ON m.organization_id = r.organization_id
    LEFT JOIN public.staff_site_assignments a ON a.member_id = m.id AND a.residence_id = r.id
    WHERE r.id = target_res
      AND m.user_id = auth.uid()
      AND m.status = 'active'
      AND (
        m.role = 'owner'
        OR (m.role = 'receptionist' AND a.id IS NOT NULL)
        OR (m.role = 'manager' AND a.can_write_operations = TRUE)
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_pricing(target_res UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.residences r
    JOIN public.organization_members m ON m.organization_id = r.organization_id
    LEFT JOIN public.staff_site_assignments a ON a.member_id = m.id AND a.residence_id = r.id
    WHERE r.id = target_res
      AND m.user_id = auth.uid()
      AND m.status = 'active'
      AND (
        m.role = 'owner'
        OR (m.role = 'manager' AND a.can_manage_pricing = TRUE)
      )
  );
$$;

-- Activation RLS sur toutes les tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_site_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.residences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.housekeeping_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_moderation_events ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY profiles_self_select ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_platform_admin());
CREATE POLICY profiles_self_update ON public.profiles FOR UPDATE
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- ORGANIZATIONS
CREATE POLICY orgs_member_select ON public.organizations FOR SELECT
  USING (public.has_active_org_membership(id) OR public.is_platform_admin());
CREATE POLICY orgs_owner_update ON public.organizations FOR UPDATE
  USING (public.is_org_owner(id)) WITH CHECK (public.is_org_owner(id));

-- RESIDENCES
CREATE POLICY residences_select ON public.residences FOR SELECT
  USING (
    public.can_access_residence(id)
    OR public.is_platform_admin()
    OR (validation_status = 'approved' AND is_archived = FALSE)
  );
CREATE POLICY residences_insert ON public.residences FOR INSERT
  WITH CHECK (public.is_org_owner(organization_id) AND validation_status = 'draft');
CREATE POLICY residences_update ON public.residences FOR UPDATE
  USING (public.is_org_owner(organization_id) OR public.is_platform_admin())
  WITH CHECK (
    public.is_platform_admin()
    OR (public.is_org_owner(organization_id) AND validation_status IN ('draft', 'pending_review'))
  );

-- STUDIOS (un gérant lecture seule ne peut PAS modifier les tarifs !)
CREATE POLICY studios_select ON public.studios FOR SELECT
  USING (
    public.can_access_residence(residence_id)
    OR (
      is_published = TRUE AND is_archived = FALSE
      AND EXISTS (
        SELECT 1 FROM public.residences r
        JOIN public.organizations o ON o.id = r.organization_id
        WHERE r.id = studios.residence_id
          AND r.validation_status = 'approved'
          AND r.is_archived = FALSE
          AND o.status = 'active'
      )
    )
  );
CREATE POLICY studios_insert ON public.studios FOR INSERT
  WITH CHECK (public.can_manage_pricing(residence_id));
CREATE POLICY studios_update ON public.studios FOR UPDATE
  USING (public.can_manage_pricing(residence_id))
  WITH CHECK (public.can_manage_pricing(residence_id));

-- CLIENTS (strictement isolés par organisation)
CREATE POLICY clients_select ON public.clients FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.organization_id = clients.organization_id
        AND m.user_id = auth.uid()
        AND m.status = 'active'
        AND m.role IN ('owner', 'manager', 'receptionist')
    )
  );
CREATE POLICY clients_insert ON public.clients FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.organization_id = clients.organization_id
        AND m.user_id = auth.uid()
        AND m.status = 'active'
        AND m.role IN ('owner', 'receptionist')
    )
  );

-- RESERVATIONS (voyageur voit les siennes ; staff voit ses sites autorisés)
CREATE POLICY reservations_select ON public.reservations FOR SELECT
  USING (
    traveler_user_id = auth.uid()
    OR public.can_access_residence(residence_id)
  );
CREATE POLICY reservations_write ON public.reservations FOR INSERT
  WITH CHECK (public.can_write_residence_ops(residence_id));
CREATE POLICY reservations_update ON public.reservations FOR UPDATE
  USING (public.can_write_residence_ops(residence_id))
  WITH CHECK (public.can_write_residence_ops(residence_id));

-- STAYS, ROOM_BLOCKS, PAYMENTS, VISITORS
CREATE POLICY stays_select ON public.stays FOR SELECT
  USING (public.can_access_residence(residence_id));
CREATE POLICY blocks_select ON public.room_blocks FOR SELECT
  USING (public.can_access_residence(residence_id));
CREATE POLICY payments_select ON public.payments FOR SELECT
  USING (
    public.can_access_residence(residence_id)
    OR EXISTS (
      SELECT 1 FROM public.reservations r
      WHERE r.id = payments.reservation_id AND r.traveler_user_id = auth.uid()
    )
  );
CREATE POLICY visitors_select ON public.visitors FOR SELECT
  USING (public.can_access_residence(residence_id));

-- EXPENSES (réceptionniste limité STRICTEMENT à la petite caisse)
CREATE POLICY expenses_select ON public.expenses FOR SELECT
  USING (
    public.is_org_owner(organization_id)
    OR (
      public.can_access_residence(residence_id)
      AND (
        EXISTS (
          SELECT 1 FROM public.organization_members m
          WHERE m.organization_id = expenses.organization_id
            AND m.user_id = auth.uid()
            AND m.status = 'active'
            AND m.role = 'manager'
        )
        OR category IN ('produits_entretien', 'achats_divers')
      )
    )
  );
CREATE POLICY expenses_insert ON public.expenses FOR INSERT
  WITH CHECK (
    public.is_org_owner(organization_id)
    OR (
      public.can_write_residence_ops(residence_id)
      AND category IN ('produits_entretien', 'achats_divers')
    )
  );

-- HOUSEKEEPING (accessible au personnel d'entretien sans exposer les finances)
CREATE POLICY housekeeping_select ON public.housekeeping_tasks FOR SELECT
  USING (public.can_access_residence(residence_id));
CREATE POLICY housekeeping_update ON public.housekeeping_tasks FOR UPDATE
  USING (public.can_access_residence(residence_id))
  WITH CHECK (public.can_access_residence(residence_id));

-- AUDIT & MODERATION ODACE
CREATE POLICY audit_select ON public.audit_logs FOR SELECT
  USING (
    public.is_platform_admin()
    OR (organization_id IS NOT NULL AND public.has_active_org_membership(organization_id))
  );
CREATE POLICY moderation_select ON public.platform_moderation_events FOR SELECT
  USING (public.is_platform_admin() OR public.can_access_residence(residence_id));
CREATE POLICY moderation_insert ON public.platform_moderation_events FOR INSERT
  WITH CHECK (public.is_platform_admin());

-- Projection publique sécurisée (AUCUN client, AUCUNE caisse, AUCUNE note interne)
CREATE OR REPLACE VIEW public.public_listings AS
SELECT
  s.id AS studio_id,
  s.name AS studio_name,
  s.unit_type,
  s.capacity,
  s.beds_summary,
  s.amenities AS unit_amenities,
  s.price_day_xof,
  r.id AS residence_id,
  r.slug AS residence_slug,
  r.name AS residence_name,
  r.establishment_type,
  r.city,
  r.neighborhood,
  r.check_in_time,
  r.check_out_time,
  r.booking_mode,
  r.cancellation_policy
FROM public.studios s
JOIN public.residences r ON r.id = s.residence_id
JOIN public.organizations o ON o.id = r.organization_id
WHERE o.status = 'active'
  AND r.validation_status = 'approved'
  AND r.is_archived = FALSE
  AND s.is_published = TRUE
  AND s.is_archived = FALSE;

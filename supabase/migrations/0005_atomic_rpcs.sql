-- ==============================================================================
-- 0005 — FONCTIONS TRANSACTIONNELLES ATOMIQUES (DISPOS, PAIEMENTS, DÉPART)
-- Garantit zéro double-attribution même sous requêtes réellement simultanées.
-- ==============================================================================

-- 1. Expiration atomique des options échues (appelable par cron ou avant toute attribution)
CREATE OR REPLACE FUNCTION public.expire_stale_holds(p_now TIMESTAMPTZ DEFAULT NOW())
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_count INTEGER := 0;
BEGIN
  WITH expired_blocks AS (
    UPDATE public.room_blocks
    SET is_active = FALSE
    WHERE is_active = TRUE
      AND block_type = 'pending_hold'
      AND expires_at IS NOT NULL
      AND expires_at <= p_now
    RETURNING reservation_id
  )
  UPDATE public.reservations r
  SET status = 'expired',
      decision_reason = 'Option expirée automatiquement avant confirmation.',
      updated_at = p_now
  WHERE r.id IN (SELECT reservation_id FROM expired_blocks WHERE reservation_id IS NOT NULL)
    AND r.status = 'pending';

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- 2. Création atomique d'une réservation + blocage room_blocks
CREATE OR REPLACE FUNCTION public.create_reservation_atomic(
  p_studio_id UUID,
  p_check_in TIMESTAMPTZ,
  p_check_out TIMESTAMPTZ,
  p_guests_count INTEGER,
  p_channel TEXT,
  p_guest_name TEXT,
  p_guest_phone TEXT,
  p_traveler_user_id UUID DEFAULT NULL,
  p_now TIMESTAMPTZ DEFAULT NOW()
) RETURNS public.reservations LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_studio public.studios%ROWTYPE;
  v_res public.residences%ROWTYPE;
  v_org public.organizations%ROWTYPE;
  v_nights INTEGER;
  v_amount INTEGER;
  v_status TEXT;
  v_block_type TEXT;
  v_expires TIMESTAMPTZ;
  v_hours_until NUMERIC;
  v_created public.reservations%ROWTYPE;
  v_ref TEXT;
BEGIN
  IF p_check_out <= p_check_in THEN
    RAISE EXCEPTION 'La date de départ doit être postérieure à la date d’arrivée.';
  END IF;

  -- Libère d'abord les options expirées
  PERFORM public.expire_stale_holds(p_now);

  SELECT * INTO v_studio FROM public.studios WHERE id = p_studio_id AND is_archived = FALSE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Hébergement introuvable ou archivé.';
  END IF;

  SELECT * INTO v_res FROM public.residences WHERE id = v_studio.residence_id AND is_archived = FALSE;
  SELECT * INTO v_org FROM public.organizations WHERE id = v_res.organization_id;

  IF p_channel = 'web' THEN
    IF v_org.status <> 'active' OR v_res.validation_status <> 'approved' OR NOT v_studio.is_published THEN
      RAISE EXCEPTION 'Cet hébergement n’est pas ouvert à la réservation en ligne.';
    END IF;
  END IF;

  IF p_guests_count > v_studio.capacity THEN
    RAISE EXCEPTION 'Capacité maximale dépassée (% voyageur(s) max).', v_studio.capacity;
  END IF;

  v_nights := GREATEST(1, (p_check_out::DATE - p_check_in::DATE));
  v_amount := v_studio.price_day_xof * v_nights;

  IF p_channel = 'web' AND v_res.booking_mode = 'manual_approval' THEN
    v_status := 'pending';
    v_block_type := 'pending_hold';
    v_hours_until := EXTRACT(EPOCH FROM (p_check_in - p_now)) / 3600.0;
    IF v_hours_until < 48 THEN
      v_expires := LEAST(p_check_in, p_now + make_interval(hours => v_res.pending_hold_short_hours));
    ELSE
      v_expires := LEAST(p_check_in, p_now + make_interval(hours => v_res.pending_hold_long_hours));
    END IF;
  ELSE
    v_status := 'confirmed';
    v_block_type := 'confirmed_reservation';
    v_expires := NULL;
  END IF;

  v_ref := 'LFS-' || to_char(p_now, 'YYYY') || '-' || lpad((floor(random() * 900000) + 100000)::TEXT, 6, '0');

  INSERT INTO public.reservations (
    reference_code, organization_id, residence_id, studio_id, traveler_user_id,
    guest_name, guest_phone, guests_count, channel,
    check_in_expected, check_out_expected, duration_unit, duration_value,
    quoted_amount_xof, accepted_terms_snapshot, expires_at, status
  ) VALUES (
    v_ref, v_res.organization_id, v_res.id, v_studio.id, p_traveler_user_id,
    p_guest_name, p_guest_phone, p_guests_count, p_channel,
    p_check_in, p_check_out, 'days', v_nights,
    v_amount, v_res.cancellation_policy, v_expires, v_status
  ) RETURNING * INTO v_created;

  -- Contrainte EXCLUDE USING gist garantit l'unicité atomique
  INSERT INTO public.room_blocks (
    organization_id, residence_id, studio_id, block_type, period,
    reservation_id, expires_at, is_active
  ) VALUES (
    v_res.organization_id, v_res.id, v_studio.id, v_block_type,
    tstzrange(p_check_in, p_check_out, '[)'),
    v_created.id, v_expires, TRUE
  );

  RETURN v_created;
EXCEPTION
  WHEN exclusion_violation THEN
    RAISE EXCEPTION 'CONFLICT_UNAVAILABLE: Ce créneau n’est plus disponible pour ce logement.'
      USING ERRCODE = '23P01';
END;
$$;

-- 3. Enregistrement idempotent d'un paiement (double clic = aucun doublon)
CREATE OR REPLACE FUNCTION public.record_payment_idempotent(
  p_idempotency_key TEXT,
  p_amount_xof INTEGER,
  p_payment_method TEXT,
  p_payment_type TEXT,
  p_reservation_id UUID DEFAULT NULL,
  p_stay_id UUID DEFAULT NULL,
  p_note TEXT DEFAULT NULL,
  p_actor_user_id UUID DEFAULT NULL
) RETURNS public.payments LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_existing public.payments%ROWTYPE;
  v_org_id UUID;
  v_res_id UUID;
  v_receipt TEXT;
  v_created public.payments%ROWTYPE;
BEGIN
  SELECT * INTO v_existing FROM public.payments WHERE idempotency_key = p_idempotency_key;
  IF FOUND THEN
    RETURN v_existing;
  END IF;

  IF p_stay_id IS NOT NULL THEN
    SELECT organization_id, residence_id INTO v_org_id, v_res_id
    FROM public.stays WHERE id = p_stay_id;
  ELSIF p_reservation_id IS NOT NULL THEN
    SELECT organization_id, residence_id INTO v_org_id, v_res_id
    FROM public.reservations WHERE id = p_reservation_id;
  ELSE
    RAISE EXCEPTION 'Un paiement doit être rattaché à une réservation ou un séjour.';
  END IF;

  v_receipt := 'REC-' || to_char(NOW(), 'YYYYMMDD') || '-' || lpad(nextval('public.receipt_seq')::TEXT, 5, '0');

  INSERT INTO public.payments (
    organization_id, residence_id, reservation_id, stay_id,
    receipt_number, idempotency_key, amount_xof, payment_method,
    payment_type, note, recorded_by
  ) VALUES (
    v_org_id, v_res_id, p_reservation_id, p_stay_id,
    v_receipt, p_idempotency_key, p_amount_xof, p_payment_method,
    p_payment_type, p_note, p_actor_user_id
  ) RETURNING * INTO v_created;

  INSERT INTO public.audit_logs (organization_id, residence_id, actor_user_id, action, entity_type, entity_id, details)
  VALUES (v_org_id, v_res_id, p_actor_user_id, 'PAYMENT_RECORDED', 'PAYMENT', v_created.id::TEXT,
    'Reçu ' || v_receipt || ' — ' || p_amount_xof || ' FCFA (' || p_payment_method || ')');

  RETURN v_created;
END;
$$;

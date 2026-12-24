-- ==============================================================================
-- SEED DE RECETTE REPRODUCTIBLE — LAAFIA SO V2 (DONNÉES FICTIVES UNIQUEMENT)
-- Scénario : A (Cocody + Marcory, Studio 01 chacun), B (Grand-Bassam, Chambre 01),
--            Voyageur, Réception Cocody, Gérant lecture seule, Membre désactivé,
--            Admin ODACE.
-- ==============================================================================

INSERT INTO auth.users (id, email) VALUES
  ('11111111-1111-1111-1111-111111111111', 'owner-a@exemple.ci'),
  ('22222222-2222-2222-2222-222222222222', 'owner-b@exemple.ci'),
  ('33333333-3333-3333-3333-333333333333', 'reception-cocody@exemple.ci'),
  ('44444444-4444-4444-4444-444444444444', 'manager-readonly@exemple.ci'),
  ('55555555-5555-5555-5555-555555555555', 'disabled-member@exemple.ci'),
  ('66666666-6666-6666-6666-666666666666', 'voyageur@exemple.ci'),
  ('77777777-7777-7777-7777-777777777777', 'odace-admin@exemple.ci')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, full_name, phone, is_platform_admin) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Résidencière A (Propriétaire)', '0707000001', FALSE),
  ('22222222-2222-2222-2222-222222222222', 'Hôtelier B (Grand-Bassam)', '0707000002', FALSE),
  ('33333333-3333-3333-3333-333333333333', 'Mariam Réception Cocody', '0707000003', FALSE),
  ('44444444-4444-4444-4444-444444444444', 'Adama Gérant Lecture', '0707000004', FALSE),
  ('55555555-5555-5555-5555-555555555555', 'Ancien Employé Désactivé', '0707000005', FALSE),
  ('66666666-6666-6666-6666-666666666666', 'Koffi Yao (Voyageur)', '0707000006', FALSE),
  ('77777777-7777-7777-7777-777777777777', 'Admin Plateforme ODACE', '0100000000', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.organizations (id, name, slug, status, created_by) VALUES
  ('aaaa0000-0000-0000-0000-000000000001', 'Résidences Groupe A', 'groupe-a', 'active', '11111111-1111-1111-1111-111111111111'),
  ('bbbb0000-0000-0000-0000-000000000002', 'Hôtel Océan Grand-Bassam', 'hotel-ocean-b', 'active', '22222222-2222-2222-2222-222222222222')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.organization_members (id, organization_id, user_id, role, status) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'aaaa0000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'owner', 'active'),
  ('a0000000-0000-0000-0000-000000000002', 'aaaa0000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'receptionist', 'active'),
  ('a0000000-0000-0000-0000-000000000003', 'aaaa0000-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444', 'manager', 'active'),
  ('a0000000-0000-0000-0000-000000000004', 'aaaa0000-0000-0000-0000-000000000001', '55555555-5555-5555-5555-555555555555', 'receptionist', 'disabled'),
  ('b0000000-0000-0000-0000-000000000001', 'bbbb0000-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'owner', 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.residences (id, organization_id, name, slug, code, establishment_type, city, neighborhood, booking_mode, validation_status) VALUES
  ('10000000-0000-0000-0000-000000000001', 'aaaa0000-0000-0000-0000-000000000001', 'Résidence Cocody — Laafia So', 'cocody-laafia-so', 'COC', 'Résidence meublée', 'Abidjan', 'Cocody Danga', 'manual_approval', 'approved'),
  ('10000000-0000-0000-0000-000000000002', 'aaaa0000-0000-0000-0000-000000000001', 'Résidence Marcory — Les Palmiers', 'marcory-palmiers', 'MAR', 'Résidence meublée', 'Abidjan', 'Marcory Résidentiel', 'instant_confirm', 'approved'),
  ('20000000-0000-0000-0000-000000000001', 'bbbb0000-0000-0000-0000-000000000002', 'Hôtel Océan Grand-Bassam', 'hotel-ocean-bassam', 'BAS', 'Hôtel', 'Grand-Bassam', 'Quartier France', 'manual_approval', 'approved')
ON CONFLICT (id) DO NOTHING;

-- Affectations : réception & ancien employé uniquement sur Cocody, gérant sur Cocody & Marcory en lecture seule
INSERT INTO public.staff_site_assignments (organization_id, member_id, residence_id, can_write_operations, can_manage_pricing) VALUES
  ('aaaa0000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', TRUE, FALSE),
  ('aaaa0000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', FALSE, FALSE),
  ('aaaa0000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', FALSE, FALSE),
  ('aaaa0000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', TRUE, FALSE)
ON CONFLICT (member_id, residence_id) DO NOTHING;

-- Trois logements "01" distincts (un par établissement)
INSERT INTO public.studios (id, organization_id, residence_id, number, name, unit_type, capacity, price_day_xof, price_hour_xof, is_published) VALUES
  ('s1000000-0000-0000-0000-000000000001', 'aaaa0000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '01', 'Studio 01 — Lagune', 'Studio', 2, 45000, 6000, TRUE),
  ('s1000000-0000-0000-0000-000000000002', 'aaaa0000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '01', 'Studio 01 — Palmier Vert', 'Studio', 2, 30000, 4000, TRUE),
  ('s2000000-0000-0000-0000-000000000001', 'bbbb0000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', '01', 'Chambre 01 — Vue Océan', 'Chambre', 2, 55000, 8000, TRUE)
ON CONFLICT (id) DO NOTHING;

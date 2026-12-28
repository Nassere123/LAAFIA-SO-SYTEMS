# Plan d’Évolution Produit & Architecture — Laafia So

**Mode :** `CADRAGE` (plan d’exécution validable avant tout développement)  
**Date :** 24 décembre 2026  
**Dépôt :** `LAAFIA-SO-SYTEMS` (branche `main`, état local Hotella × The Royal préservé)  
**Sources de référence :** `Prompt_Antigravity_Laafia_So.md`, `ETAT_DES_LIEUX_PROJET.md`, `PERSONNALISATION.md`, `doc/CONTEXTE_PROJET.md`.

> **Distinction de périmètre (historique vs plateforme) :**  
> Le périmètre contractuel d’origine (`doc/CONTEXTE_PROJET.md`, `doc/CAHIER DES CHARGES RESIDENCE.pdf`) concernait l’exploitation interne d’une résidence unique de **8 studios à Cocody**. Ce cas simple reste intégralement supporté (une organisation avec un seul établissement et des hébergements éventuellement non publiés en ligne). La présente feuille de route formalise l’**extension produit** vers une plateforme ivoirienne complète mêlant **place de marché de réservation directe** et **PMS hôtelier multi-exploitants commercialisable**, sans réécrire les documents contractuels d’origine ni repartir de zéro.

---

## 1. Reformulation simple de l’objectif & parcours clés

### L’ambition en une phrase
Transformer **Laafia So** en une plateforme unique pour la Côte d’Ivoire qui réunit :
1. **Un logiciel de gestion hôtelière (PMS) multi-exploitants**, où chaque propriétaire de résidences ou hôtelier gère ses établissements, équipes, chambres/studios, ménage, visiteurs et caisse en FCFA en toute confidentialité ;
2. **Une place de marché de réservation directe**, où les voyageurs comparent les offres validées et publiées et réservent en ligne sur **le même inventaire temps réel** que la réception (zéro double saisie, zéro double attribution).

**Règle d’or du produit :** *un logement physique possède un seul calendrier de créneaux bloquants, partagé de manière atomique entre le site web, le téléphone, WhatsApp et le comptoir.*

### Parcours type d’un hôtelier / propriétaire de résidences
1. **Inscription & structuration** : une résidencière crée son compte professionnel, crée son organisation et déclare ses deux sites (**Cocody** et **Marcory**), chacun ayant un **Studio 01** (strictement distincts par identifiant interne). Un hôtelier indépendant crée de son côté un **Hôtel à Grand-Bassam** avec sa **Chambre 01**, sans jamais voir ni partager de données avec la résidencière.
2. **Validation & publication** : l’administrateur plateforme **ODACE** valide l’établissement. La résidencière ajoute photos, capacité, équipements, conditions et tarif (`45 000 FCFA / nuit`) puis publie uniquement les logements qu’elle souhaite vendre en ligne (les autres restent exploitables au comptoir uniquement).
3. **Exploitation unifiée** : quand une demande en ligne arrive pour le Studio 01 de Cocody (du 10 au 12 janvier 2027, 2 nuits = `90 000 FCFA`), le créneau est immédiatement protégé dans son tableau de bord et son planning. Elle confirme la demande, enregistre un acompte réel de `40 000 FCFA` (le solde de `50 000 FCFA` se met à jour partout), puis à l’arrivée lance le **Check-in pré-rempli**, remet la clé, clôture au **Check-out** avec reçu et note de ménage. Le logement passe en **Ménage** : une nouvelle réservation le 12 reste possible sur des horaires compatibles, mais la remise de clé reste bloquée tant que le ménage n’est pas validé.

### Parcours type d’un voyageur
1. **Recherche libre sans compte** : dès la page d’accueil `/`, le voyageur recherche par ville/commune (ex. Cocody), dates (du 10 au 12), nombre de personnes (2) et budget, et filtre par type (hôtel, résidence, studio, appartement, villa) et équipements.
2. **Consultation transparente** : il ouvre la fiche du Studio 01 de Cocody, consulte la galerie, les équipements, les horaires, les conditions d’annulation et le calcul détaillé (`2 nuits × 45 000 FCFA = 90 000 FCFA`) sans aucune fuite d’information interne.
3. **Réservation & suivi** : au moment de réserver, il se connecte ou crée son compte personnel tout en conservant ses critères. Il obtient une référence de dossier et voit le statut exact (**« Demande envoyée »** en attente de validation réception, puis **« Confirmée »** une fois validée), retrouve ses acomptes, son solde (`50 000 FCFA`), ses justificatifs autorisés et ses séjours passés dans différentes enseignes depuis **« Mes réservations »**.

---

## 2. Cartographie de l’existant (correspondance audit ↔ dépôt)

L’état du dépôt (`git status -s`) correspond exactement à l’audit `ETAT_DES_LIEUX_PROJET.md` du 24 décembre 2026 : les modifications locales Hotella × The Royal sont intactes et servent de base de travail.

| Catégorie | Éléments concernés | Fichiers réels du dépôt |
|---|---|---|
| **Déjà utilisable (à conserver et capitaliser)** | Stack Next.js `16.3.3` App Router, React 19, TypeScript strict, `pnpm`, Tailwind v4, `lucide-react` ; identité **Laafia So**, logo, `Manrope`, palette The Royal (`#A6C5FE`, `#012845`, `#BDE7FF`, `#FFFFFF`, `#F5F5F5`) ; composants d’interface des 11 vues métier pro + reçu imprimable + guide de personnalisation. | `package.json`, `pnpm-lock.yaml`, `app/layout.tsx`, `app/globals.css`, `public/logo.png`, `PERSONNALISATION.md`, `doc/DESIGN_SYSTEM.md`, `components/dashboard/dashboard-view.tsx`, `components/studios/studios-view.tsx`, `components/reservations/reservations-view.tsx`, `components/checkin/checkin-wizard.tsx`, `components/checkout/checkout-modal.tsx`, `components/clients/clients-view.tsx`, `components/payments/payments-view.tsx`, `components/receipts/receipt-modal.tsx`, `components/expenses/expenses-view.tsx`, `components/visitors/visitors-view.tsx`, `components/admin/admin-view.tsx` |
| **Actuellement simulé (à brancher sur Supabase / serveur)** | Connexion (`LoginView`), profils RBAC (`demoUsers`), état global en mémoire (`useState` dans `app/page.tsx`), données fictives (`lib/store.ts`), filtrage multi-sites côté navigateur, contrôle de chevauchement uniquement navigateur, notifications dérivées en mémoire. | `app/page.tsx`, `lib/store.ts`, `lib/supabase/client.ts` *(instancié mais jamais importé)*, `.env.local` *(placeholders)* |
| **À corriger (12 anomalies de l’audit rattachées à des tests)** | 1. Connexion auto / mot de passe ignoré / switch libre de rôle (`app/page.tsx`, `lib/store.ts`) ;<br>2. Mutations ciblant `studio.number` au lieu de `studio.id` (`app/page.tsx`) ;<br>3. Réservations/confirmations/refus non persistants et sans verrou serveur (`components/reservations/reservations-view.tsx`) ;<br>4. Prop `onCancel` non rendue dans le wizard et pas de contrôle des réservations futures à l’arrivée directe (`components/checkin/checkin-wizard.tsx`) ;<br>5. Saisie caisse déconnectée de `stay.balance_due` (`components/payments/payments-view.tsx`, `app/page.tsx`) ;<br>6. Adresse Cocody codée en dur et `stayDetails` ignorée (`components/receipts/receipt-modal.tsx`) ;<br>7. `cleaningNotes` non transmise au check-out et `balance_due` forcé à `0` sans preuve de règlement (`components/checkout/checkout-modal.tsx`, `app/page.tsx`) ;<br>8. Champ « Justificatif / Reçu » non câblé et restriction petite caisse uniquement UI (`components/expenses/expenses-view.tsx`) ;<br>9. Visiteurs non rattachés au séjour actif et non isolés côté serveur (`components/visitors/visitors-view.tsx`) ;<br>10. `audit_logs` incomplet (3 actions admin seulement) (`app/page.tsx`, `components/admin/admin-view.tsx`) ;<br>11. Divergences TS ↔ SQL (`timestamp` vs `created_at`, `reservations.studio_number` sans `studio_id`, `studios.current_stay_id` sans FK, RLS `USING (true)`) (`lib/types.ts`, `supabase/schema.sql`) ;<br>12. `typescript.ignoreBuildErrors: true` et diagnostic Turbopack vs Webpack (`next.config.mjs`). | Fichiers cités ci-contre + `lib/store.ts` (`canPerformAction` inutilisé et contradictoire) |
| **À créer (nouvelles capacités plateforme)** | • Routage multi-espaces App Router (`(public)`, `(auth)`, `(voyageur)`, `(pro)`, `(plateforme)`) ;<br>• Couche serveur Supabase SSR (`@supabase/ssr`), Server Actions / Route Handlers validés (Zod) et services métier partagés ;<br>• Migrations SQL versionnées multi-tenant (`organizations`, `profiles`, `memberships`, `staff_site_assignments`, `room_blocks` avec `EXCLUDE USING gist`, `housekeeping_tasks`, `studio_media`, `platform_moderation_events`, vues publiques) + RLS strict ;<br>• Storage séparé (bucket public photos / bucket privé justificatifs) ;<br>• Inscription pro autonome, invitations équipe, publication d’annonces, console modération **ODACE** ;<br>• Catalogue public, recherche, fiches publiques, espace voyageur « Mes réservations », expiration automatique des demandes `pending`, notifications & synchro temps réel ;<br>• Filtres de période, exports PDF/Excel, suite de tests (unitaires, intégration RLS/concurrence, E2E 390/768/1440 px). | Nouveaux dossiers `supabase/migrations/`, `lib/supabase/server.ts`, `lib/domain/`, `app/(public)/`, `app/(auth)/`, `app/(voyageur)/`, `app/(pro)/`, `app/(plateforme)/`, `tests/` |

---

## 3. Architecture cible, flux métier, matrice des droits & données

### 3.1. Architecture applicative cible (Next.js App Router + Supabase)

```text
app/
├── (public)/                        # Layout public voyageur (header recherche, SANS sidebar réception)
│   ├── page.tsx                     # Accueil + recherche immédiate (ville, dates, pers., budget)
│   ├── recherche/page.tsx           # Résultats filtrables (type, équipements, prix)
│   ├── etablissements/[slug]/page.tsx
│   └── logements/[id]/page.tsx      # Fiche publique (galerie, dispos réelles, calcul prix)
├── (auth)/                          # Pages d'accès réelles Supabase Auth
│   ├── connexion/page.tsx
│   ├── inscription/page.tsx
│   └── pro/inscription/page.tsx     # Création compte pro + organisation
├── (voyageur)/                      # Layout compte voyageur (authentifié)
│   ├── reserver/[id]/page.tsx       # Tunnel récapitulatif & soumission (conserve critères)
│   └── mes-reservations/            # Liste + détail [id], suivi statut, annulation, reçus
├── (pro)/pro/                       # Layout professionnel Hotella × The Royal (sidebar #A6C5FE)
│   ├── layout.tsx                   # Vérification session + organisation + site actif côté serveur
│   ├── tableau-de-bord/page.tsx     # DashboardView branché sur données réelles
│   ├── hebergements/page.tsx        # StudiosView + photos + publication
│   ├── reservations/page.tsx        # Liste + filtres + actions
│   ├── planning/page.tsx            # Planning unifié logements × dates (room_blocks)
│   ├── arrivees/page.tsx            # CheckinWizard relié au service séjour/caisse
│   ├── clients/page.tsx             # Répertoire clients cloisonné à l'organisation
│   ├── caisse/page.tsx              # Encaissements + reçus dynamiques idempotents
│   ├── depenses/page.tsx            # Dépenses / Petite caisse selon rôle serveur
│   ├── visiteurs/page.tsx           # Registre sécurité par établissement
│   ├── menage/page.tsx              # File de tâches d'entretien (réception + gouvernante)
│   └── equipe/page.tsx              # Établissements, invitations staff, droits par site, audit
├── (plateforme)/plateforme/         # Layout Administration ODACE (séparé de /pro)
│   ├── etablissements/page.tsx      # File de validation / refus motivé / suspension
│   ├── moderation/page.tsx          # Annonces & incidents
│   └── journal/page.tsx             # Journal de modération ODACE
├── (demo)/demo/page.tsx             # Mode démo isolé (activable uniquement en dev via flag)
└── api/                             # Route Handlers (cron expiration, exports PDF/Excel sécurisés)
```

### 3.2. Flux bout-en-bout : Réservation web → Réception → Séjour → Caisse → Ménage

```mermaid
flowchart LR
    V["1. Voyageur (/recherche -> /reserver)"] -->|"Transaction SQL atomique"| RB[("room_blocks\nEXCLUDE USING gist\n[debut, fin)")]
    RB -->|"Conflit"| ERR["Indisponibilité + alternatives"]
    RB -->|"OK (pending + expires_at\nou confirmed instantané)"| RES["2. Réservation créée\n(statut exact affiché)"]
    RES -->|"Realtime / Revalidation"| REC["3. Tableau de bord & Planning\nRéception du bon établissement"]
    REC -->|"Validation réception"| CONF["Confirmée\n(visible dans Mes réservations)"]
    REC -->|"Refus ou Expiration Cron/Lazy"| EXP["Expirée / Refusée\n(room_block libéré)"]
    CONF -->|"Acompte 40 000 FCFA\n(clé d'idempotence)"| PAY1["Caisse & Reçu\nSolde = 50 000 FCFA"]
    CONF -->|"Check-in (3 étapes)\nContrôle ménage validé"| STAY["4. Séjour actif\n(room_block -> occupied\nacompte rattaché sans doublon)"]
    PAY1 -.->|"Lien transféré"| STAY
    STAY -->|"Check-out + dépassement\n+ solde éventuel"| OUT["5. Départ clôturé\n+ Reçu dynamique\n+ Solde/reliquat tracé"]
    OUT -->|"Création auto"| HK["6. Tâche Ménage\n(note transmise)\nClé bloquée jusqu'à validation"]
    HK -->|"Validation ménage"| READY["Logement prêt\npour arrivée contiguë"]
```

### 3.3. Matrice unique des permissions (RBAC) — Résolution des 2 écarts d’audit

**Résolution des contradictions relevées dans `ETAT_DES_LIEUX_PROJET.md` :**
1. **Gérant multisite** : l’audit notait qu’il était décrit en *consultation seule* mais doté de droits d’écriture dans le code. **Règle retenue :** `manager` est **consultation et consolidation par défaut** sur ses sites affectés, avec option explicite d’écriture (`can_manage_operations` / `can_manage_pricing`) activable par le propriétaire dans `staff_site_assignments`.
2. **Petite caisse réceptionniste** : l’audit notait que `ExpensesView` l’autorisait tandis que `canPerformAction` (inutilisé) l’interdisait. **Règle retenue :** `receptionist` est **explicitement autorisé** (UI + Server Action + RLS) à lire et créer uniquement les catégories `produits_entretien` et `achats_divers` sur son site affecté, avec interdiction absolue sur `salaires`, `factures`, `reparations` et les consolidés financiers.

| Ressource / Action | Visiteur anonyme | Voyageur | Propriétaire / Admin Org | Gérant multisite | Réceptionniste | Personnel entretien | Admin ODACE |
|---|---|---|---|---|---|---|---|
| Catalogue public (`public_listings`) | Lecture | Lecture | Lecture | Lecture | Lecture | Lecture | Lecture |
| Mes réservations personnelles | — | Lecture / Création / Annulation (selon règles) | Oui *(en tant que voyageur)* | Oui *(en tant que voyageur)* | Oui *(en tant que voyageur)* | Oui *(en tant que voyageur)* | — |
| Organisation, équipes & droits par site | — | — | CRUD complet | Lecture sites affectés | — | — | Lecture / Modération |
| Établissements & publication | — | — | CRUD & Publication *(si site validé)* | Lecture *(écriture si déléguée)* | Lecture site affecté | Lecture site affecté | Validation / Refus / Suspension |
| Logements & tarifs | Prix publics seuls | Prix publics seuls | CRUD complet | Lecture *(tarifs si délégué)* | Lecture seule | Lecture chambres affectées | Suspension annonce |
| Réservations, Planning, Check-in/out | — | Ses dossiers | CRUD tous sites org | Lecture *(écriture si déléguée)* | CRUD site affecté | — | Accès exceptionnel journalisé |
| Ménage (`housekeeping_tasks`) | — | — | CRUD | Lecture | CRUD site affecté | Lecture & validation tâches affectées | — |
| Clients & Visiteurs (internes) | — | Son profil seul | CRUD périmètre org | Lecture sites affectés | CRUD site affecté | — *(aucune CNI)* | Accès exceptionnel journalisé |
| Caisse, Paiements & Reçus | — | Ses reçus autorisés | CRUD + Exports | Lecture + Exports | Encaissement & Reçus site affecté | — | — |
| Dépenses & Rapports financiers | — | — | Toutes catégories + Exports | Lecture + Exports | **Petite caisse seule** (`produits_entretien`, `achats_divers`) | — | — |
| Journal d’audit & Modération ODACE | — | — | Audit son organisation | Audit sites affectés | — | — | Audit plateforme & décisions |

> **Principe clé :** l’identité connectée (`auth.users` / `profiles`) est **séparée** du rôle exercé dans une organisation (`organization_members` + `staff_site_assignments`). Un propriétaire peut donc réserver comme voyageur dans un autre établissement sans confusion de périmètre. La vue « Tous les sites » ne consolide jamais que les établissements autorisés de l’organisation active.

### 3.4. Modèle de données cible (migrations additives sur `supabase/schema.sql`)

Les noms techniques `residences` et `studios` sont conservés en base (affichés **« Établissements »** et **« Hébergements »** à l’écran) pour préserver la continuité avec `supabase/schema.sql`, enrichis par des migrations versionnées :

```mermaid
erDiagram
    organizations ||--o{ organization_members : "regroupe"
    profiles ||--o{ organization_members : "participe"
    organizations ||--o{ residences : "exploite"
    organization_members ||--o{ staff_site_assignments : "affecte"
    residences ||--o{ staff_site_assignments : "autorise"

    residences ||--o{ studios : "contient"
    studios ||--o{ studio_media : "illustre"
    organizations ||--o{ clients : "cloisonne"

    studios ||--o{ reservations : "cible (studio_id)"
    profiles ||--o{ reservations : "voyageur (traveler_user_id)"
    clients ||--o{ reservations : "fiche interne"

    studios ||--o{ stays : "accueille (studio_id)"
    reservations ||--o| stays : "se transforme en"
    clients ||--o{ stays : "séjourne"

    studios ||--o{ room_blocks : "verrouille (EXCLUDE gist)"
    reservations ||--o| room_blocks : "bloque"
    stays ||--o| room_blocks : "occupe"

    stays ||--o{ payments : "règle"
    reservations ||--o{ payments : "acompte avant arrivée"
    studios ||--o{ housekeeping_tasks : "nettoyage"
    stays ||--o| housekeeping_tasks : "déclenche"

    residences ||--o{ expenses : "engage"
    residences ||--o{ visitors : "contrôle"
    stays ||--o{ visitors : "visite"
    organizations ||--o{ audit_logs : "trace"
    residences ||--o{ platform_moderation_events : "modère (ODACE)"
```

**Points structurants du modèle :**
1. **Unicité de la disponibilité (`public.room_blocks`)** : table dédiée avec `studio_id UUID NOT NULL`, `period TSTZRANGE NOT NULL` (`[start, end)` : début inclus, fin exclue), `block_type` (`pending_hold`, `confirmed_reservation`, `active_stay`, `maintenance`), `is_active BOOLEAN`, et contrainte PostgreSQL **`EXCLUDE USING gist (studio_id WITH =, period WITH &&) WHERE (is_active = true)`** (extension `btree_gist`). Elle garantit au niveau moteur de base de données qu’aucun double booking ni chevauchement avec un check-in direct ou une maintenance n’est possible, même sous requêtes simultanées.
2. **Cohérence multi-tenant vérifiable** : `organization_id` et `residence_id` propagés et vérifiés par contraintes composites ou triggers/RLS ; `clients` est rattaché à `organization_id` (jamais fusionné automatiquement entre deux sociétés à partir d’un numéro de téléphone).
3. **Encaissements & idempotence (`public.payments`)** : `reservation_id` (acompte avant check-in) + `stay_id` (transféré à l’arrivée sans dupliquer la ligne), `idempotency_key UUID UNIQUE`, `status` (`valid`, `voided`, `refunded`), et génération atomique séquentielle de `receipt_number` côté SQL.
4. **Stockage séparé (Supabase Storage)** :
   - Bucket `public-media` (lecture publique, écriture restreinte à l’organisation propriétaire) : photos d’établissements et d’hébergements.
   - Bucket `private-documents` (privé, URL signées courtes, accès vérifié par RLS) : justificatifs de dépenses et documents internes autorisés. **Aucune pièce d’identité ni donnée sensible n’est publique ni journalisée.**
5. **Projection publique explicite** : vue SQL sécurisée (ou table matérialisée/RPC `public_listings`) n’exposant que les établissements `validation_status = 'approved'` et les logements `is_published = true` (aucun client, aucune note interne, aucune donnée de caisse).

---

## 4. Feuille de route en 5 lots progressifs

```text
[Lot 1: Socle Multi-Tenant, Auth, RLS, Routes Pro Base]
       │
       ▼
[Lot 2: Moteur Disponibilités Atomique (room_blocks) + Exploitation Comptoir + Caisse/Ménage]
       │
       ├──────────────────────────────────────────┐
       ▼                                          ▼
[Lot 3: Onboarding Pro, Équipes, Photos,      [Lot 4: Catalogue Public, Recherche,
 Publication & Validation ODACE] ───────────►  Espace Voyageur & Synchro Planning]
                                                  │
                                                  ▼
                                 [Lot 5: Périodes, Exports PDF/Excel,
                                  Tests E2E, Sauvegarde/Restauration & Recette Pilote]
```

---

### LOT 1 — Rendre le premier parcours persistant et isolé *(Détail prêt à exécuter)*

**Objectif :** passer d’un prototype mémoire monolithique à un socle multi-tenant authentifié, isolé par RLS, avec création/lecture/édition persistantes d’établissements et d’hébergements par identifiant stable (`studio.id`), tout en préservant l’existant local.

#### Prérequis & variables d’environnement (noms uniquement)
- Variables serveur/client à définir dans `.env.local` (dev) et `.env.test` (base isolée) :
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` *(uniquement serveur pour tests d’intégration / seed isolé, jamais exposée au navigateur)*
  - `NEXT_PUBLIC_ENABLE_DEMO_MODE` (`false` par défaut ; `true` uniquement en dev local pour accéder à `/demo`)
- Dépendances ciblées au Lot 1 : `@supabase/ssr`, `zod`, `vitest` (test runner).

#### Migrations SQL versionnées à créer (`supabase/migrations/`)
1. `0001_enable_extensions_and_core_tenants.sql` :
   - Extensions `uuid-ossp`, `btree_gist`.
   - Tables `public.profiles` (liée à `auth.users(id)`, `full_name`, `phone`, `is_platform_admin BOOLEAN DEFAULT false`), `public.organizations` (`id`, `name`, `slug UNIQUE`, `status`), `public.organization_members` (`organization_id`, `user_id`, `role IN ('owner','org_admin','manager','receptionist','housekeeping')`, `status`), `public.staff_site_assignments` (`member_id`, `residence_id`, `can_write_operations BOOLEAN DEFAULT false`, `can_manage_pricing BOOLEAN DEFAULT false`).
   - Trigger `handle_new_user` créant automatiquement la ligne `profiles` lors d’une inscription Supabase Auth.
2. `0002_residences_and_studios_evolution.sql` :
   - Création/enrichissement additif de `public.residences` (`organization_id NOT NULL REFERENCES organizations(id)`, `slug UNIQUE`, `establishment_type`, `validation_status DEFAULT 'draft'`, `booking_mode DEFAULT 'manual_approval'`, `pending_hold_hours DEFAULT 24`, `check_in_time`, `check_out_time`, `cancellation_policy`).
   - Création/enrichissement additif de `public.studios` (`organization_id NOT NULL`, `capacity INTEGER DEFAULT 2`, `beds_summary`, `amenities JSONB DEFAULT '[]'`, `is_published BOOLEAN DEFAULT false`, `UNIQUE(residence_id, number)`).
   - Table `public.audit_logs` reliée à `organization_id`, `residence_id`, `actor_user_id`.
3. `0003_rls_helpers_and_policies_lot1.sql` :
   - Fonctions SQL `SECURITY DEFINER` (`auth_user_org_ids()`, `auth_user_residence_ids()`, `auth_has_org_role(...)`, `auth_can_write_residence(...)`, `auth_is_platform_admin()`).
   - Suppression des anciennes politiques `USING (true)`.
   - Politiques RLS explicites `SELECT`, `INSERT` (`WITH CHECK`), `UPDATE` (`USING` + `WITH CHECK`), `DELETE` sur `profiles`, `organizations`, `organization_members`, `staff_site_assignments`, `residences`, `studios`, `audit_logs`.
   - Garantit notamment qu’un `manager` sans délégation d’écriture ne peut pas `UPDATE` `studios` (tarifs), et que deux organisations indépendantes ne peuvent ni lire ni écrire les données de l’autre.

#### Fichiers applicatifs à créer / modifier au Lot 1
- **Auth & Supabase SSR** :
  - `lib/supabase/client.ts` (browser client `@supabase/ssr`)
  - `lib/supabase/server.ts` (server client cookies + helpers `requireSession()`, `requireOrgContext()`)
  - `middleware.ts` (rafraîchissement session Supabase, protection `/pro/*` et `/plateforme/*`)
- **Types & Validation** :
  - `lib/types/domain.ts` (séparation propre entités DB vs DTO d’affichage, alignement strict SQL ↔ TS) et mise à jour non destructive de `lib/types.ts`
  - `lib/validators/properties.ts` (schémas Zod établissement & hébergement)
- **Services & Server Actions** :
  - `lib/services/properties.ts` + `app/(pro)/pro/hebergements/actions.ts` : création/lecture/modification d’établissements et de logements **exclusivement par `studio.id`** (plus jamais par `studio.number` seul) + écriture systématique dans `audit_logs`.
- **Découpage progressif des routes (sans casser les vues existantes)** :
  - `app/(auth)/connexion/page.tsx` et `app/(auth)/inscription/page.tsx` (vraie connexion Supabase Auth, zéro repli silencieux, zéro mot de passe ignoré)
  - `app/(pro)/pro/layout.tsx` (extraction de la Sidebar bleu pastel + Topbar avec contexte établissement réel depuis Supabase ; suppression du sélecteur de rôle démo en mode réel)
  - `app/(pro)/pro/tableau-de-bord/page.tsx` (branché sur données réelles uniquement — zéro mélange avec `lib/store.ts`)
  - `app/(pro)/pro/hebergements/page.tsx` et `app/(pro)/pro/equipe/page.tsx` (réutilisation de `StudiosView` et des cartes résidences d’`AdminView` câblés sur les Server Actions)
  - `app/(demo)/demo/page.tsx` (isolation propre de l’ancien `app/page.tsx` si `NEXT_PUBLIC_ENABLE_DEMO_MODE=true` en dev)
  - `next.config.mjs` : retrait de `typescript.ignoreBuildErrors: true` + vérification du build Webpack et diagnostic Turbopack.

#### Tests d’acceptation du Lot 1 (Preuve de fin)
- [ ] **Test Auth** : un identifiant/mot de passe inconnu est rejeté ; un utilisateur connecté ne peut pas s’auto-attribuer un autre rôle.
- [ ] **Test Isolation multi-organisations (RLS réel)** : Compte A (Cocody, Studio 01) et Compte B (Grand-Bassam, Studio 01) créent chacun leur établissement et leur logement `01`. Après rechargement et reconnexion, chacun ne voit que ses données.
- [ ] **Test Anti-collision & Cross-tenant** : passer le Studio `01` de Cocody en maintenance laisse le Studio `01` de Grand-Bassam intact ; toute tentative directe (API/SQL avec JWT de B) de lire ou modifier un ID appartenant à A retourne un refus serveur/RLS.
- [ ] **Test Droits Gérant** : un compte `manager` en lecture seule voit les tarifs mais reçoit un refus serveur s’il tente de modifier un tarif.
- [ ] **Vérification technique** : `pnpm exec tsc --noEmit` (0 erreur), `pnpm exec next build --webpack` (0 erreur) et rapport séparé sur `pnpm build` (Turbopack).

---

### LOT 2 — Unifier le planning et l’exploitation au comptoir

**Dépendance :** Lot 1 validé.  
**Objectif :** rendre persistants et transactionnels tous les parcours quotidiens de la réception autour d’un moteur unique de disponibilités (`room_blocks`) et d’un service unique de caisse/reçus.

#### Migrations SQL & logique serveur
- `0004_operations_blocks_and_finance.sql` :
  - Tables/enrichissements : `clients` (`organization_id`), `reservations` (`organization_id`, `residence_id`, `studio_id NOT NULL FK`, `traveler_user_id`, `check_in_expected`, `check_out_expected NOT NULL`, `channel`, `expires_at`, `quoted_amount`), `stays` (`reservation_id`, `studio_id NOT NULL FK`), `room_blocks` (contrainte `EXCLUDE USING gist`), `payments` (`reservation_id`, `stay_id`, `idempotency_key UNIQUE`, `status`, séquence `receipt_number`), `housekeeping_tasks` (`studio_id`, `stay_id`, `status`, `notes`, `assigned_to`, `validated_by`, `validated_at`), `expenses` (`receipt_ref`, `attachment_path`), `visitors` (`stay_id`).
  - Fonctions PostgreSQL transactionnelles (RPC) :
    - `create_reservation_atomic(...)` : expire d’abord les `pending_hold` échus, vérifie la disponibilité, insère `reservations` + `room_blocks` dans la même transaction.
    - `convert_reservation_to_stay_atomic(...)` : vérifie que le logement n’est pas en ménage non validé, transforme le `room_block` (`confirmed_reservation` → `active_stay`) sans fenêtre libre ni doublon, transfère le lien des acomptes déjà versés (`payments.stay_id`) sans dupliquer le versement.
    - `record_payment_idempotent(...)` : enregistre un règlement (utilisé par Check-in, Check-out et Caisse), recalcule le solde depuis les mouvements validés, protège contre les doubles clics via `idempotency_key`.
    - `complete_checkout_atomic(...)` : calcule le dépassement horaire, clôture le séjour (en préservant un éventuel reliquat si non réglé !), bascule le logement en `cleaning`, crée `housekeeping_tasks` avec `cleaningNotes` et journalise `audit_logs`.
  - Politiques RLS strictes pour toutes ces tables (dont restriction petite caisse réceptionniste `category IN ('produits_entretien','achats_divers')` jusque dans le SQL).

#### Fichiers applicatifs concernés
- Extraction des routes `/pro/reservations`, `/pro/planning`, `/pro/arrivees`, `/pro/clients`, `/pro/caisse`, `/pro/depenses`, `/pro/visiteurs`, `/pro/menage`.
- Refactorisation des composants existants :
  - `components/dashboard/dashboard-view.tsx` (branché sur agrégats serveur ; indicateurs cliquables utilisant exactement les mêmes filtres SQL ; terminologie financière distinguant *Total séjours*, *Encaissements effectifs*, *Soldes dus*, *Dépenses*, sans qualifier automatiquement `Encaissé - Dépenses` de « bénéfice net »).
  - `components/reservations/reservations-view.tsx` (planning relié à `room_blocks`, gestion confirmation/refus/annulation persistants).
  - `components/checkin/checkin-wizard.tsx` (bouton **Annuler** câblé, vérification des créneaux futurs en arrivée directe, blocage remise de clé si ménage non validé).
  - `components/payments/payments-view.tsx` (rattachement obligatoire au dossier séjour/réservation, recalcul temps réel du solde).
  - `components/receipts/receipt-modal.tsx` (nom/adresse/téléphone dynamiques de l’établissement émetteur + détails réels du séjour + réimpression sans recréer de paiement).
  - `components/checkout/checkout-modal.tsx` (persistance de `cleaningNotes`, dépassement horaire, gestion transparente des reliquats).
  - `components/expenses/expenses-view.tsx` (champ `receipt_ref` câblé + upload justificatif privé).
  - `components/visitors/visitors-view.tsx` (rattachement au séjour actif du site).
- Revalidation & Realtime : souscription Supabase Realtime ciblée par `residence_id` sur `studios`, `room_blocks`, `reservations`.

#### Tests d’acceptation du Lot 2 (Preuve de fin)
- [ ] **Concurrence réelle** : test d’intégration envoyant **deux requêtes simultanées** sur le même `studio_id` et les mêmes dates → exactement 1 succès et 1 erreur de conflit propre.
- [ ] **Dates contiguës** : séjour du 10 au 12 puis réservation du 12 au 14 sur le même studio → acceptés tous les deux.
- [ ] **Chaîne financière 90 000 / 40 000 / 50 000 FCFA** : réservation 2 nuits à 45 000 FCFA + acompte 40 000 FCFA → après rechargement, le solde de 50 000 FCFA est identique dans la fiche, la caisse, le reçu et le tableau de bord ; un double clic ne crée pas deux paiements.
- [ ] **Départ, reçu & ménage** : le check-out transmet `cleaningNotes`, affiche l’établissement réel sur le reçu, bloque la remise de clé suivante tant que la tâche ménage n’est pas validée, et chaque action critique figure dans `audit_logs`.

---

### LOT 3 — Permettre aux exploitants de rejoindre la plateforme & Validation ODACE

**Dépendance :** Lots 1 et 2 validés.  
**Objectif :** rendre autonome l’arrivée de nouveaux hôtels et résidences indépendants, la gestion de leurs équipes, l’enrichissement média/tarifs et la modération centrale ODACE.

#### Migrations & fonctionnalités
- `0005_onboarding_media_and_moderation.sql` :
  - Tables `public.studio_media`, `public.residence_media`, `public.staff_invitations`, `public.platform_moderation_events` (auteur ODACE, décision `approved`/`rejected`/`suspended`/`reactivated`, motif obligatoire sur refus/suspension, horodatage).
  - Vue sécurisée `public.public_listings` n’exposant que les établissements `validation_status = 'approved'` et hébergements `is_published = true` (aucune donnée interne).
  - Configuration Supabase Storage : bucket `public-media` (photos) et `private-documents` (justificatifs).
- **Parcours Exploitant (`/pro/inscription`, `/pro/equipe`, `/pro/hebergements`)** :
  - Inscription autonome → création organisation + rattachement `owner` (jamais `is_platform_admin`).
  - Fiche établissement complète (type, localisation, contacts publics, description, photos, horaires, équipements, politique de confirmation manuelle/instantanée, conditions d’annulation).
  - Gestion des logements : galerie photos, capacité, couchages, équipements, interrupteur brouillon/publié (bloqué tant que l’établissement n’est pas validé par ODACE).
  - Invitations personnel & affectations par site/rôle (`manager`, `receptionist`, `housekeeping`).
- **Console Plateforme ODACE (`/plateforme/etablissements`, `/plateforme/moderation`, `/plateforme/journal`)** :
  - Espace dédié strictement séparé de `/pro`, protégé par `is_platform_admin = true`.
  - Validation d’établissement, refus motivé, suspension/réactivation d’annonce ou d’établissement (une suspension bloque les nouvelles réservations publiques tout en laissant les séjours en cours gérables par l’exploitant).

#### Tests d’acceptation du Lot 3 (Preuve de fin)
- [ ] Un exploitant indépendant s’inscrit, crée son hôtel (ex. Grand-Bassam), ajoute des photos et soumet son établissement ; son compte n’a aucun accès `/plateforme/*`.
- [ ] Tant que l’établissement est `pending_review` ou le logement en brouillon, il est **absent** de `public_listings` (vérifié côté SQL anonyme).
- [ ] Après validation ODACE et publication, le logement apparaît dans `public_listings` avec photos et tarif public uniquement.
- [ ] Après refus ou suspension, il disparaît de la projection publique, tandis que les séjours existants restent accessibles aux titulaires.

---

### LOT 4 — Ouvrir la réservation directe aux voyageurs

**Dépendance :** Lots 2 et 3 validés.  
**Objectif :** lancer le catalogue public, la recherche, le compte voyageur et la réservation en ligne branchée sur le moteur atomique `room_blocks`, avec expiration fiable des demandes en attente.

#### Fonctionnalités & fichiers à créer
- **Catalogue public (`app/(public)/`)** :
  - `/` : accueil centré recherche (ville/commune, dates arrivée/départ, personnes, budget) + mise en avant des offres publiées.
  - `/recherche` : filtres combinés (type d’établissement/hébergement, équipements, budget) interrogeant uniquement `public_listings` + disponibilité réelle sur `[check_in, check_out)`.
  - `/etablissements/[slug]` et `/logements/[id]` : galerie photo, état propre si aucune photo, équipements, horaires, conditions d’annulation, disponibilité réelle et calcul transparent (`N nuits × tarif = total FCFA`).
- **Espace voyageur (`app/(voyageur)/`)** :
  - `/reserver/[id]` : connexion ou création de compte en conservant les critères de recherche ; récapitulatif complet avant envoi ; soumission via `create_reservation_atomic(...)` ; référence de dossier et statut explicite (« Demande envoyée » ou « Confirmée » selon le mode de l’établissement).
  - `/mes-reservations` & `/mes-reservations/[id]` : suivi multi-enseignes, annulation selon les conditions de l’établissement (libérant le `room_block` sans toucher aux maintenances), téléchargement/impression des reçus autorisés.
- **Expiration effective des options `pending`** :
  - Double sécurité : (1) traitement paresseux transactionnel dans `create_reservation_atomic` (libère tout `pending_hold` dont `expires_at <= NOW()` avant de vérifier les conflits) + (2) job planifié (`pg_cron` Supabase ou endpoint sécurisé `/api/cron/expire-holds`) marquant les demandes expirées même sans navigateur ouvert. Une confirmation tardive échoue proprement si le créneau a été repris.
- **Notifications internes & synchronisation** :
  - Mise à jour immédiate de la cloche Notifications et du planning réception dès qu’une demande web arrive ; une saisie comptoir retire immédiatement le créneau du catalogue public.

#### Tests d’acceptation du Lot 4 (Preuve de fin)
- [ ] **Exécution complète du scénario de référence (Section 1)** dans **3 sessions séparées** (Résidencière Cocody/Marcory, Hôtelier Grand-Bassam, Voyageur) :
  - Voyageur cherche Cocody du 10 au 12 janvier 2027 pour 2 personnes → voit `2 nuits`, `90 000 FCFA`, soumet sa demande.
  - La réception de Cocody voit la demande dans son tableau de bord et son planning ; Marcory (Studio 01) et Grand-Bassam (Chambre 01) sont inchangés.
  - La réception confirme → le voyageur voit *Confirmée* dans « Mes réservations » ; acompte `40 000 FCFA` enregistré une fois → solde `50 000 FCFA` partout.
  - Une réservation saisie au comptoir sur un autre créneau rend ce créneau immédiatement indisponible sur `/recherche`.
  - Une demande `pending` dont l’échéance est dépassée libère automatiquement le créneau et ne peut plus être confirmée si un autre client l’a réservé.

---

### LOT 5 — Préparer une recette pilote

**Dépendance :** Lots 1 à 4 validés.  
**Objectif :** livrer les outils de pilotage comptable, finaliser la qualité (E2E multi-viewports), la reprise sur incident et la documentation d’exploitation.

#### Travaux & livrables
- **Pilotage & Exports sécurisés** :
  - Filtres de période (jour, semaine, mois, année, plage personnalisée) dans `/pro/tableau-de-bord`, `/pro/caisse` et `/pro/depenses`.
  - Génération côté serveur (`/api/exports/pdf`, `/api/exports/xlsx`) avec contrôle strict RBAC (interdit à la réceptionniste et au personnel d’entretien ; limité aux sites autorisés pour le gérant).
- **Qualité, E2E & Accessibilité** :
  - Suite Playwright E2E exécutée avec deux identités distinctes et captures automatisées aux formats **`390 px` (mobile)**, **`768 px` (tablette)** et **`1440 px` (bureau)** (profil navigateur isolé).
  - Contrôle navigation clavier, états vides, erreurs réseau, noms d’établissements longs.
- **Exploitation & Continuité** :
  - Procédure de sauvegarde (`pg_dump` / Supabase Backups) et **essai réel de restauration sur une base isolée**.
  - Guide de recette reproductible (`doc/RECETTE_PILOTE.md`) + mise à jour de `PERSONNALISATION.md` et `README.md`.

#### Critères de fin du Lot 5
- Bilan factuel par parcours (réussi / échoué / bloqué), zéro anomalie bloquante ouverte, captures 390/768/1440 px vérifiées, restauration BDD prouvée sur environnement isolé.

---

### Hors V1 — Évolutions ultérieures (à évaluer séparément)
- Paiement en ligne intégré (agrégateurs Wave / Orange Money / MTN / carte bancaire), gestion des remboursements automatisés.
- Notifications externes (WhatsApp Business API, SMS, e-mails transactionnels).
- Messagerie voyageur ↔ réception (`Inbox`), avis vérifiés (`Reviews`), gestion des stocks consommables (`Inventory`), conciergerie.
- Facturation légale normalisée (FNE Côte d’Ivoire), abonnements SaaS, commissions, reversements et codes promotionnels.

---

## 5. Décisions métier exigeant votre arbitrage avant le Lot 1

Les 6 points suivants n’ont pas à être devinés. Pour chacun, une **valeur par défaut recommandée** est proposée ci-dessous ; indiquez simplement si vous validez les valeurs par défaut ou si vous souhaitez en ajuster une avant que je lance **`RÉALISATION — LOT 1`**.

| # | Décision métier à arbitrer | Valeur par défaut proposée | Conséquence directe dans le code & la base |
|---|---|---|---|
| **1** | **Droits du rôle Gérant multisite (`manager`)** | **Consultation seule par défaut** sur ses sites affectés, avec 2 permissions optionnelles accordables par le propriétaire (`can_write_operations` et `can_manage_pricing`). | Aligne la sécurité sur la documentation contractuelle tout en permettant au propriétaire de déléguer l’exploitation ou les tarifs à un gérant de confiance sans en faire un administrateur complet. |
| **2** | **Mode de confirmation en ligne & durée d’option (`pending_hold`)** | **Validation manuelle par la réception par défaut**, avec option activable *« Confirmation instantanée »* par établissement. Durée d’option par défaut : **2 heures** pour une arrivée sous 48h, **24 heures** au-delà (paramétrable par établissement). | Protège le créneau contre les doubles réservations pendant que la réception traite la demande, tout en évitant qu’un voyageur fantôme ne bloque indéfiniment un studio. |
| **3** | **Conditions d’annulation voyageur par défaut** | **Annulation libre en ligne jusqu’à 24h avant l’heure de check-in** (statut `cancelled`, créneau libéré immédiatement). À moins de 24h ou si un acompte a déjà été encaissé, l’annulation passe par demande à la réception (avec mention claire des conditions de l’établissement avant validation). | Évite les litiges financiers automatisés en V1 (puisque les acomptes sont déclaratifs et manuels) tout en offrant de l’autonomie aux voyageurs pour les annulations anticipées. |
| **4** | **Traitement d’un solde impayé au départ (Check-out)** | **Autoriser la clôture du séjour avec statut de créance explicite (« Départ avec solde ouvert »)** uniquement si le réceptionniste confirme explicitement le reliquat (sans jamais forcer `balance_due = 0` artificiellement), et laisser le reliquat visible en caisse et dans l’audit. | Empêche le système de bloquer le passage en ménage d’une chambre réellement libérée (ex. client d’affaires qui paie par virement/Wave différé), tout en garantissant qu’aucun impayé ne soit maquillé en paiement reçu. |
| **5** | **Cloisonnement des fiches clients au sein d’une même organisation & plafond petite caisse** | **Fiches clients partagées entre les sites d’une même organisation** (ex. Cocody et Marcory d’une même résidencière), mais **strictement isolées entre organisations différentes**. Petite caisse réception : catégories `produits_entretien` et `achats_divers`, **sans plafond bloquant en V1** (seuil d’alerte configurable plus tard). | Évite à un client fidèle d’une chaîne de résidences d’être ressaisi entre Cocody et Marcory tout en respectant l’étanchéité absolue entre exploitants indépendants. |
| **6** | **Environnement Supabase de développement & compte Admin ODACE** | Utiliser un **projet Supabase dédié au développement/test** (ou Supabase CLI local Docker si installé) avec un premier compte `is_platform_admin = true` initialisé par script de seed local (jamais par l’inscription publique). | Permet d’exécuter de vrais tests SQL/RLS et de concurrence dès le Lot 1 sans jamais risquer une base de production. *(Merci d’indiquer si vous disposez déjà d’un projet Supabase de dev/test ou si nous devons préparer les migrations et tests prêts à être branchés.)* |

---

*En attente de votre validation du plan et de vos arbitrages sur les 6 points ci-dessus pour démarrer **`RÉALISATION — LOT 1`**.*

# État des Lieux & Audit Technique Complet — Laafia So

**Date de l'audit :** 24 décembre 2026  
**Dépôt analysé :** `LAAFIA-SO-SYTEMS` (`package.json` : `my-project` v`0.1.0`)  
**Périmètre de l'intervention :** Audit intégral en lecture seule (aucune modification de code, de schéma, de dépendance ou d'historique Git).

---

## 1. Résumé exécutif (vue non-technique)

**Laafia So** est aujourd'hui un **prototype interactif très avancé de logiciel de gestion hôtelière et de résidences meublées**, conçu pour le marché ivoirien (montants en FCFA, encaissements déclaratifs Wave, Orange Money, MTN Money, Moov Money, espèces et carte).

### Ce qui existe déjà
L'interface professionnelle destinée au personnel (réceptionniste, gérant, administrateur) est riche et opérationnelle en démonstration : tableau de bord quotidien, suivi des logements (disponible, occupé, réservé, en ménage, en maintenance), calendrier/planning, enregistrement d'arrivée (check-in en 3 étapes), clôture de séjour avec calcul automatique des dépassements horaires (check-out), répertoire clients, caisse avec impression de reçus internes, suivi des dépenses (avec cloisonnement petite caisse pour la réception), registre sécurité des visiteurs et console d'administration multi-résidences.

### Ce qui manque pour une mise en production réelle
Malgré la présence d'un plan de base de données PostgreSQL (`supabase/schema.sql`), **l'application n'est actuellement connectée à aucun serveur ni aucune base de données** :
- Toutes les données affichées sont **simulées en mémoire dans le navigateur** et sont **perdues à chaque rechargement de page**.
- Il n'existe **aucune authentification réelle** (le mot de passe est ignoré et l'on change de rôle en un clic) ni aucune sécurité serveur.
- **L'espace public voyageur** (permettant à un client de rechercher un logement et de réserver en ligne) n'a pas encore été développé.
- Aucun test automatisé n'est présent.

### Verdict global
Le projet constitue une **excellente maquette métier exécutable** qui valide les écrans et les parcours de réception. Pour devenir un véritable outil exploitable en production — et a fortiori une plateforme SaaS multi-établissements commercialisable — il faut désormais construire toute la **couche serveur, base de données sécurisée, authentification et portail voyageur**.

---

## 2. Description complète du projet actuel

### 2.1. Faits vérifiés dans le dépôt
- **Nom commercial actuel** : **Laafia So** (`README.md`, `app/layout.tsx`, `app/page.tsx`, `components/receipts/receipt-modal.tsx`, `public/logo.png`).
- **Origine documentaire** (`doc/CONTEXTE_PROJET.md`, `doc/CAHIER DES CHARGES RESIDENCE.pdf`, `doc/Contrat_Developpement_Residence.pdf`, `doc/TDR.pdf`) : le projet a été contractuellement initié en juillet 2026 pour digitaliser la gestion d'une résidence meublée unique de **8 studios** à Cocody (Abidjan, Côte d'Ivoire), initialement nommée « Maison Lagune ».
- **Problème résolu** : remplacer les registres papier et carnets manuels par un outil centralisé limitant les erreurs de caisse, les oublis de nettoyage après départ, les doubles réservations et le manque de visibilité sur la rentabilité nette (`Encaissements - Dépenses`).
- **Utilisateurs ciblés actuellement dans le code** (`lib/store.ts`, `lib/types.ts`) :
  1. **Réceptionniste comptoir** : exploitation quotidienne sur un établissement assigné, sans accès aux indicateurs financiers confidentiels (salaires, grosses factures, rentabilité consolidée).
  2. **Gérant multi-résidences** : supervision consolidée multi-sites, suivi des performances financières et gestion du patrimoine.
  3. **Administrateur global** : création de résidences, ajout de logements, tarification, consultation du journal d'audit et des profils RBAC.
- **Modèle de fonctionnement actuel** : application web monopage (SPA) exécutée intégralement côté client (`'use client'` dans `app/page.tsx`), alimentée par des tableaux JavaScript initiaux (`lib/store.ts`) stockés dans des `useState` React.
- **Marché, devise et fuseau horaire** : Côte d'Ivoire, devise **XOF affichée en FCFA** (`formatFCFA` dans `lib/store.ts`), langue **française**, fuseau **`Africa/Abidjan`**.

### 2.2. Déductions étayées par les artefacts du projet
- **Pivot d'un outil mono-résidence vers un SaaS multi-résidences** :
  - *Fait* : `doc/CONTEXTE_PROJET.md` (section 4.2) exclut formellement le multi-résidences (contrat initial pour 8 studios).
  - *Fait* : `supabase/schema.sql` porte l'en-tête *« GESTION MULTI-RÉSIDENCES & STUDIOS ILLIMITÉS — Architecture SaaS Commercialisable »*, et `lib/store.ts` définit 3 résidences (Cocody 8 studios, Marcory 4 studios, Assinie 2 villas).
  - *Déduction* : vous avez fait évoluer la vision en cours de route vers un produit commercialisable multi-sites avant même de connecter la base de données du premier client.
- **Pivot d'architecture backend** :
  - *Fait* : `doc/CONTEXTE_PROJET.md` (section 3) documente l'abandon de l'architecture initiale Django / DRF + React au profit de **Next.js (App Router) + Supabase** suite au départ du développeur backend.
- **Fonctionnalités manifestement prévues pour la suite** :
  - **Persistance, Auth, Storage & Realtime Supabase** : prouvés par `@supabase/supabase-js` dans `package.json`, `.env.example`, `lib/supabase/client.ts` et `supabase/schema.sql`.
  - **Portail public voyageur & réservation en ligne unifiée** : documenté dans `Prompt_Antigravity_Hotella.md` (sections 1, 6 et 7) comme objectif cible de plateforme.
  - **Exports PDF / Excel et pièces d'identité numérisées** : mentionnés dans `doc/CONTEXTE_PROJET.md` (section 4.1).
  - **Adoption progressive de composants shadcn/ui** : prouvée par `components.json`, `components/ui/button.tsx`, `lib/utils.ts` et `@base-ui/react`, même s'ils ne sont pas encore utilisés dans les écrans métier.

---

## 3. Architecture technique

### 3.1. Inventaire de la stack

| Couche | Technologie constatée | Fichier justificatif |
|---|---|---|
| Langage | TypeScript `5.7.3` (`strict: true`), CSS, SQL (PostgreSQL) | `package.json`, `tsconfig.json`, `supabase/schema.sql` |
| Framework applicatif | Next.js `16.3.3` (App Router), React `19`, React DOM `19` | `package.json` |
| Gestionnaire de paquets | `pnpm` (`packageManager: pnpm@12.3.4`, version locale `12.29.0`) | `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` |
| Frontend / Styles | CSS global sur-mesure (`app/globals.css`, 3 168 lignes) + Tailwind CSS `4.3.3` (`@tailwindcss/postcss`) + `tw-animate-css` `1.4.0` | `package.json`, `postcss.config.mjs`, `app/globals.css` |
| Bibliothèques UI & Icônes | `lucide-react` `1.16.0` (utilisée partout) ; `shadcn` `4.11.0`, `@base-ui/react` `1.5.0`, `class-variance-authority`, `clsx`, `tailwind-merge` (installés, non utilisés dans les vues métier) | `package.json`, `components.json`, `components/ui/button.tsx` |
| Graphiques | Aucune bibliothèque externe ; graphique 7 jours en HTML/CSS pur (flexbox/grid) | `components/dashboard/dashboard-view.tsx`, `app/globals.css` |
| Backend / API internes | **Aucun** (aucun dossier `app/api/`, aucun Route Handler, aucune Server Action) | Inspection `app/` |
| Base de données prévue | PostgreSQL managé via Supabase (`@supabase/supabase-js` `2.116.0`), **non connecté au runtime** | `supabase/schema.sql`, `lib/supabase/client.ts` |
| ORM | **Aucun** (SDK client `@supabase/supabase-js` prévu, SQL brut pour le schéma) | `package.json`, `lib/supabase/client.ts` |
| Authentification | **Simulée côté client** (`useState` + liste `demoUsers`, mot de passe ignoré) | `app/page.tsx`, `lib/store.ts` |
| Gestion des permissions | **Côté interface uniquement** (affichage conditionnel selon `currentUser.role`) ; aucune vérification serveur | `app/page.tsx`, `components/expenses/expenses-view.tsx`, `components/studios/studios-view.tsx` |
| API externes / Services tiers | `@vercel/analytics` `1.6.1` (chargé uniquement si `NODE_ENV === 'production'`), Google Fonts (`Manrope`) | `app/layout.tsx`, `package.json` |
| Stockage fichiers / images | Fichiers statiques locaux dans `public/` uniquement ; aucun upload implémenté (`images.unoptimized: true`) | `public/`, `next.config.mjs` |
| Tests / Qualité | **Aucun framework de test**, aucun script `lint` ou `test` dans `package.json` ; `ignoreBuildErrors: true` dans Next.js | `package.json`, `next.config.mjs` |
| Docker / CI-CD / Déploiement | **Aucun** `Dockerfile`, `docker-compose.yml`, `.github/workflows` ou `vercel.json` (seule présence de `@vercel/analytics` et `.vercel/` dans `.gitignore` suggère un déploiement Vercel envisagé) | Racine du dépôt, `.gitignore` |
| Environnement local observé | macOS ARM64, Node.js `v26.15.0`, `pnpm 12.29.0`, `.env.local` avec valeurs d'exemple non configurées | Vérification locale |

### 3.2. Arborescence simplifiée et rôle des dossiers

```text
LAAFIA-SO-SYTEMS/
├── app/
│   ├── layout.tsx                   # Layout racine HTML (lang="fr"), police Manrope, Analytics
│   ├── globals.css                  # Design system complet (variables CSS, layout, tables, planning, modales)
│   └── page.tsx                     # Point d'entrée SPA unique ('use client') : état global, TopBar, Sidebar, Login, orchestration
├── components/
│   ├── dashboard/dashboard-view.tsx # Tableau de bord Hotella (4 KPI, occupation 7j, demandes, arrivées, fiche séjour, multi-sites)
│   ├── studios/studios-view.tsx     # Liste des logements, ménage, maintenance, ajout logement, édition tarifs
│   ├── reservations/reservations-view.tsx # Liste réservations + vue Planning 7j + détection chevauchement client
│   ├── checkin/checkin-wizard.tsx   # Assistant d'arrivée en 3 étapes (Client → Logement/Durée → Règlement/Clé)
│   ├── checkout/checkout-modal.tsx  # Modale de départ avec calcul dépassement horaire et bascule en ménage
│   ├── clients/clients-view.tsx     # Répertoire clients, fiche + historique séjours, création avec check-in direct
│   ├── payments/payments-view.tsx   # Journal des encaissements et saisie d'un règlement
│   ├── receipts/receipt-modal.tsx   # Reçu interne imprimable (window.print)
│   ├── expenses/expenses-view.tsx   # Dépenses / Rentabilité (Gérant/Admin) ou Petite caisse fournitures (Réception)
│   ├── visitors/visitors-view.tsx   # Registre sécurité des entrées/sorties visiteurs
│   ├── admin/admin-view.tsx         # Console multi-sites (Résidences, Studios & Tarifs, Audit, Comptes RBAC)
│   └── ui/button.tsx                # Primitif shadcn/Base UI non utilisé actuellement
├── lib/
│   ├── types.ts                     # Interfaces TypeScript métier (10 modèles + rôles RBAC)
│   ├── store.ts                     # Données de démonstration, formatage FCFA, génération N° reçu, helper RBAC inutilisé
│   ├── utils.ts                     # Utilitaire Tailwind cn() (non utilisé par les vues métier)
│   └── supabase/client.ts           # Instanciation conditionnelle du client Supabase (non importé)
├── supabase/
│   └── schema.sql                   # Schéma PostgreSQL (9 tables, index, politiques RLS permissives)
├── doc/                             # Contexte contractuel, CDC/TDR/Contrat PDF, Design System
├── public/                          # Logos Laafia So, icônes et placeholders statiques
├── PERSONNALISATION.md              # Guide de personnalisation visuelle et fonctionnelle
├── Prompt_Antigravity_Hotella.md    # Cahier d'instructions de refonte Hotella (fourni par le propriétaire)
└── package.json / next.config.mjs / tsconfig.json / postcss.config.mjs
```

---

## 4. Inventaire complet des modules et fonctionnalités

**Route unique constatée :** toute l'application s'exécute sur `/` (`app/page.tsx`). La navigation entre modules est gérée par un état local `view` (`useState('dashboard')`), sans URL dédiées ni historique navigateur.

| Module | Objectif | Composant(s) & Fichiers | API / Tables SQL prévues | Interactions inter-modules | Fonctionnalités manquantes | Statut réel |
|---|---|---|---|---|---|---|
| **1. Connexion & Switch RBAC** | Simuler l'accès par rôle (Gérant, Admin, Réception) | `LoginView`, `TopBar` (`app/page.tsx`), `demoUsers` (`lib/store.ts`) | Aucune API ; pas de table `profiles`/`users` | Filtre le menu, le site par défaut et les vues autorisées | Auth réelle (Supabase Auth), vérification mot de passe, inscription, mot de passe oublié, session persistante | **Données simulées** |
| **2. Tableau de bord** | Vue quotidienne comptoir + synthèse financière multi-sites | `DashboardView` (`components/dashboard/dashboard-view.tsx`) | Aucune API ; agrège en mémoire `studios`, `stays`, `reservations`, `payments`, `expenses`, `residences` | Clic KPI → filtre `Studios`/`Réservations`/`Paiements` ; clic ligne → fiche séjour, check-in, check-out, validation ménage | Persistance, export de rapports, KPI filtrables par période personnalisée | **Données simulées** *(logique UI implémentée mais non testée en navigateur)* |
| **3. Notifications** | Signaler demandes en attente, ménages et reliquats | `TopBar` (`app/page.tsx`) | Aucune API ; dérivé de `reservations`, `studios`, `stays` | Clic notification → redirige vers le module filtré correspondant | Persistance état lu/non lu, temps réel (Realtime), alertes push/e-mail/SMS | **Partiellement fonctionnel** *(données simulées)* |
| **4. Logements & Ménage** | Gérer les studios, leurs statuts, le ménage, la maintenance et les tarifs | `StudiosView` (`components/studios/studios-view.tsx`) | Aucune API ; table prévue `public.studios` | Déclenche Check-in pré-sélectionné, Check-out, validation ménage, mise en maintenance | Photos des logements, gestion équipements structurés, publication publique, suppression/archivage studio, persistance | **Données simulées** *(implémenté mais non testé en navigateur)* |
| **5. Réservations & Planning** | Gérer la liste des réservations et le calendrier 7 jours | `ReservationsView` (`components/reservations/reservations-view.tsx`) | Aucune API ; tables prévues `public.reservations`, `public.stays`, `public.studios` | Lit `clients`/`studios`/`stays` ; confirme/annule (met à jour `studios`) ; lance `CheckinWizard` pré-rempli | Contrôle atomique serveur des chevauchements, expiration automatique des demandes `pending`, multi-semaines/mois, canal source structuré, persistance | **Données simulées** *(implémenté mais non testé en navigateur)* |
| **6. Check-in (Arrivée 3 étapes)** | Enregistrer un client, attribuer un logement et encaisser | `CheckinWizard` (`components/checkin/checkin-wizard.tsx`) | Aucune API ; tables prévues `clients`, `stays`, `payments`, `studios`, `reservations` | Crée client (si nouveau), crée séjour, passe studio en `occupied`, émet paiement + ouvre `ReceiptModal`, clôture réservation liée | Bouton d'annulation (prop `onCancel` non rendue), upload pièce d'identité, journalisation audit, persistance | **Données simulées** *(partiellement fonctionnel en mémoire)* |
| **7. Check-out (Départ)** | Clôturer un séjour, calculer le dépassement horaire et libérer le logement | `CheckoutModal` (`components/checkout/checkout-modal.tsx`) | Aucune API ; tables prévues `stays`, `payments`, `studios` | Clôture `stay`, bascule obligatoirement `studio` en `cleaning`, génère paiement solde/supplément + ouvre `ReceiptModal` | Historique des départs, note de ménage transmise à une tâche dédiée, journalisation audit, persistance | **Données simulées** *(implémenté mais non testé en navigateur)* |
| **8. Répertoire Clients** | Centraliser fiches clients, fidélité et historique | `ClientsView` (`components/clients/clients-view.tsx`) | Aucune API ; tables prévues `public.clients`, `public.stays` | Crée client et bascule vers `CheckinWizard` ; affiche historique depuis `stays` | Édition/suppression fiche client, recherche par pièce numérisée, isolation par établissement/locataire, persistance | **Données simulées** *(implémenté mais non testé en navigateur)* |
| **9. Caisse & Encaissements** | Journal des paiements déclaratifs | `PaymentsView` (`components/payments/payments-view.tsx`) | Aucune API ; table prévue `public.payments` | Ajoute un paiement et ouvre `ReceiptModal` ; alimente le CA du Dashboard et `ExpensesView` | Liaison stricte à un séjour actif pour décrémenter `stay.balance_due` (actuellement un paiement saisi ici ne met pas à jour `stays.balance_due` !), remboursements, anti-double clic serveur | **Partiellement fonctionnel** *(données simulées)* |
| **10. Reçus internes** | Afficher et imprimer un justificatif de paiement | `ReceiptModal` (`components/receipts/receipt-modal.tsx`) | Aucune API ; lit `Payment` | Ouvert après Check-in, Check-out ou ajout Paiement | Export PDF dédié/archivé (seul `window.print()` existe), en-tête dynamique selon la résidence active (actuellement figé sur Cocody), prop `stayDetails` inutilisée | **Partiellement fonctionnel** *(données simulées)* |
| **11. Dépenses & Petite Caisse** | Suivre charges d'exploitation et bénéfice net | `ExpensesView` (`components/expenses/expenses-view.tsx`) | Aucune API ; table prévue `public.expenses` | Compare aux recettes filtrées ; masque salaires/factures pour la réceptionniste | Champ « Justificatif / Reçu » non câblé, pièce jointe facture, export comptable, journalisation audit | **Partiellement fonctionnel** *(données simulées)* |
| **12. Registre des Visiteurs** | Contrôle sécurité entrées/sorties externes | `VisitorsView` (`components/visitors/visitors-view.tsx`) | Aucune API ; table prévue `public.visitors` | Lit `studios` ; horodate entrée et sortie (`present` → `parti`) | Association automatique au client occupant du studio sélectionné, pièce d'identité visiteur, persistance | **Données simulées** *(implémenté mais non testé en navigateur)* |
| **13. Administration globale** | Gérer résidences, studios, tarifs, audit et rôles | `AdminView` (`components/admin/admin-view.tsx`) | Aucune API ; tables prévues `residences`, `studios`, `audit_logs` | Ajoute résidences/studios et met à jour tarifs (seules 3 actions écrivant dans `auditLogs`) | Édition/suppression résidence ou studio, création/édition/désactivation de vrais comptes utilisateurs, filtres/export audit | **Données simulées** *(partiellement fonctionnel)* |
| **14. Primitif UI shadcn (`Button`)** | Bouton générique accessible | `components/ui/button.tsx`, `lib/utils.ts` | Aucune | Aucune (jamais importé) | Intégration dans les écrans métier | **Interface uniquement** *(code mort)* |
| **15. Catalogue public voyageur** | Recherche et réservation directe en ligne | Aucun fichier | Aucune | Objectif cible (`Prompt_Antigravity_Hotella.md`) | Pages publiques, recherche par dates/ville/budget, tunnel de réservation serveur | **Prévu mais non développé** |
| **16. Messagerie, Avis, Stocks, Exports** | Modules Hotella secondaires & livrables CDC | Aucun fichier | Aucune | Mentionnés dans `doc/CONTEXTE_PROJET.md` et `Prompt_Antigravity_Hotella.md` | Inbox, Reviews, Inventory consommables, exports PDF/Excel | **Prévu mais non développé** |

---

## 5. Utilisateurs, rôles, permissions & modèle d'établissements

### 5.1. Utilisateurs et authentification actuels
- **Création de compte** : **inexistante**. Aucun écran d'inscription ni formulaire de création de compte utilisateur (même dans l'onglet *Comptes Démo & RBAC* de `components/admin/admin-view.tsx`, qui est en lecture seule).
- **Fonctionnement de la connexion** (`LoginView` dans `app/page.tsx`) :
  - L'application démarre **déjà connectée par défaut** (`useState(true)` avec le compte Gérant `demoUsers[0]`).
  - L'écran de connexion (accessible après clic sur *Se déconnecter*) propose 3 cartes de connexion en 1 clic et un formulaire identifiant/mot de passe. **Le mot de passe n'est jamais vérifié** ; tout identifiant inconnu connecte silencieusement le premier compte démo (`onLogin(matched || demoUsers[0])`).
  - Le menu profil de la barre supérieure permet à tout moment de basculer d'un rôle à l'autre sans ré-authentification.

### 5.2. Rôles et permissions effectifs dans le code

| Rôle (`UserRole`) | Périmètre par défaut | Permissions effectives constatées dans l'UI | Écart avec la documentation |
|---|---|---|---|
| `admin` (Administrateur Global) | `all` (tous les sites) | Accès total à toutes les vues, sélecteur multi-résidences, création de sites/studios, modification des tarifs, toutes catégories de dépenses, consultation de l'audit. | Conforme au CDC, mais sans gestion réelle des comptes utilisateurs. |
| `manager` (Gérant Multi-Résidences) | `all` (tous les sites) | **Quasi identique à `admin` dans le code** : accès à la vue `admin` (`app/page.tsx` L1328), création de studios et modification de tarifs (`studios-view.tsx` L84), ajout de dépenses, check-in/out. | **Divergence forte** : `doc/CONTEXTE_PROJET.md` (section 5) et `lib/store.ts` (`description` de `user-manager`) annoncent un accès *en consultation seule*, alors que le code lui donne tous les droits d'écriture. |
| `receptionist` (Réceptionniste Comptoir) | Site unique (`res-01`, Cocody) | Sélecteur multi-sites verrouillé ; onglet `admin` masqué ; pas d'ajout de studio ni édition de tarifs ; dans `DashboardView`, section financière consolidée masquée ; dans `ExpensesView`, seuls `produits_entretien` et `achats_divers` sont visibles/créables. | La fonction `canPerformAction` (`lib/store.ts` L758) interdit `add_expense` à la réceptionniste mais n'est jamais appelée ; `ExpensesView` autorise la petite caisse (conforme au `README.md`). |

### 5.3. Architecture mono-établissement ou multi-établissements ?
- **Verdict : architecture hybride « multi-établissements mono-locataire » (multi-sites au sein d'une même organisation, mais NON multi-tenant SaaS isolé).**
- **Justification par le code :**
  1. **Multi-sites présent dans la structure** : `supabase/schema.sql` possède une table `residences` et une clé étrangère `residence_id` sur 7 tables (`studios`, `stays`, `reservations`, `payments`, `expenses`, `visitors`, `audit_logs`). `app/page.tsx` filtre dynamiquement ces collections par `selectedResidenceId` et permet à `admin`/`manager` de basculer entre un site précis et la vue consolidée `'all'`.
  2. **Absence d'isolation réelle entre établissements/clients SaaS** :
     - **Aucune table `organizations` / `tenants`** ni liaison utilisateur↔établissements autorisés en base.
     - **Aucune isolation serveur** : le filtrage se fait uniquement par `.filter(...)` dans le navigateur sur des tableaux contenant déjà toutes les résidences ; dans `supabase/schema.sql`, toutes les politiques RLS sont `USING (true)`.
     - **Table `clients` globale** : aucun `residence_id` ni `organization_id` sur `clients` (`supabase/schema.sql` L43-54, `lib/types.ts` L37-49). Tous les établissements partagent le même répertoire client.
     - **Collisions par numéro de studio** : plusieurs mutations dans `app/page.tsx` ciblent `s.number === studioNumber` sans vérifier `residence_id`, ce qui crée un risque de collision si deux établissements numérotent un studio `'01'`.
  3. **Administration centrale** : une vue `AdminView` existe pour gérer l'ensemble des sites du portefeuille, mais il s'agit d'une administration de parc interne, pas d'un back-office SaaS multi-clients avec validation d'hôtels indépendants.

---

## 6. Analyse de la base de données & circulation des données

### 6.1. Tables définies dans `supabase/schema.sql`

> **Constat critique :** les 9 tables ci-dessous existent uniquement sous forme de script DDL (`supabase/schema.sql`). **100 % des tables sont actuellement inutilisées au runtime** car aucun fichier ne fait de requête Supabase.

| Table SQL | Rôle | Champs principaux | Relations | Contraintes notables | Modules consommateurs (prévus / en mémoire) |
|---|---|---|---|---|---|
| `public.residences` | Référentiel des établissements | `id` (UUID PK), `name`, `code`, `city`, `neighborhood`, `country`, `manager_name`, `phone`, `description` | Parent de 7 tables (`ON DELETE CASCADE`) | `code UNIQUE`, `name`/`city` `NOT NULL` | `Sidebar`, `DashboardView`, `StudiosView`, `AdminView` |
| `public.studios` | Logements physiques et grille tarifaire | `id` (UUID PK), `residence_id`, `number`, `name`, `type`, `price_hour/day/week/month`, `status`, `current_guest`, `current_stay_id`, `note` | `residence_id → residences(id)` | `UNIQUE(residence_id, number)`, `CHECK(status IN (...))` | `DashboardView`, `StudiosView`, `ReservationsView`, `CheckinWizard`, `CheckoutModal`, `AdminView` |
| `public.clients` | Répertoire des voyageurs / résidents | `id` (UUID PK), `full_name`, `phone`, `email`, `id_type`, `id_number`, `nationality`, `is_regular`, `observations` | Aucune FK sortante (référencée par `stays` et `reservations`) | `CHECK(id_type IN ('CNI','Passeport','Permis','Autre'))` | `ClientsView`, `CheckinWizard`, `ReservationsView` |
| `public.stays` | Séjours actifs et clôturés (check-in / check-out) | `id` (UUID PK), `residence_id`, `client_id`, `studio_id`, `studio_number`, `client_name`, `check_in_time`, `check_out_expected/actual`, `duration_type/value`, `initial/overtime/total/amount_paid/balance_due`, `key_handed_over`, `status` | `residence_id → residences`, `client_id → clients (SET NULL)`, `studio_id → studios (RESTRICT)` | `CHECK(duration_type ...)`, `CHECK(status IN ('active','completed','overdue'))` | `DashboardView`, `CheckinWizard`, `CheckoutModal`, `ReservationsView` (Planning), `ClientsView` |
| `public.reservations` | Demandes et réservations planifiées | `id` (UUID PK), `residence_id`, `client_id`, `client_name`, `client_phone`, `studio_number`, `check_in_expected`, `duration_type/value`, `estimated_amount`, `status`, `notes` | `residence_id → residences`, `client_id → clients (SET NULL)` | `CHECK(status IN ('confirmed','pending','cancelled','completed'))` | `DashboardView`, `ReservationsView`, `CheckinWizard` |
| `public.payments` | Encaissements et numéros de reçus | `id` (UUID PK), `residence_id`, `receipt_number`, `stay_id`, `client_name`, `studio_number`, `amount`, `balance_after`, `payment_method`, `payment_type`, `recorded_by` | `residence_id → residences`, `stay_id → stays (SET NULL)` | `receipt_number UNIQUE`, `CHECK(amount > 0)`, `CHECK(payment_method ...)`, `CHECK(payment_type ...)` | `DashboardView`, `PaymentsView`, `ReceiptModal`, `CheckinWizard`, `CheckoutModal`, `ExpensesView` |
| `public.expenses` | Dépenses d'exploitation & petite caisse | `id` (UUID PK), `residence_id`, `title`, `category`, `amount`, `payment_method`, `recorded_by`, `expense_date`, `notes` | `residence_id → residences` | `CHECK(amount > 0)`, `CHECK(category ...)`, `CHECK(payment_method ...)` | `DashboardView`, `ExpensesView` |
| `public.visitors` | Registre de sécurité des visiteurs externes | `id` (UUID PK), `residence_id`, `full_name`, `phone`, `client_visited`, `studio_number`, `entry_time`, `exit_time`, `status` | `residence_id → residences` | `CHECK(status IN ('present','parti'))` | `DashboardView`, `VisitorsView` |
| `public.audit_logs` | Traçabilité chronologique des actions | `id` (UUID PK), `residence_id`, `action`, `entity_type`, `entity_id`, `details`, `performed_by`, `created_at` | `residence_id → residences` (nullable) | Aucune contrainte `CHECK` | `AdminView` |

### 6.2. Diagramme des relations (Mermaid)

```mermaid
erDiagram
    residences ||--o{ studios : "possède"
    residences ||--o{ stays : "héberge"
    residences ||--o{ reservations : "reçoit"
    residences ||--o{ payments : "encaisse"
    residences ||--o{ expenses : "engage"
    residences ||--o{ visitors : "enregistre"
    residences ||--o{ audit_logs : "trace"

    clients ||--o{ stays : "effectue"
    clients ||--o{ reservations : "demande"

    studios ||--o{ stays : "accueille (studio_id)"
    stays ||--o{ payments : "règle (stay_id)"

    residences {
        uuid id PK
        varchar name
        varchar code UK
        varchar city
    }
    studios {
        uuid id PK
        uuid residence_id FK
        varchar number
        varchar status
        int price_day
        uuid current_stay_id
    }
    clients {
        uuid id PK
        varchar full_name
        varchar phone
        varchar id_type
        varchar id_number
        bool is_regular
    }
    stays {
        uuid id PK
        uuid residence_id FK
        uuid client_id FK
        uuid studio_id FK
        timestamptz check_in_time
        timestamptz check_out_expected
        int total_amount
        int amount_paid
        int balance_due
        varchar status
    }
    reservations {
        uuid id PK
        uuid residence_id FK
        uuid client_id FK
        varchar studio_number
        timestamptz check_in_expected
        int estimated_amount
        varchar status
    }
    payments {
        uuid id PK
        uuid residence_id FK
        uuid stay_id FK
        varchar receipt_number UK
        int amount
        varchar payment_method
    }
    expenses {
        uuid id PK
        uuid residence_id FK
        varchar title
        varchar category
        int amount
        date expense_date
    }
    visitors {
        uuid id PK
        uuid residence_id FK
        varchar full_name
        varchar studio_number
        varchar status
    }
    audit_logs {
        uuid id PK
        uuid residence_id FK
        varchar action
        varchar entity_type
        varchar performed_by
    }
```

### 6.3. Circulation des données & incohérences de modèle
- **Flux actuel (uniquement en mémoire)** : `lib/store.ts` → états `useState` dans `app/page.tsx` → filtrage client par `selectedResidenceId` → props descendantes vers chaque vue → callbacks remontants vers `app/page.tsx` qui mutent le `useState`. **Aucune écriture disque/BDD.**
- **Données réelles enregistrées** : **aucune** (100 % de données fictives/simulées dans `lib/store.ts` : 3 résidences, 14 studios, 5 clients, 4 séjours actifs, 3 réservations, 4 paiements, 4 dépenses, 4 visiteurs, 4 logs d'audit).
- **Incohérences et relations manquantes identifiées dans le schéma** :
  1. `reservations` n'a **pas de clé étrangère `studio_id`** (seulement un `studio_number VARCHAR(20)`), contrairement à `stays` qui possède `studio_id`.
  2. `studios.current_stay_id` est un `UUID` libre sans contrainte `REFERENCES public.stays(id)`.
  3. **Aucune table `profiles` / `users` / `user_residences`** pour relier `auth.users` de Supabase aux rôles RBAC et aux résidences autorisées.
  4. **Aucune contrainte anti-chevauchement en base** (`EXCLUDE USING gist` sur `tstzrange` par `studio_id`) pour empêcher deux réservations concurrentes.
  5. **Divergence TS vs SQL** : `AuditLog` utilise `timestamp` en TypeScript (`lib/types.ts` L138) mais `created_at` en SQL (`supabase/schema.sql` L159) ; `Studio` porte des champs UI dérivés (`tone`, `price` formaté, `guest`) absents tels quels du SQL (`current_guest`).
  6. **Politiques RLS dangereuses** (`supabase/schema.sql` L183-193) : toutes les tables ont `FOR ALL USING (true)` sans vérification `auth.uid()`, ouvrant lecture et écriture à tout client anonyme.
  7. **Pas de colonne `channel`** (`site`, `telephone`, `comptoir`) ni `expires_at` sur `reservations`, ni table de photos/médias pour les logements.

---

## 7. Analyse des parcours métier (étape par étape)

| Parcours | Existence dans le code | Détail constaté (acteur → interface → saisies → contrôles → effets → rupture) |
|---|---|---|
| **1. Création de compte** | **Absent** | Aucun formulaire d'inscription ni de création d'utilisateur. Rupture totale dès le départ. |
| **2. Création d'un établissement** | **Simulé en mémoire** | *Acteur* : `admin` / `manager` · *Interface* : `AdminView` onglet Résidences → modal « Créer une nouvelle résidence » · *Saisies* : nom, code, ville, quartier, responsable, tél., description · *Contrôles* : champs HTML `required`, pas de contrôle d'unicité du `code` · *Effet* : ajout dans `residences` + entrée `RESIDENCE_CREATED` dans `auditLogs` · *Rupture* : perte au rechargement. |
| **3. Création d'un logement** | **Simulé en mémoire** | *Acteur* : `admin` / `manager` · *Interface* : `StudiosView` ou `AdminView` → modal « Ajouter un studio » · *Saisies* : résidence, numéro, type, nom, 4 tarifs · *Contrôles* : HTML `required`, **pas de contrôle d'unicité `(residence_id, number)`** · *Effet* : ajout dans `studios` (statut `available`), incrémente `total_studios`, ajoute log `STUDIO_CREATED` · *Rupture* : perte au rechargement, pas d'upload photo. |
| **4. Publication d'un hébergement** | **Absent** | Aucun état brouillon/publié, aucune validation administrative, aucun catalogue public où publier. |
| **5. Recherche d'un hébergement (voyageur)** | **Absent** | Seule une recherche interne comptoir existe (`TopBar` + barres de filtre dans `StudiosView` / `ReservationsView`). Pas de recherche voyageur par dates/capacité/budget. |
| **6. Réservation (comptoir)** | **Simulé en mémoire** | *Acteur* : tous les rôles · *Interface* : bouton « Nouvelle réservation » (TopBar), `ReservationsView` (Liste ou clic case libre dans Planning) · *Saisies* : client existant/nouveau, tél., logement, date/heure arrivée, nuits, notes · *Contrôles* : détection de chevauchement côté client dans `hasOverlap()` (arrivée incluse, départ exclu ; dates contiguës acceptées) · *Effet* : ajoute `Reservation` en statut `confirmed` ; si le studio est `available`, bascule en `reserved` · *Rupture* : aucun contrôle serveur atomique ; ne crée pas de `Client` si nouveau client saisi ; aucun acompte enregistré en caisse ; pas de log d'audit. |
| **7. Confirmation / Refus de réservation** | **Simulé en mémoire** | *Acteur* : tous les rôles · *Interface* : `DashboardView` (« Demandes à confirmer ») ou `ReservationsView` · *Contrôles* : statut `pending` · *Effet* : `Confirmer` passe `reservation.status` à `confirmed` et studio `available` → `reserved`. `Refuser`/`Annuler` passe à `cancelled` et libère le studio vers `available` **uniquement s'il était `reserved` sans autre réservation confirmée** (préserve maintenance et séjours actifs) · *Rupture* : pas de notification client, pas d'expiration automatique, pas de persistance. |
| **8. Paiement** | **Partiellement fonctionnel (mémoire)** | *Acteur* : tous les rôles · *Interface* : `PaymentsView` (« Enregistrer un paiement »), étape 3 de `CheckinWizard`, ou `CheckoutModal` · *Saisies* : client, studio, montant, mode (Wave, OM, MTN, Moov, espèces, carte), type (`total`, `acompte`, `solde`, `supplement`), notes · *Contrôles* : HTML `min="1000"` · *Effet* : génère `REC-YYYYMMDD-XXX`, ajoute dans `payments`, ouvre `ReceiptModal` · *Rupture majeure* : **un paiement ajouté manuellement depuis `PaymentsView` n'est pas relié à un `stay_id` et ne diminue pas `stay.balance_due`** (désynchronisation possible entre Caisse et KPI *Solde à encaisser*). Aucune protection serveur anti-double clic. |
| **9. Enregistrement d'une arrivée (Check-in)** | **Simulé en mémoire** | *Acteur* : tous les rôles · *Interface* : `CheckinWizard` (accessible via menu, `StudiosView`, `ReservationsView` ou `ClientsView`) · *Étapes* : 1. Client existant/nouveau (nom, tél., pièce, nationalité) → 2. Studio disponible (ou studio réservé de la réservation) + type/quantité de durée → calcul auto → 3. Paiement intégral ou acompte + mode + remise de clé · *Effet* : crée client si nouveau, crée `Stay` (`active`), studio → `occupied`, crée `Payment` + ouvre `ReceiptModal`, marque la réservation d'origine `completed`, redirige vers `dashboard` · *Rupture* : ne vérifie pas les chevauchements futurs sur ce studio, pas de log d'audit, pas de persistance. |
| **10. Enregistrement d'un départ (Check-out)** | **Simulé en mémoire** | *Acteur* : tous les rôles · *Interface* : clic tuile/ligne occupée (`DashboardView` ou `StudiosView`) → `CheckoutModal` · *Contrôles* : calcule automatiquement les heures de dépassement si `now > check_out_expected` (`overtimeHours * studio.price_hour`) et additionne au `stay.balance_due` · *Effet* : passe `stay.status` à `completed` (`balance_due: 0`), bascule **obligatoirement** `studio.status` à `cleaning`, crée un `Payment` si solde > 0 et ouvre `ReceiptModal` · *Rupture* : note de ménage (`cleaningNotes`) saisie dans la modale non persistée sur le studio (`app/page.tsx` écrit un texte horodaté générique à la place) ; pas de log d'audit. |
| **11. Facturation / Reçu interne** | **Partiellement fonctionnel (mémoire)** | *Acteur* : tous les rôles · *Interface* : `ReceiptModal` · *Effet* : affichage formaté + impression navigateur `window.print()` · *Rupture* : en-tête de résidence codé en dur sur Cocody ; pas de génération PDF archivée ni de facturation normalisée (cette dernière étant exclue du CDC). |
| **12. Gestion du ménage** | **Simulé en mémoire** | *Acteur* : tous les rôles · *Interface* : clic tuile `Ménage` dans `DashboardView` ou bouton `Prêt` dans `StudiosView` · *Effet* : `handleValidateCleaning` passe `studio.status` de `cleaning` à `available` · *Rupture* : pas de file de tâches assignables à une gouvernante, pas de distinction *Propre / Sale / Inspection*, pas de traçabilité d'audit. |
| **13. Gestion de la maintenance** | **Simulé en mémoire** | *Acteur* : tous les rôles · *Interface* : bouton clé à molette dans `StudiosView` (visible uniquement sur studio `available`) → modale motif → `Réactiver` · *Effet* : `available` → `maintenance` (affiche motif dans `note` et bloque le planning) ; `Réactiver` appelle `handleValidateCleaning` (`available`) · *Rupture* : impossible de mettre en maintenance un studio en `cleaning`, pas de suivi coûts/tickets liés à `expenses`. |
| **14. Gestion financière** | **Simulé en mémoire** | *Acteur* : `manager` / `admin` (vue complète), `receptionist` (petite caisse filtrée uniquement) · *Interface* : `DashboardView` (tableau multi-résidences) + `ExpensesView` · *Effet* : agrégation en direct `CA encaissé - Dépenses = Bénéfice net` · *Rupture* : champ justificatif non enregistré dans `ExpensesView` ; aucun filtrage par période (mois/année) ; aucun export PDF/Excel. |

---

## 8. Analyse du design et des interfaces

### 8.1. Identité visuelle actuelle (post-refonte Hotella × The Royal)
Définie de façon centralisée dans `:root` de **`app/globals.css`** (lignes 9–62) et documentée dans **`PERSONNALISATION.md`** et **`doc/DESIGN_SYSTEM.md`** :

- **Palette principale (HEX exacts)** :
  - Bleu pastel (menu latéral, accents) : `#A6C5FE` (`--brand-pastel`)
  - Bleu nuit (texte fort, boutons principaux, en-têtes tableaux) : `#012845` (`--brand-navy`) / survol `#023962`
  - Bleu ciel (reflets & dégradés KPI principal / graphiques) : `#BDE7FF` (`--brand-sky`)
  - Surfaces et cartes : `#FFFFFF` (`--surface`) / surface secondaire `#EEF4FA`
  - Fond de l'espace professionnel : `#F5F5F5` (`--canvas`)
  - Texte secondaire : `#516579` (`--muted`) / texte courant `#223C54`
  - Bordures discrètes : `#DCE5ED` (`--line`) / `#C1D0DE`
- **Palette sémantique des statuts** :
  - Disponible / Soldé / Logement prêt : texte `#0B5D40`, fond `#E8F7F0`, pastille `#109464`
  - Occupé / Séjour actif : texte `#012845`, fond `#E6F0FF`, pastille `#012845`
  - Réservé / Confirmé : texte `#14497A`, fond `#E8F5FF`, pastille `#2B79C2`
  - Ménage / En attente / Acompte : texte `#854D0E`, fond `#FEF7E0`, pastille `#D9820B`
  - Maintenance / Annulé / Erreur : texte `#9F1239`, fond `#FEECEF`, pastille `#DC264B`
- **Typographie** : police unique **`Manrope`** (`400`–`800`) chargée dans `app/layout.tsx`, avec `font-variant-numeric: tabular-nums lining-nums` sur tous les montants et tableaux.
- **Géométrie** : espacements `4 / 8 / 12 / 16 / 24 / 32 px`, cartes `18px`, modales `20px`, champs et boutons `11px`.

### 8.2. Structure UI & composants
- **Navigation & Sidebar** (`app/page.tsx`) : barre latérale fixe et sticky (`272px`) bleu pastel `#A6C5FE`, élément actif détaché sur blanc `#FFFFFF`, logo `Laafia So`, sélecteur d'établissement, 3 groupes (*Exploitation*, *Caisse & Sécurité*, *Administration globale*), tiroir mobile `<= 768px` avec backdrop.
- **Topbar** (`app/page.tsx`) : sticky blanche avec nom de l'établissement, date `Africa/Abidjan`, recherche globale, bouton principal « Nouvelle réservation », panneau Notifications et sélecteur de profil RBAC.
- **Tableaux de données & Planning** : en-têtes bleu nuit `#012845` texte blanc, scroll horizontal dans `.table-responsive` / `.calendar-grid-wrap`.
- **Graphiques** : barres CSS 7 jours dans `DashboardView` + barres d'occupation horizontales `.occ-bar-fill`.
- **Modales** : `.modal-backdrop` + `.modal-card` / `.modal-panel` (Fiche séjour, Check-out, Reçu, Création réservation/client/paiement/dépense/visiteur/résidence/studio, Édition tarifs, Maintenance).
- **Responsive** : breakpoints CSS définis à `1240px`, `960px` et `768px` (`app/globals.css`), masquant certains champs secondaires en liste mobile et passant les grilles en 2 puis 1 colonne. *(Note : non validé visuellement dans Chrome lors de cet audit en raison d'un blocage macOS, voir section 10).*

### 8.3. Incohérences visuelles et facilité de remplacement du design
- **Incohérences constatées** :
  - **Double système CSS** : Tailwind CSS v4 + `shadcn` sont importés en tête de `app/globals.css`, mais **99 % du style repose sur 3 168 lignes de CSS custom** et plusieurs `style={{ ... }}` inline restants dans les composants (`clients-view.tsx`, `dashboard-view.tsx`, `reservations-view.tsx`).
  - **Composants non factorisés** : aucune bibliothèque interne partagée de `Modal`, `Table`, `Badge`, `Input`, `Select`, `EmptyState` ou `Toast` — chaque vue réécrit son propre balisage de modale et de barre d'outils.
- **Facilité de remplacement du design sans toucher à la logique métier** : **moyenne à bonne pour le thème (couleurs/polices/rayons)** grâce aux variables CSS centralisées dans `app/globals.css`, mais **moyenne à faible pour une refonte structurelle** car les vues métier mélangent directement gestion d'état local, formulaires et classes CSS spécifiques (et `app/page.tsx` concentre 1 411 lignes mêlant shell UI et état global).

---

## 9. État d'avancement réel

> **Méthodologie :** les pourcentages ci-dessous sont des **ordres de grandeur indicatifs** évalués par rapport au **périmètre complet visé** (application professionnelle connectée en production + catalogue public voyageur multi-établissements décrit dans `Prompt_Antigravity_Hotella.md`). Par rapport au seul *prototype visuel de démonstration*, l'avancement serait supérieur ; par rapport à un *SaaS commercialisable multi-locataires*, le socle serveur reste entièrement à bâtir.

| Axe | Avancement estimé | Constat factuel |
|---|---|---|
| **Frontend (Espace professionnel)** | **~75 %** | 11 vues/modales complètes et design system cohérent ; manque routage par URL, composants UI factorisés, toasts, gestion d'erreurs réseau/chargement et espace voyageur public (0 %). |
| **Frontend (Espace public voyageur)** | **0 %** | Aucune page catalogue, recherche ou réservation publique n'existe. |
| **Backend / API** | **0 %** | Aucun Route Handler, aucune Server Action, aucune logique métier exécutée côté serveur. |
| **Base de données** | **~30 %** | Schéma initial `supabase/schema.sql` rédigé (9 tables + index), mais jamais exécuté/connecté, incomplet (pas de `profiles`, `studio_id` sur `reservations`, contraintes d'exclusion, médias) et politiques RLS non sécurisées (`USING (true)`). |
| **Authentification & RBAC** | **~10 %** | Modèle de rôles et UI de démonstration présents uniquement côté client ; aucune authentification ni autorisation serveur. |
| **Fonctionnalités métier** | **~50 %** *(en mémoire)* / **~0 %** *(persisté)* | Les règles d'exploitation comptoir (check-in 3 étapes, check-out + dépassement + ménage, planning 7j, petite caisse) sont codées côté client mais sans persistance ni atomicité serveur. |
| **Intégrations** | **~5 %** | `@vercel/analytics` branché en prod, client Supabase instancié mais inutilisé ; pas de Storage, pas de Realtime, pas d'e-mail/SMS/WhatsApp, pas d'export PDF/Excel. |
| **Tests automatisés** | **0 %** | Aucun test unitaire, d'intégration ou E2E. |
| **Responsive** | **~70 %** *(code)* | Media queries écrites pour desktop/tablette/mobile dans `app/globals.css`, mais non validées par tests visuels automatisés dans un navigateur. |
| **Déploiement / DevOps** | **~15 %** | Build production Webpack fonctionnel localement ; aucun Docker, aucune CI/CD, aucune gestion d'environnements staging/prod. |

---

## 10. Historique Git, tests exécutés & anomalies constatées

### 10.1. Historique Git et dernière session de développement
- **Branche active** : `main` (suivant `origin/main`).
- **Historique** : **1 seul commit** :
  - `11b93fe` — *« Initial commit - Laafia So plateforme de gestion de résidences »* (50 fichiers, 11 982 lignes) contenant la v1 du prototype (palette vert forêt / terracotta / sauge, documentation contractuelle `doc/`, schéma SQL initial).
- **Modifications locales non validées** (`git status -s`) :
  - **13 fichiers modifiés** : `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, `doc/DESIGN_SYSTEM.md`, et 9 composants métier (`checkin-wizard`, `checkout-modal`, `clients-view`, `expenses-view`, `payments-view`, `receipt-modal`, `reservations-view`, `studios-view`, `visitors-view`).
  - **5 éléments non suivis (untracked)** : `components/dashboard/dashboard-view.tsx`, `PERSONNALISATION.md`, `Prompt_Antigravity_Hotella.md`, ainsi que `AGENTS.md` et `CLAUDE.md` (générés automatiquement par `next dev` dans Next.js `16.3.3`).
- **Où vous en étiez lors de la dernière session** : vous veniez d'initialiser le dépôt localement (`pnpm install`, `.env.local`) et d'appliquer la refonte visuelle **Hotella × The Royal** en mode `REFONTE_EXISTANTE` (sans commit), avant de lancer le présent audit global pour planifier l'évolution du projet.
- **Marqueurs `TODO` / `FIXME` / `HACK`** : **aucun** trouvé dans `app/`, `components/`, `lib/` et `supabase/`.

### 10.2. Vérifications réellement exécutées vs constats de lecture de code

| Vérification | Type | Résultat réel |
|---|---|---|
| `pnpm exec tsc --noEmit` | **Exécuté localement** | **Réussi** (code de sortie 0, aucune erreur TypeScript). |
| `pnpm exec next build --webpack` | **Exécuté (session précédente, même code)** | **Réussi** en 1,8s (routes statiques `/` et `/_not-found` générées). |
| `pnpm build` (Turbopack par défaut) | **Exécuté (session précédente)** | **Échoué** : panic interne Turbopack sur `PostCssTransformedAsset` sous Node `v26.15.0` (*« node process exited before we could connect »*). Contournement vérifié : `--webpack`. |
| Démarrage serveur (`next dev` / `next start`) | **Exécuté (session précédente)** | **Réussi** (serveur prêt en 79–284 ms). |
| Vérification visuelle & clics dans Chrome (`390/768/1440 px`) | **Non exécuté (bloqué)** | Bloqué par une erreur de permission macOS (`EPERM` sur `~/Library/Application Support/Google/Chrome/DevToolsActivePort`). |
| Audit boutons sans action / champs non connectés / API | **Constaté par lecture du code** | Détail ci-dessous. |

### 10.3. Anomalies, boutons/champs défaillants et incohérences relevés dans le code
1. **Champ de formulaire non connecté** : dans `components/expenses/expenses-view.tsx` (L340), l'input *« Justificatif / Reçu »* n'a ni `value` ni `onChange` — la valeur saisie est perdue à la soumission.
2. **Prop `onCancel` non exposée** : `components/checkin/checkin-wizard.tsx` reçoit `onCancel` mais n'affiche aucun bouton « Annuler » pour quitter le wizard.
3. **Prop `stayDetails` morte** : `components/receipts/receipt-modal.tsx` déclare `stayDetails` mais ne l'affiche pas et `app/page.tsx` ne la passe pas.
4. **Désynchronisation Paiement ↔ Solde du séjour** : saisir un règlement depuis `PaymentsView` crée un `Payment` sans `stay_id` et ne met pas à jour `stays.balance_due` ni `stays.amount_paid` (`app/page.tsx` L1312).
5. **Note de ménage au check-out ignorée** : `CheckoutModal` saisit `cleaningNotes` mais ne le transmet pas à `onComplete` (`components/checkout/checkout-modal.tsx` L61).
6. **Collision multi-sites par numéro de studio** : `handleValidateCleaning`, `handleSetMaintenance`, `handleCompleteCheckin`, `handleCompleteCheckout`, `handleAddReservation`, `handleConfirmReservation`, `handleCancelReservation` et `handleOpenCheckout` (`app/page.tsx`) identifient les studios par `studio_number` seul et non par `studio.id`.
7. **En-tête du reçu codé en dur** : `components/receipts/receipt-modal.tsx` (L65) affiche systématiquement `Cocody, Abidjan` même pour Marcory ou Assinie.
8. **Journal d'audit incomplet** : seules 3 actions admin alimentent `auditLogs` ; aucun événement opérationnel (check-in, check-out, paiement, annulation, dépense) n'est journalisé.
9. **Masquage des erreurs TS au build** : `next.config.mjs` contient `typescript: { ignoreBuildErrors: true }`.
10. **Code mort & dépendances inutilisées** : `lib/supabase/client.ts`, `lib/store.ts` (`canPerformAction`), `lib/utils.ts` (`cn`), `components/ui/button.tsx` (`@base-ui/react`, `class-variance-authority`, `shadcn`) ne sont utilisés nulle part.
11. **Rebranding partiellement inachevé** : `lib/store.ts` utilise encore des adresses e-mail démo `@maisonlagune.ci` et `doc/CONTEXTE_PROJET.md` parle de « Maison Lagune » alors que le produit s'appelle « Laafia So ».

---

## 11. Diagnostic d'expert & recommandations d'évolution

### Forces
- **Compréhension métier très solide du terrain ivoirien** : tarification flexible (horaire, journalier, hebdo, mensuel), modes de paiement locaux (Wave, OM, MTN, Moov, espèces), bascule obligatoire en ménage après check-out, calcul des dépassements horaires, cloisonnement petite caisse réceptionniste, registre sécurité visiteurs.
- **Interface professionnelle cohérente et lisible** : design system centralisé (`app/globals.css` + `PERSONNALISATION.md`), statuts dissociés (réservation / ménage / paiement / maintenance), tableau de bord et planning 7 jours exploitables.
- **TypeScript strict propre** (`tsc --noEmit` à 0 erreur) et schéma PostgreSQL de départ clair et lisible.

### Faiblesses & dettes techniques majeures
- **Application 100 % front-end en mémoire** : zéro backend, zéro persistance, zéro sécurité serveur.
- **Monolithe `app/page.tsx` (1 411 lignes) sans routage Next.js** : toutes les vues vivent sur `/` via `useState`, empêchant les liens profonds (`/studios`, `/reservations`, `/clients/[id]`), le chargement asynchrone par page, les Server Components et la séparation propre entre espace public et espace pro.
- **Couche CSS hypertrophiée (3 168 lignes) cohabitant avec Tailwind v4 inutilisé** : complexifie la maintenance et augmente la taille du bundle CSS.
- **Schéma SQL non prêt pour un SaaS multi-locataires** : manque l'isolation par organisation (`organizations` / `tenant_id`), la table `profiles`, les contraintes d'exclusion anti-double réservation, et des politiques RLS strictes.

### Aptitude à évoluer vers un SaaS multi-établissements
Le projet **peut tout à fait évoluer vers un SaaS multi-établissements sans repartir de zéro**, à condition de :
1. **Conserver** les vues métier, le vocabulaire, les parcours comptoir et le design system.
2. **Ne pas construire directement le backend dans le monolithe `app/page.tsx`** : introduire un vrai routage App Router avec groupes de routes distincts :
   - `(public)/` : catalogue voyageur, recherche par ville/dates/budget, fiche hébergement, tunnel de réservation.
   - `(auth)/` : connexion, inscription professionnel/voyageur, récupération de mot de passe.
   - `(pro)/dashboard/...` : espace gestionnaire & réception (layout avec sidebar bleu pastel).
   - `(admin)/platform/...` : administration centrale de la plateforme (validation des établissements, supervision globale).
3. **Remplacer le `useState` global** par des services serveur (Next.js Server Actions / Route Handlers + Supabase SSR `@supabase/ssr`) avec validation Zod, transactions SQL atomiques et RLS strict basé sur `auth.uid()` et les droits d'appartenance à un établissement.

---

## 12. Éléments à conserver absolument

1. **Identité de marque** : nom **Laafia So**, logo (`public/logo.png`), devise **FCFA (XOF)**, fuseau **`Africa/Abidjan`**, langue française.
2. **Design system centralisé** : tokens CSS de `app/globals.css` (palette **The Royal** `#A6C5FE` / `#012845` / `#BDE7FF` / `#FFFFFF` / `#F5F5F5`, police `Manrope`, chiffres tabulaires) et guide `PERSONNALISATION.md`.
3. **Règles métier terrain validées** :
   - Cycle de statut strict des logements (`available` / `reserved` / `occupied` / `cleaning` obligatoire après check-out / `maintenance`).
   - Distinction explicite entre statut de réservation, état du ménage, état du paiement et maintenance.
   - Règle des nuits (arrivée incluse, départ exclu) et tolérance des séjours contigus.
   - Check-in guidé en 3 étapes + check-out avec calcul automatique des dépassements horaires.
   - Cloisonnement petite caisse / fournitures pour le rôle réceptionniste (masquage des salaires et grosses factures).
   - Registre sécurité des visiteurs et reçus internes numérotés imprimables.
4. **Fondations techniques** : Next.js App Router, React 19, TypeScript `strict`, `lucide-react`, et base PostgreSQL via Supabase (`supabase/schema.sql` comme point de départ à enrichir par migrations additives).

---

## 13. Synthèse priorisée des travaux restant à réaliser

### Phase 1 — Assainissement & socle de données sécurisé (Critique / P0)
1. **Refactorer le schéma PostgreSQL (migrations additives)** : ajouter `organizations` (ou `tenants`), `profiles`, `organization_members` / `residence_staff`, ajouter `studio_id` + `channel` + `expires_at` sur `reservations`, `residence_id` (ou `organization_id`) sur `clients`, contrainte `EXCLUDE USING gist` anti-double réservation, et **réécrire intégralement les politiques RLS** par rôle et établissement.
2. **Mettre en place l'authentification réelle (`@supabase/ssr` + Supabase Auth)** : login sécurisé, middleware de protection des routes, gestion des sessions et contrôle RBAC côté serveur (clarifier définitivement si `manager` est en lecture seule ou en édition).
3. **Découper `app/page.tsx` en routes App Router** (`/login`, `/pro/dashboard`, `/pro/studios`, `/pro/reservations`, `/pro/checkin`, `/pro/clients`, `/pro/payments`, `/pro/expenses`, `/pro/visitors`, `/pro/admin`).
4. **Corriger les bugs métier identifiés** : identifier les studios par `id` (et non `number`), synchroniser tout paiement saisi dans `PaymentsView` avec `stay.balance_due`, câbler le champ justificatif de `ExpensesView`, transmettre `cleaningNotes` au check-out, rendre l'en-tête de `ReceiptModal` dynamique par résidence, journaliser toutes les actions dans `audit_logs`, et retirer `ignoreBuildErrors: true` dans `next.config.mjs`.

### Phase 2 — Connexion complète de l'espace professionnel (P1)
5. **Brancher toutes les opérations CRUD sur Supabase** (avec états de chargement, gestion d'erreurs, toasts de confirmation et protection idempotente contre les doubles clics sur les paiements).
6. **Activer Supabase Storage & Realtime** : upload des photos de logements et pièces d'identité ; mise à jour temps réel du statut des logements entre réception et entretien.
7. **Compléter les livrables contractuels** : filtrage financier par période (jour/semaine/mois/année) et exports PDF / Excel.

### Phase 3 — Portail public voyageur & plateforme multi-établissements (P1 / P2)
8. **Créer l'espace public voyageur** (sans sidebar réception) : recherche par ville, quartier, dates, capacité et budget ; fiches logements avec photos et calcul transparent par nuit ; création de réservation soumise à vérification atomique serveur des disponibilités partagées avec la réception.
9. **Mettre en place le cycle de publication des annonces** (brouillon / soumis / publié) et l'expiration automatique des demandes `pending`.
10. **Ajouter une suite de tests & qualité** : tests unitaires (calculs nuits, chevauchements, soldes, dépassements), tests d'intégration RLS/API (isolation multi-établissements et concurrence), tests E2E Playwright sur `390 / 768 / 1440 px`, plus pipeline CI et configuration de déploiement.

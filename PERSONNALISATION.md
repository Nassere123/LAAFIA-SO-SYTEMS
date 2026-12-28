# Guide de Personnalisation — Laafia So (Template Hotella × Palette The Royal)

Ce document recense **les emplacements exacts** pour personnaliser l’identité visuelle, la marque, les menus, les composants et l’ordre des indicateurs sans casser la logique métier.

---

## 1. Palette de couleurs & dégradés

Tout le thème est centralisé dans les variables CSS `:root` de [app/globals.css](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/globals.css) (lignes 9 à 62) :

| Usage | Variable CSS | Valeur par défaut |
|---|---|---|
| Menu latéral et accents principaux | `--brand-pastel` | `#A6C5FE` |
| Texte fort, boutons principaux, en-têtes de tableaux | `--brand-navy` | `#012845` |
| Survol des boutons principaux | `--brand-navy-hover` | `#023962` |
| Reflets et dégradés légers | `--brand-sky` | `#BDE7FF` |
| Surfaces et cartes | `--surface` | `#FFFFFF` |
| Fond de l’espace professionnel | `--canvas` | `#F5F5F5` |
| Texte secondaire | `--muted` | `#516579` |
| Bordures discrètes | `--line` | `#DCE5ED` |
| Dégradé KPI principal | `--gradient-kpi-primary` | `linear-gradient(135deg, #a6c5fe 0%, #bde7ff 100%)` |
| Dégradé barres graphiques | `--gradient-chart-bar` / `--gradient-chart-bar-soft` | `#012845` / `#A6C5FE → #BDE7FF` |

### Couleurs de statuts dissociés
Toujours dans `:root` de [app/globals.css](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/globals.css) :
* Disponible / Soldé / Logement prêt : `--status-available-*`
* Occupé / Séjour actif : `--status-occupied-*`
* Réservé / Confirmé : `--status-reserved-*`
* Ménage en cours / En attente / Acompte : `--status-cleaning-*`
* Maintenance / Annulé / Erreur : `--status-maintenance-*`

---

## 2. Typographie, rayons et espacements

* **Police principale (`Manrope`)** :
  * Chargement Google Fonts dans [app/layout.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/layout.tsx) (balise `<link>` dans `<head>`).
  * Déclaration des variables `--font-sans` et `--font-numeric` dans [app/globals.css](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/globals.css).
  * Chiffres à largeur fixe (`tabular-nums lining-nums`) appliqués automatiquement aux indicateurs, montants FCFA, tableaux et reçus.
* **Espacements (grille 4–32 px)** : `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-6` (`24px`), `--space-8` (`32px`) dans [app/globals.css](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/globals.css).
* **Rayons de bordure** :
  * Champs & boutons : `--radius-field` (`11px`, plage 10–12 px).
  * Cartes & blocs : `--radius-card` (`18px`, plage 16–20 px).
  * Modales : `--radius-modal` (`20px`).

---

## 3. Logo, nom commercial et métadonnées

* **Fichier logo** : [public/logo.png](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/public/logo.png) (remplacer l’image en conservant le nom `logo.png` met à jour automatiquement la sidebar, l’écran de connexion, le favicon et les reçus imprimables).
* **Titre navigateur & thème mobile** : [app/layout.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/layout.tsx) (`metadata.title`, `viewport.themeColor`).
* **Nom affiché dans la sidebar & l’écran de connexion** : composants `Sidebar` et `LoginView` dans [app/page.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/page.tsx).
* **En-tête des reçus internes** : [components/receipts/receipt-modal.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/receipts/receipt-modal.tsx).

---

## 4. Libellés de menu et navigation

* **Entrées du menu latéral (`operationItems`, `financeItems` et section Administration)** : fonction `Sidebar` dans [app/page.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/page.tsx).
* **Titres et sous-titres de chaque écran** : objet `titles`, `subtitles` et `eyebrows` dans `PageHeader` ([app/page.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/page.tsx)).
* **Action principale de la barre supérieure (« Nouvelle réservation »)** : composant `TopBar` dans [app/page.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/page.tsx).

---

## 5. Ordre et calcul des indicateurs du Tableau de bord

Tous les indicateurs du premier écran se trouvent dans [components/dashboard/dashboard-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/dashboard/dashboard-view.tsx) :
1. **Logements libres ce soir** (`.metric.accent` avec dégradé `#A6C5FE → #BDE7FF`) → ouvre `studios` filtré sur `Disponible`.
2. **Arrivées attendues** → ouvre `reservations` filtrées sur `À confirmer / Confirmée`.
3. **Départs prévus** → ouvre `studios` filtré sur `Occupé`.
4. **Solde à encaisser** (somme réelle des `balance_due` des séjours actifs) → ouvre `payments`.

Pour modifier leur ordre, réorganisez les 4 `<button className="metric">` en haut du JSX de `DashboardView`.

---

## 6. Composants partagés & écrans métier

| Module | Fichier |
|---|---|
| Shell, Sidebar, Topbar, Notifications, Connexion | [app/page.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/app/page.tsx) |
| Tableau de bord Hotella (KPI, Occupation 7j, Demandes, Arrivées, Fiche séjour) | [components/dashboard/dashboard-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/dashboard/dashboard-view.tsx) |
| Logements, ménage, maintenance & tarifs | [components/studios/studios-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/studios/studios-view.tsx) |
| Réservations (Liste + Planning calendrier + contrôle chevauchements) | [components/reservations/reservations-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/reservations/reservations-view.tsx) |
| Check-in comptoir (3 étapes) | [components/checkin/checkin-wizard.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/checkin/checkin-wizard.tsx) |
| Check-out & dépassements horaires | [components/checkout/checkout-modal.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/checkout/checkout-modal.tsx) |
| Répertoire clients & historique | [components/clients/clients-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/clients/clients-view.tsx) |
| Caisse & encaissements | [components/payments/payments-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/payments/payments-view.tsx) |
| Reçu interne imprimable | [components/receipts/receipt-modal.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/receipts/receipt-modal.tsx) |
| Dépenses & petite caisse | [components/expenses/expenses-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/expenses/expenses-view.tsx) |
| Registre visiteurs | [components/visitors/visitors-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/visitors/visitors-view.tsx) |
| Administration globale (Sites, Tarifs, Audit, RBAC) | [components/admin/admin-view.tsx](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/components/admin/admin-view.tsx) |
| Devise (`FCFA`), données de démo & utilitaires | [lib/store.ts](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/lib/store.ts) |


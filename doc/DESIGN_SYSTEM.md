# Design System & Principes de Design Thinking — Maison Lagune

Ce document constitue la **charte de référence technique et ergonomique** de l'application de gestion de résidence.  
Son objectif est de garantir une **continuité visuelle et fonctionnelle totale** avec la maquette déjà en place dans le projet, afin de **préserver l'identité de marque unique de « Maison Lagune » et de ne jamais dénaturer l'application** avec des éléments hétérogènes, des bibliothèques externes non concertées ou des icônes générées par IA sans cohérence stylistique.

---

## 1. Philosophie & Design Thinking

L'expérience utilisateur (UX) est pensée pour répondre aux contraintes réelles du terrain dans une résidence meublée de standing à Abidjan :

### 1.1. Les Personas et Leurs Besoins
1. **La Réceptionniste (ex. Mariam A.) — Au comptoir** :
   - *Contexte* : Accueille les clients physiquement, souvent avec des bagages et dans le rush des arrivées/départs.
   - *Exigence UX* : **Zéro latence, zéro friction**. Le check-in doit pouvoir être finalisé en moins de 60 secondes en 3 étapes évidentes.
   - *Visibilité* : L'état d'occupation des 8 studios doit être immédiatement perceptible dès le premier coup d'œil, sans avoir à ouvrir plusieurs sous-menus.

2. **Le Gérant — En mobilité ou en synthèse** :
   - *Contexte* : Consulte l'application depuis son bureau, sa tablette ou son smartphone pour évaluer la santé de la résidence.
   - *Exigence UX* : Des indicateurs financiers nets clairs (**Chiffre d'affaires encaissé, Total des dépenses, Bénéfice net réel**), le taux d'occupation et la sécurité des lieux (nombre de clients et de visiteurs présents).

3. **L'Administrateur — En configuration** :
   - *Contexte* : Paramètre les tarifs des studios, gère les accès des collaborateurs et supervise la traçabilité des opérations.
   - *Exigence UX* : Interfaces de paramétrage intuitives, journal d'audit chronologique transparent et formulaires bien guidés.

### 1.2. Règles d'Or Fondamentales
- 🔒 **Respect strict de l'architecture CSS existante** : Ne pas réinventer les styles ; réutiliser rigoureusement les classes et variables définies dans `app/globals.css`.
- 🎨 **Cohérence chromatique** : N'utiliser aucune couleur en dehors de la palette définie (bannir les bleus, rouges vifs ou violets génériques).
- 🧩 **Uniformité de l'iconographie** : Utiliser **exclusivement** la bibliothèque `lucide-react` avec une graisse de trait cohérente (`stroke-width: 1.5` par défaut).
- 📱 **Responsive First** : Chaque composant doit fonctionner fluidement sur Desktop (1440px), Tablette (1100px) et Mobile (760px).

---

## 2. Fondations Visuelles (Tokens CSS)

Les variables fondamentales sont déclarées dans `:root` au sein de `app/globals.css` :

### 2.1. Palette Chromatique Officielle

| Token CSS | Code HEX | Nom descriptif | Usage fonctionnel dans l'application |
| :--- | :--- | :--- | :--- |
| `--ink` | `#263b3a` | **Vert Forêt Sombre** | Couleur principale de texte, boutons primaires (`primary-button`), badge avatar, typographie H1 |
| `--muted` | `#71807b` | **Gris-Vert Minéral** | Textes secondaires, sous-titres, libellés d'en-tête (`eyebrow`), icônes passives, bordures subtiles |
| `--line` | `#dbe4df` | **Filet Gris Doux** | Bordures de cartes (`section-block`), séparateurs de tableau, lignes de stepper |
| `--surface`| `#ffffff` | **Blanc Pur** | Fond des cartes, fond de la barre latérale, fond des fiches d'action |
| `--canvas` | `#f6f8f6` | **Écru / Ivoire Pâle** | Fond d'écran général de l'application (donne un aspect chaleureux et haut de gamme) |
| `--sage` | `#e5eee9` | **Vert Sauge Doux** | Item actif du menu, fond de l'encart résumé (`stay-summary`), survol des tuiles de studio |
| `--accent` | `#bd6b4a` | **Terracotta Chaud** | Couleur d'accentuation signature : logo, indicateur de sélection, métriques clés, boutons d'action rapide |
| `--accent-soft` | `#f5e7e0` | **Terracotta Pâle** | Fonds légers d'icônes, bordures de logo, pastilles douces |

### 2.2. Couleurs Sémantiques des Statuts de Studios

Chaque studio arbore une puce colorée (`status-dot`) et un badge (`status-pill`) dont la couleur est strictement codifiée :

| Statut Métier | Classe CSS | Code HEX | Signification terrain |
| :--- | :--- | :--- | :--- |
| **Disponible** | `.available` | `#5e9479` (Vert doux) | Studio propre, libre, prêt pour un check-in immédiat |
| **Occupé** | `.occupied` | `#4a706d` (Bleu-vert canard) | Client actuellement en séjour dans le studio |
| **Réservé** | `.reserved` | `#bd6b4a` (Terracotta) | Bloqué pour une arrivée future planifiée |
| **En nettoyage** | `.cleaning` | `#c39d54` / `#ae8540` (Or ambré) | Libéré suite à un check-out, en attente de remise en état |
| **En maintenance**| `.maintenance` | `#9b6b72` (Vieux rose / bordeaux)| Indisponible pour cause de réparation (clim, plomberie, etc.) |

---

## 3. Typographie & Hiérarchie de Texte

L'application marie l'élégance hôtelière d'un **Serif** chaleureux avec la lisibilité nette d'un **Sans-Serif** contemporain.

### 3.1. Polices de Caractères
- **Titres, Chiffres clés et Identité** : `Georgia, 'Times New Roman', serif`
  - Utilisé pour : Titres de page `h1`, montants financiers en vedette (`strong` dans `.metric`), intitulé des studios.
  - Caractère : Raffiné, premium, accueillant.
- **Interface, Formulaires, Tableaux et Métadonnées** : `Arial, sans-serif`
  - Utilisé pour : Libellés de champs, boutons, textes de tableaux, filtres, descriptions d'aide.
  - Caractère : Lisible, précis, direct.

### 3.2. Échelle Typographique Standard
- **Sur-titre de contexte (`.eyebrow`, `.nav-label`)** :
  ```css
  font-family: Arial, sans-serif;
  font-size: 10px;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--muted);
  ```
- **Titre de page (`h1`)** :
  ```css
  font-family: Georgia, serif;
  font-size: clamp(29px, 3vw, 38px);
  font-weight: 500;
  letter-spacing: -.035em;
  color: var(--ink);
  ```
- **Titre de section (`h2`, `h3`)** :
  ```css
  font-family: Georgia, serif;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -.025em;
  ```
- **Montant KPI (`.metric strong`)** :
  ```css
  font-family: Georgia, serif;
  font-size: 24px;
  font-weight: 500;
  letter-spacing: -.03em;
  ```

---

## 4. Bibliothèque d'Icônes (`lucide-react`)

Pour éviter toute dénaturation esthétique, **seules les icônes de la suite Lucide** sont autorisées, avec un style linéaire sobre.

### Répertoire d'icônes par domaine fonctionnel :
| Section / Fonction | Icône Lucide recommandée | Rôle visuel |
| :--- | :--- | :--- |
| **Identité de marque** | `<Sparkles />` | Symbole de standing et d'excellence |
| **Tableau de bord** | `<House />` | Accueil et vue générale de la résidence |
| **Studios** | `<BedDouble />` | Hébergement, chambres et unités de location |
| **Réservations** | `<CalendarDays />` | Calendrier, prévisions et planification |
| **Clients résidents** | `<UsersRound />` | Base clients et fidélité |
| **Visiteurs externes** | `<UserRound />` | Registre de sécurité des visiteurs d'un jour |
| **Paiements & Encaissements**| `<WalletCards />` | Règlements Mobile Money (Wave, OM, MTN) et CB |
| **Chiffre d'affaires / Espèces**| `<CircleDollarSign />` | Métrique de chiffre d'affaires et caisse |
| **Dépenses & Sorties** | `<ReceiptText />` | Factures fournisseurs, entretien, charges |
| **Check-in (Arrivée)** | `<DoorOpen />` | Formalisation d'entrée dans le studio |
| **Check-out (Départ)** | `<LogOut />` / `<DoorClosed />` | Formalisation de sortie et libération |
| **Nettoyage / Entretien** | `<Sparkles />` | Indication de studio à préparer |
| **Actions d'avancement** | `<ArrowRight />` | Navigation, validation d'étape, ouverture de fiche |
| **Recherche & Filtres** | `<Search />`, `<ChevronDown />` | Barre d'outils et sélecteurs de statuts |
| **Notifications & Alertes**| `<Bell />` | Rappels d'expiration et dépassements |
| **Paramètres système** | `<Settings />` | Configuration administrative |

---

## 5. Composants UI & Patrons d'Interaction

### 5.1. Barre Latérale (`Sidebar`)
- Largeur fixe : `256px`. Fond : `var(--surface)`.
- Éléments ordonnés :
  1. **Bloc Marque** : Icône `<Sparkles />` dans son encart carré bordé terracotta + « Maison Lagune / Gestion résidence ».
  2. **Propriété active** : Sélecteur discret avec `<House />` mentionnant « Résidence Cocody / Abidjan, Côte d'Ivoire ».
  3. **Navigation principale** : Liste ordonnée de boutons avec icône et libellé. L'élément actif prend la classe `.active` avec fond `var(--sage)` et texte `var(--ink)`.
  4. **Pied de sidebar** : Accès Paramètres, encart de rassurance (« Tout est en ordre ») et bouton de Déconnexion.
- *Sur mobile* : Masquage en panneau coulissant gauche (`transform: translateX(-100%)`), déclenché par un bouton burger (`<Menu />`).

### 5.2. Cartes Métriques (`Metric`)
- Présentation en grille à 4 colonnes (2 colonnes sur tablette/mobile).
- Structure :
  - Ligne haute : Libellé en majuscule discrète à gauche, icône thématique à droite.
  - Valeur centrale : Chiffre ou montant mis en avant en grand format.
  - Ligne basse : Complément contextuel en gris (`detail`).
- Variante `.accent` : Utilisée pour la métrique maîtresse (Chiffre d'affaires du jour) avec un liseré supérieur terracotta de `3px`.

### 5.3. Grille des 8 Studios (`StudioGrid` & `StudioTile`)
- Affiche instantanément l'intégralité des 8 studios de la résidence sans pagination.
- Chaque tuile comprend :
  - Le numéro du studio (ex. `01`, `02`).
  - La pastille de couleur (`status-dot`) correspondant au statut réel.
  - Le nom du statut (`Disponible`, `Occupé`, etc.).
  - Le nom du client en cours ou le tarif journalier / motif d'indisponibilité.
- Légende claire sous la grille rappelant le nombre de studios par statut.

### 5.4. Formulaire de Check-in & Volet Latéral (`CheckinView`)
- Organisation en deux colonnes :
  - **Colonne gauche (Formulaire interactif en 3 étapes)** :
    - *Étape 1* : Identification du client (Recherche ou nouveau client, nom, téléphone, type de pièce, numéro, antécédent client fidèle).
    - *Étape 2* : Choix du studio (filtre sur les studios disponibles), type de tarif (journalier, horaire, mensuel), date et durée prévue.
    - *Étape 3* : Enregistrement du paiement (mode : Wave, Orange Money, MTN, Espèces ; montant reçu, reste dû éventuel, mention clé remise).
  - **Colonne droite (`stay-summary`)** :
    - Fond coloré apaisant `var(--sage)`.
    - Résumé dynamique en direct : studio sélectionné, durée, montant total calculé automatiquement, acompte versé et solde restant.

### 5.5. Tableaux et Listes avec Barre d'Outils Standard
- Chaque module de liste (Studios, Réservations, Clients, Dépenses, Visiteurs) partage la même anatomie :
  - **Champ de recherche** à gauche avec icône `<Search />` et fond blanc bordé.
  - **Filtre déroulant** à droite avec flèche discrète `<ChevronDown />`.
  - **Lignes de données (`*-row`)** avec numéro en terracotta, détails structurés, badge de statut (`status-pill`), et bouton d'action avec `<ArrowRight />`.

---

## 6. Principes d'Intégration pour les Nouveaux Écrans

Lors de l'implémentation des vues à venir (**Réservations, Clients, Paiements, Visiteurs, Dépenses, Rapports**), veiller impérativement aux points suivants :

1. **Pas de style ad-hoc** : Ne pas injecter de classes Tailwind exotiques (`bg-indigo-600`, `text-purple-500`, etc.). Utiliser les classes sémantiques ou appliquer les variables de couleur :
   - Fond d'action : `var(--ink)` ou `var(--accent)`.
   - Surfaces : `var(--surface)` avec bordure `1px solid var(--line)`.
   - Badges et accents doux : `var(--sage)` ou `var(--accent-soft)`.
2. **Cohérence des formats monétaires** :
   - Toujours formater les montants en Francs CFA selon les usages : `105 000 FCFA` (espace insécable entre les milliers et suffixe en majuscules).
3. **Gestion des dates locales** :
   - Affichage en français contextuel (ex. `Mardi 22 septembre 2026`, `Jusqu'au 24 sept.`).
4. **Comportement des boutons** :
   - Le bouton principal d'une vue utilise `.primary-button` et se termine systématiquement par l'icône `<ArrowRight />` pour marquer l'élan d'action.
   - Les actions secondaires ou liens d'ouverture utilisent `.text-button`.

---

## 7. Résumé des Fichiers Clés du Design System
- **Styles globaux & variables** : [app/globals.css](file:///c:/Users/dogni/OneDrive/Dokumente/gestion-residence-meublee%20app/app/globals.css)
- **Composant Page d'accueil / Tableau de bord** : [app/page.tsx](file:///c:/Users/dogni/OneDrive/Dokumente/gestion-residence-meublee%20app/app/page.tsx)
- **Composants Primitifs d'Interface** : [components/ui/button.tsx](file:///c:/Users/dogni/OneDrive/Dokumente/gestion-residence-meublee%20app/components/ui/button.tsx)
- **Configuration des icônes et classes** : [package.json](file:///c:/Users/dogni/OneDrive/Dokumente/gestion-residence-meublee%20app/package.json)

# Design System — Laafia So (Structure Hotella × Palette The Royal)

Ce document résume l’architecture visuelle retenue pour l’espace professionnel **Laafia So**, alignée sur la structure **Hotella** et la palette **The Royal** (bleu pastel & bleu nuit). Pour le guide complet de personnalisation par fichier, consulter [PERSONNALISATION.md](file:///Users/odaceconsulting/Desktop/dossier-de-nassere/LAAFIA-SO-SYTEMS/PERSONNALISATION.md).

## 1. Palette Chromatique Officielle

| Rôle | Variable CSS | HEX |
|---|---|---|
| Menu latéral & accents principaux | `--brand-pastel` | `#A6C5FE` |
| Texte fort, boutons principaux, en-têtes tableaux | `--brand-navy` | `#012845` |
| Reflets & dégradés légers | `--brand-sky` | `#BDE7FF` |
| Surfaces & cartes | `--surface` | `#FFFFFF` |
| Fond de l’espace professionnel | `--canvas` | `#F5F5F5` |
| Texte secondaire | `--muted` | `#516579` |
| Bordures discrètes | `--line` | `#DCE5ED` |

* Textes **bleu nuit** (`#012845`) sur **bleu pastel** (`#A6C5FE`) et élément actif du menu sur **blanc** (`#FFFFFF`).
* Textes **blancs** (`#FFFFFF`) sur **bleu nuit** (`#012845`) (boutons principaux et en-têtes de tableaux).
* Dégradés réservés exclusivement à l’indicateur principal du tableau de bord et aux graphiques.

## 2. Typographie & Densité

* **Titres éditoriaux (`--font-display`)** : `Playfair Display` (`500`–`700`) pour les héros, titres d’établissements, cartes vitrines et modales.
* **Interface & Montants (`--font-sans` / `--font-numeric`)** : `DM Sans` (`400`–`700`), avec `font-variant-numeric: tabular-nums lining-nums` sur tous les montants en FCFA et dates.
* **Accent Champagne discret (`--brand-gold`)** : `#B8925A` pour les notes voyageurs, badges *Coup de cœur* et sur-titres éditoriaux.
* **Photographies hôtelières** : 15 visuels haute qualité stockés dans `public/images/` et répartis sur le catalogue public, les destinations phares, les galeries de fiche, les cartes de logements, l’espace voyageur et l’administration.

## 3. Séparation des Statuts Métier

Les statuts de **réservation**, **ménage**, **paiement** et **maintenance** sont toujours dissociés et accompagnés d’un libellé explicite (ex. une arrivée peut afficher simultanément *Réservation confirmée*, *Ménage en cours* et *Acompte mentionné*).

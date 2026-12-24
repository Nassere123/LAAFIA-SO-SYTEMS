# Guide de personnalisation — Laafia So V2

Toute l’identité visuelle (palette The Royal × structure Hotella) est centralisée afin qu’un seul changement se propage dans les 4 espaces (**Site public**, **Espace voyageur**, **Espace professionnel**, **Administration ODACE**) sans retoucher chaque page.

## Fichiers clés

| Élément à modifier | Chemin exact |
| --- | --- |
| Couleurs, dégradés, rayons, espacements, ombres, largeur du menu | `src/styles/tokens.css` |
| Miroir TypeScript du thème | `src/config/theme.ts` |
| Styles globaux & classes réutilisables (`.ds-btn`, `.ds-card`, `.ds-kpi`, `.ds-table`, `.pro-shell`) | `src/styles/globals.css` |
| Nom de la marque, logo, devise (`FCFA`), fuseau (`Africa/Abidjan`), règles par défaut | `src/config/brand.ts` |
| Menu latéral professionnel & ordre des 4 indicateurs | `src/config/navigation.ts` |
| Police principale (**Manrope**) | `src/app/layout.tsx` |
| Galerie visuelle de tous les composants (développement uniquement) | `src/app/dev/design-system/page.tsx` → `/dev/design-system` |

## Exemples rapides

- **Changer la couleur principale bleu nuit** : modifier `--brand-navy` dans `src/styles/tokens.css`.
- **Changer le fond du menu latéral** : modifier `--brand-pastel` dans `src/styles/tokens.css`.
- **Remplacer le logo** : remplacer `public/logo.png` ou changer `logoPath` dans `src/config/brand.ts`.
- **Renommer ou réordonner un lien du menu pro** : éditer `proNavigationItems` dans `src/config/navigation.ts`.
- **Changer l’ordre des 4 cartes KPI** : éditer `dashboardKpiOrder` dans `src/config/navigation.ts`.

# Laafia So — Vision produit et feuille de route de développement

Tu travailles dans mon projet existant **Laafia So**, dépôt identifié dans l’audit sous le nom `LAAFIA-SO-SYTEMS`. Interviens comme architecte logiciel, développeur full stack et spécialiste des opérations hôtelières. Communique en français.

**Mode de départ = CADRAGE**  
**Premier lot de réalisation = 1**

En mode `CADRAGE`, vérifie rapidement la correspondance entre l’audit et le dépôt actuel. Rédige le plan d’exécution demandé à la section 10. Ne modifie ni le code applicatif, ni les données, ni les dépendances. Le rapport d’audit existe déjà, inutile de le recommencer.

Quand je te demande `RÉALISATION — LOT N`, exécute le lot indiqué dans le dépôt, vérifie ses critères de réception et actualise la feuille de route. Si j’indique le mode et le lot dans mon message, cette indication prévaut sur les valeurs ci-dessus. En mode réalisation, produis du code et des tests exécutables.

## 1. Ce que je veux construire

Je veux faire de Laafia So une plateforme ivoirienne qui associe une **place de marché de réservation directe** et un **logiciel de gestion hôtelière**. Plusieurs exploitants indépendants pourront s’inscrire, présenter leurs hébergements aux voyageurs et gérer leurs opérations au quotidien.

Un propriétaire de résidences doit pouvoir gérer ses trois sites avec un même compte. Un hôtel indépendant doit pouvoir rejoindre la même plateforme sans partager ses fichiers clients, ses tarifs internes, ses recettes ou son personnel avec ce propriétaire. Un voyageur, lui, doit pouvoir comparer les offres publiées de ces deux professionnels et retrouver ses propres séjours dans un seul espace.

Le principe central est simple. **Un logement physique possède un seul planning, quel que soit le canal de réservation.** Une réservation faite en ligne arrive directement dans le logiciel du bon établissement. La réception n’a rien à ressaisir. Une réservation au comptoir, par téléphone ou issue d’un échange WhatsApp saisi manuellement modifie les disponibilités en ligne.

### Scénario de référence

1. Une résidencière crée son organisation et enregistre une résidence à Cocody et une autre à Marcory. Les deux possèdent un studio 01.
2. Un hôtelier indépendant ajoute un hôtel à Grand-Bassam avec une chambre 01. Les trois logements restent distincts.
3. Après validation de l’établissement, la résidencière publie le studio 01 de Cocody avec photos, capacité, équipements, conditions et tarif de 45 000 FCFA par nuit.
4. Un voyageur cherche un logement à Cocody du 10 au 12 janvier 2027 pour deux personnes. Il voit deux nuits, un total de 90 000 FCFA et les conditions avant de soumettre sa demande. Utilise des dates équivalentes futures si nécessaire.
5. La réception de Cocody reçoit cette demande dans son tableau de bord et son planning. Le créneau est protégé. Les studios de Marcory et de Grand-Bassam restent inchangés.
6. La réception confirme. Le voyageur voit la confirmation dans « Mes réservations ». Un acompte réellement reçu de 40 000 FCFA est enregistré une seule fois. Le solde de 50 000 FCFA apparaît partout.
7. À l’arrivée, le réceptionniste ouvre la réservation préremplie dans l’assistant existant, vérifie le client et la disponibilité, retrouve l’acompte et remet la clé. Au départ, il règle le solde éventuel, remet le reçu et transmet la note de ménage.
8. Le logement passe en ménage. Une nouvelle arrivée le 12 reste possible aux horaires compatibles, mais la clé ne peut être remise avant validation du ménage.

Utilise ce scénario comme fil conducteur du produit et des tests. Les montants et noms de lieux sont des exemples de recette, jamais des constantes globales.

## 2. L’existant que tu dois respecter

L’audit du 24 décembre 2026 décrit un prototype professionnel riche. Vérifie les éléments suivants dans la version réellement ouverte et adapte ton plan si elle a évolué.

- Next.js App Router, React 19, TypeScript strict, pnpm, Tailwind CSS 4, CSS personnalisé, Lucide React, composants shadcn/Base UI et Supabase prévu. Préserve ces choix et le fichier de verrouillage.
- `app/page.tsx` concentre l’état, la navigation, la connexion simulée et les mutations. `lib/store.ts` fournit des données en mémoire. `lib/types.ts` décrit le métier. `lib/supabase/client.ts` et `supabase/schema.sql` constituent un point de départ à vérifier.
- Les écrans à conserver sont le tableau de bord, les logements, les réservations, le planning sur sept jours, les arrivées en trois étapes, les départs avec dépassement horaire, les clients, les versements, les reçus, les dépenses, la petite caisse, les visiteurs et l’administration du parc.
- Le projet initial concernait huit studios à Cocody. Préserve ce cas simple. La plateforme ouverte à des exploitants indépendants est une extension de la portée produit. Distingue-la du périmètre historique dans la documentation. Ne réécris pas les contrats ni les documents d’origine.
- La refonte Hotella × The Royal est déjà amorcée. Le fichier `Prompt_Antigravity_Hotella.md`, s’il existe, reste une référence visuelle. Le présent document définit la nouvelle portée fonctionnelle. Ne relance pas une refonte générale.
- L’audit recensait des modifications locales et des fichiers non suivis, dont le nouveau tableau de bord. Inspecte `git status --short`, les différences et les fichiers non suivis avant de modifier quoi que ce soit. Travaille sur l’état en cours. Ne reviens pas au premier commit. Ne supprime ni n’écrase le travail local. Ne pousse rien et ne déploie rien.

## 3. Quatre espaces dans un même produit

### A. Catalogue public

La page d’accueil doit permettre de chercher immédiatement un lieu où séjourner. La consultation du catalogue ne nécessite pas de compte. Un visiteur peut choisir une ville ou commune, ses dates, le nombre de personnes et son budget, puis filtrer les hôtels, résidences, studios, appartements, chambres et villas par type et équipements.

Présente les offres avec une photo, le nom réel de l’établissement, le quartier, la capacité et la tarification. Sur la fiche, affiche la galerie, les équipements, le règlement, les horaires, les conditions d’annulation, les disponibilités et le prix détaillé du séjour. Ne montre aucun client présent, numéro de pièce, commentaire interne ou donnée de caisse.

Un établissement peut exploiter un logement en interne sans le publier. Une annonce désactivée, un brouillon et un établissement suspendu ne doivent plus accepter de nouvelles réservations publiques. Les séjours existants demeurent gérables.

### B. Espace voyageur

Pour la première version, propose la connexion ou la création du compte au moment de réserver, tout en conservant les critères de recherche. Le voyageur vérifie ses coordonnées, le détail des dates, le montant, les conditions et le mode de confirmation avant envoi.

Prévois une référence de dossier, une confirmation à l’écran, le suivi des demandes, les séjours à venir, l’historique, les annulations selon les conditions et les justificatifs autorisés. Affiche « Demande envoyée » tant que la réception n’a pas accepté. Un paiement reçu et une réservation confirmée sont deux événements distincts.

Le compte voyageur est personnel. Il peut retrouver ses séjours dans différentes enseignes. Les dossiers internes des établissements restent séparés. Ne crée aucun rapprochement automatique de fiches clients de sociétés différentes à partir d’un numéro de téléphone.

### C. Espace professionnel

Le responsable ouvre son compte, crée ou rejoint une organisation, enregistre ses établissements, invite son personnel, affecte les droits par site et publie les hébergements qu’il souhaite vendre.

- **Établissement** — nom, type, localisation, contacts publics, description, photos, horaires, équipements, politiques de réservation et d’annulation.
- **Logement** — identifiant stable, numéro local, catégorie, capacité, couchages, tarifs, photos, équipements, état opérationnel et visibilité. Conserve les durées à l’heure, à la journée, à la semaine et au mois au comptoir. Propose les nuitées en ligne en priorité.
- **Réception** — réservation directe ou en ligne, arrivée avec et sans réservation, confirmation, refus, annulation, prolongation contrôlée, départ, dépassement et gestion des clés.
- **Exploitation** — ménage, maintenance par période, registre des visiteurs, répertoire clients et historique des séjours du périmètre autorisé.
- **Caisse** — acomptes, soldes, suppléments, justificatifs, reçus numérotés, dépenses et petite caisse. Distingue le total des séjours, les encaissements effectifs, les soldes dus et les dépenses. N’appelle pas automatiquement « bénéfice net » la simple différence entre encaissements et dépenses.
- **Pilotage** — indicateurs du jour, arrivées, départs, demandes en attente, occupation, sommes à recevoir et vues consolidées des seuls sites autorisés. Chaque indicateur cliquable ouvre la liste calculée avec la même règle.

### D. Administration de la plateforme ODACE

Crée un périmètre distinct de l’actuel `AdminView`, qui concerne la gestion interne du parc. L’administrateur de la plateforme supervise les inscriptions, valide les établissements, motive les refus, suspend ou réactive les annonces, gère les incidents et consulte les événements de modération.

Prévois une validation de l’établissement avant sa première publication publique. Distingue le statut du compte, la validation de l’établissement et la visibilité de chaque annonce. Trace l’auteur, le motif et la date des décisions. Une inscription professionnelle ne donne jamais les droits d’administration de la plateforme.

Les abonnements, commissions, reversements et promotions constituent des possibilités commerciales futures. Ne fixe aucun montant et ne prélève rien sans règle commerciale validée.

## 4. Comptes et permissions à clarifier dès le départ

L’audit relève deux contradictions. Le gérant est annoncé en consultation seule mais dispose de droits d’écriture. La petite caisse est accessible à la réception dans l’interface mais interdite par une fonction inutilisée. Présente l’écart et propose une matrice unique appliquée au serveur et à la base.

Utilise la matrice suivante comme hypothèse de départ. N’élargis pas silencieusement les droits des comptes existants.

| Profil | Périmètre et droits proposés |
|---|---|
| Visiteur anonyme | Offres publiées, prix publics et disponibilité sans identité des occupants |
| Voyageur | Profil personnel, réservations et documents qui lui appartiennent |
| Propriétaire ou administrateur d’organisation | Ses établissements, équipes, tarifs, publications, exploitation et rapports |
| Gérant multisite | Consultation et consolidation des sites attribués par défaut. Droits d’écriture explicites si accordés |
| Réceptionniste | Opérations du site affecté, encaissements et petite caisse pour les catégories autorisées. Aucun salaire, grosse facture ou résultat consolidé |
| Personnel d’entretien | Chambres affectées, consignes utiles et validation des tâches. Aucun détail financier ni pièce d’identité |
| Administrateur ODACE | Contrôle de la plateforme et modération. Accès exceptionnel aux dossiers privés limité, justifié et journalisé |

Un propriétaire peut aussi être voyageur. Ne confonds pas l’identité connectée avec le rôle exercé pour une organisation. La vue « Tous les sites » regroupe uniquement les sites autorisés de l’organisation active.

## 5. Modèle de données et règles métier incontournables

### Accès et persistance

- Utilise PostgreSQL et Supabase Auth avec des sessions vérifiées côté serveur. Adopte les pratiques compatibles avec les versions réellement installées. Valide les entrées dans les Server Actions ou Route Handlers et protège les opérations sensibles dans la base.
- Retire du mode réel la connexion automatique, le mot de passe ignoré, le repli sur le compte gérant et le changement arbitraire de rôle. Toute démonstration doit rester isolée et explicitement activée en développement.
- Inspecte les neuf tables du script avant toute migration. Vérifie ce qui a réellement été appliqué. Ne lance pas aveuglément le schéma initial permissif. Ajoute des migrations versionnées et testables sur une base de développement isolée. N’utilise jamais une base de production pour les essais.
- Conserve les noms `residences` et `studios` s’ils restent adaptés techniquement. À l’écran, emploie « Établissements » et « Hébergements » pour couvrir aussi les hôtels. Ajoute les organisations, profils, appartenances et affectations, puis les champs et relations manquants. Conserve les identifiants historiques.
- Rattache les dossiers clients internes au bon périmètre. Assure la cohérence organisation, établissement, logement, séjour et paiement par des relations vérifiables. Aucune mutation ne cible le numéro de studio seul. Le numéro 01 est unique dans son établissement uniquement.
- Remplace les politiques générales `USING (true)` par des politiques RLS par opération, identité, appartenance et site. Contrôle aussi les nouvelles valeurs lors des insertions et modifications. Teste avec les rôles réels, sans clé privilégiée côté navigateur. Le catalogue lit uniquement une projection publique explicite.
- Sépare photos publiables et justificatifs privés dans le stockage. Aucune pièce d’identité ne doit être publique. Ne collecte pas de nouveau document sensible sans besoin défini. Ne journalise ni secrets, ni contenu des justificatifs, ni numéros de pièce complets.
- Garde les données de `lib/store.ts` comme exemples de développement. Le mode réel ne doit jamais afficher de fausses réservations si la base est indisponible.

### Disponibilité et concurrence

1. Ajoute à la réservation une référence stable au logement, une fin prévue, le canal, son état, l’expiration éventuelle et le prix retenu. Préserve les dates et heures exactes. Utilise le fuseau `Africa/Abidjan` pour les règles et l’affichage locaux.
2. Représente chaque occupation par une plage avec début inclus et fin exclue. Les séjours contigus sont permis. Une future réservation n’interdit pas automatiquement une nuit antérieure libre. Un ménage en cours bloque la remise de clé, sans masquer toutes les dates futures.
3. Prévois un inventaire unique des créneaux bloquants pour les demandes retenues, réservations confirmées, séjours en cours et maintenances. Une solution possible est une table de créneaux avec une contrainte PostgreSQL d’exclusion par logement et plage horaire pour les lignes actives. Une contrainte sur les seules réservations ne couvre pas les arrivées directes ou les maintenances.
4. Le serveur vérifie l’accès, la publication pour le canal web, la capacité, les dates et le tarif. Vérification et inscription du créneau forment une transaction atomique. En cas de conflit, renvoie une indisponibilité compréhensible et propose d’autres dates ou logements. Ne confirme jamais deux demandes concurrentes pour la même unité.
5. Prévois deux modes configurables par établissement. Par défaut, la réception valide. En confirmation instantanée, le créneau est confirmé dès la validation serveur. Une demande en attente protège le créneau jusqu’à une échéance paramétrée et visible. Documente le délai proposé, sans le figer comme règle commerciale.
6. Prévois l’expiration effective des demandes, y compris sans navigateur ouvert, et un traitement transactionnel des demandes expirées lors de la prochaine attribution. Une confirmation tardive ne doit jamais réactiver une demande dont le créneau a été repris.
7. L’arrivée transforme le blocage existant en occupation sans doublon ni fenêtre de disponibilité. Une arrivée directe, une prolongation, un déplacement ou une maintenance vérifient les autres créneaux. En cas de retard réel sur un séjour suivant, alerte la réception et propose une résolution manuelle.
8. Revalide les disponibilités après toute mutation. Utilise Supabase Realtime ou une actualisation ciblée pour les vues autorisées. La base tranche les conflits même si un écran affiche une information ancienne.

### Encaissements et départ

- Un versement est relié à un dossier traçable. Avant l’arrivée, rattache l’acompte à la réservation. À l’arrivée, reporte le lien vers le séjour sans dupliquer le versement. Une saisie depuis `PaymentsView`, l’arrivée ou le départ utilise le même service métier.
- Calcule le montant dû à partir du prix accepté et des suppléments. Calcule le solde à partir des mouvements validés, avec gestion explicite des annulations et remboursements. Le départ seul ne prouve pas le paiement. Préserve les reliquats et définis les actions autorisées si un solde demeure.
- Protège le versement et le numéro de reçu contre les doublons, les doubles clics et les nouvelles tentatives après coupure réseau. Rends la réimpression possible sans créer un nouveau mouvement. Le reçu reprend le bon établissement et les détails du dossier.
- Conserve les modes de règlement déclaratifs existants, dont espèces, carte, Wave, Orange Money, MTN Money et Moov Money. En V1, la réservation en ligne peut être effectuée avec paiement sur place. Une saisie manuelle ne prouve aucune transaction opérateur.
- Maintiens le calcul des dépassements horaires, transmets les notes de ménage et trace les étapes. Ne confonds pas un reçu interne avec une facture normalisée.

## 6. Architecture cible et interface

Fais évoluer progressivement l’App Router. Conserve les composants métier utiles. Limite l’état React aux interactions visuelles et aux formulaires. Sors les règles métier et les accès aux données de la page unique. Les routes ci-dessous sont des repères adaptables au dépôt.

| Espace | Exemples d’URL |
|---|---|
| Visiteur | `/`, `/recherche`, `/etablissements/[slug]`, `/logements/[id]` |
| Accès et voyageur | `/connexion`, `/inscription`, `/reserver/[id]`, `/mes-reservations/[id]` |
| Exploitant | `/pro/inscription`, `/pro/tableau-de-bord`, `/pro/hebergements`, `/pro/reservations`, `/pro/planning` |
| Opérations | `/pro/arrivees`, `/pro/clients`, `/pro/caisse`, `/pro/depenses`, `/pro/visiteurs`, `/pro/equipe` |
| Plateforme ODACE | `/plateforme/etablissements`, `/plateforme/moderation`, `/plateforme/journal` |

Préserve **Laafia So**, `public/logo.png`, Manrope, le français et les montants en FCFA. Réutilise les variables de `app/globals.css`, le guide `PERSONNALISATION.md` et `doc/DESIGN_SYSTEM.md`. Le menu professionnel reste bleu pastel `#A6C5FE`, les textes et boutons principaux bleu nuit `#012845`, les accents bleu ciel `#BDE7FF`, les cartes blanches sur fond `#F5F5F5`.

Inspire-toi de [Hotella](https://themeforest.net/item/hotellahotel-management-dashboard-figma-ui-kit/screenshots/63269831) pour l’organisation de l’espace professionnel. Ne copie pas les photos d’aperçu. Utilise seulement les ressources disponibles et autorisées. Le catalogue voyageur a sa propre navigation, centrée sur la recherche et les photos, sans menu de caisse ni données internes.

Factorise les composants récurrents au fil des modifications. Prévois les états vide, attente, succès, erreur et accès refusé. Teste les tailles 390, 768 et 1440 px. Garde la navigation clavier et des libellés lisibles. Ne fais pas dépendre l’avancement serveur d’une refonte esthétique supplémentaire.

## 7. Anomalies de l’audit à rattacher à des tests

| Point de départ à vérifier | Correction et preuve attendue |
|---|---|
| `app/page.tsx` et `lib/store.ts` | Un identifiant inconnu ne connecte personne. Un utilisateur ne peut pas choisir librement son rôle. |
| Gestionnaires de mutation dans `app/page.tsx` | Cibler l’identifiant du logement. Passer le 01 de Cocody en maintenance laisse le 01 de Marcory intact. |
| `components/reservations/reservations-view.tsx` | La confirmation, le refus et la disponibilité sont persistants et ne reposent pas uniquement sur le contrôle du navigateur. |
| `components/checkin/checkin-wizard.tsx` | Rendre « Annuler » accessible sans effet partiel. Vérifier les réservations futures avant d’accepter une arrivée directe. |
| `components/payments/payments-view.tsx` | Un paiement depuis la caisse met à jour le bon dossier, le reçu et les indicateurs après rechargement. |
| `components/receipts/receipt-modal.tsx` | Supprimer l’adresse figée de Cocody. Brancher les détails réels du séjour et le nom de l’établissement émetteur. |
| `components/checkout/checkout-modal.tsx` | Conserver `cleaningNotes`, tracer les suppléments et déclencher le ménage sans faux règlement. |
| `components/expenses/expenses-view.tsx` | Enregistrer la référence du justificatif. Protéger toute pièce jointe. Restreindre la petite caisse jusque dans les requêtes. |
| `components/visitors/visitors-view.tsx` | Encadrer le registre par site et rattacher la visite au bon séjour lorsque disponible. |
| `components/admin/admin-view.tsx` et `audit_logs` | Tracer les opérations utiles avec l’auteur réel, le site, l’entité et l’heure, y compris les versements et annulations. |
| `lib/types.ts` et SQL | Aligner les noms de champs, dates et relations, séparer les propriétés d’affichage des données persistées. |
| `next.config.mjs` | Retirer `ignoreBuildErrors: true` après résolution des erreurs. Contrôler le build par défaut et le contournement Webpack séparément. |

## 8. Ordre des travaux et critères de fin

### Lot 1 — Rendre le premier parcours persistant et isolé

- Préserver les modifications locales. Relever la situation de départ avec les scripts disponibles. Vérifier les variables requises par leur nom uniquement et distinguer développement, test et production.
- Mettre en place les migrations d’organisation, profils, affectations, établissements, logements, identifiants et politiques d’accès. Utiliser Supabase Auth pour la connexion réelle et la déconnexion. Réserver le mode démo à un contexte isolé.
- Extraire le premier ensemble de routes professionnelles. Connecter de bout en bout la création d’un établissement et d’un logement, leur lecture et leur modification. Remplacer les mutations par numéro de studio. Ne mélange pas des données réelles et simulées dans le même tableau de bord.
- **Preuve de fin** — deux comptes indépendants gèrent chacun un studio 01. Après actualisation et reconnexion, chacun retrouve ses données. Les lectures et écritures croisées sont refusées. Les identifiants inconnus échouent. Un gérant en lecture seule ne modifie pas les tarifs.

### Lot 2 — Unifier le planning et l’exploitation au comptoir

- Construire la gestion transactionnelle des créneaux, des clients et des réservations, des séjours, de la caisse, des reçus, du ménage, de la maintenance, des visiteurs, des dépenses et du journal.
- Rebrancher les autres écrans professionnels, y compris les indicateurs et les filtres, sur les données réelles. Prioriser le circuit réservation, arrivée, règlement, départ et ménage.
- **Preuve de fin** — deux réservations concurrentes sur la même unité ne passent pas ensemble. Les séjours contigus sont acceptés. Le test de 90 000 FCFA avec 40 000 FCFA d’acompte donne 50 000 FCFA de solde après rechargement. La caisse, le reçu et le séjour concordent.

### Lot 3 — Permettre aux exploitants de rejoindre la plateforme

- Créer l’inscription professionnelle autonome, le rattachement du propriétaire, les invitations, la validation ODACE, les fiches établissements, les photos, les capacités, les équipements, les tarifs et la publication.
- **Preuve de fin** — un exploitant indépendant peut créer son compte et soumettre son établissement. Une annonce validée et publiée est visible dans la projection publique. Un brouillon, un refus et une suspension ne le sont pas. Les liens existants de réservation restent accessibles à leurs titulaires.

### Lot 4 — Ouvrir la réservation directe aux voyageurs

- Construire le catalogue, la recherche, les fiches, le compte voyageur, le récapitulatif, la réservation, le suivi et l’annulation. Réutiliser le moteur du lot 2. Ajouter les notifications internes et la synchronisation du planning.
- **Preuve de fin** — exécuter le scénario de la section 1 dans des sessions séparées. Une demande web apparaît à la bonne réception, la décision revient au voyageur, une saisie au comptoir retire le créneau du catalogue et une demande expirée restitue réellement la disponibilité.

### Lot 5 — Préparer une recette pilote

- Terminer les filtres de période et les exports PDF et Excel utiles aux responsables. Vérifier les droits sur les exports et les fichiers. Finaliser les essais de bout en bout, la documentation, la configuration de test, les sauvegardes et un essai de restauration sur un environnement isolé.
- **Preuve de fin** — fournir un bilan par parcours, les anomalies bloquantes, les limites, les captures et la procédure permettant à une autre personne de reproduire les tests. Ne déclare pas la plateforme prête à commercialiser sur la seule base d’une compilation réussie.

### Évolutions ultérieures

Évalue séparément les paiements en ligne, notifications WhatsApp ou SMS, avis, messagerie, gestion des stocks, conciergerie, facturation normalisée, commissions, abonnements et reversements. Aucun fournisseur, taux ou abonnement n’est approuvé par défaut. Préserve le fonctionnement sans ces intégrations.

## 9. Vérifications techniques minimales

- Contrôle les scripts réellement présents. Exécute `pnpm exec tsc --noEmit` et `pnpm build` lorsque l’environnement le permet. L’audit signalait un échec Turbopack et un succès avec `pnpm exec next build --webpack`. Reproduis, distingue les résultats et ne masque pas la cause.
- Ajoute progressivement des tests unitaires pour les durées, dépassements, soldes et transitions. Ajoute des tests d’intégration avec PostgreSQL isolé pour les droits RLS, les écritures concurrentes et l’expiration. Deux requêtes réellement simultanées doivent tester le même logement.
- Prévois des parcours navigateur avec deux identités et des captures sur les trois largeurs. Si le profil Chrome habituel reste inaccessible, utilise un profil de test isolé autorisé lorsque disponible. Ne désactive aucune protection du poste.
- Si Supabase n’est pas configuré, prépare les migrations, les services, les tests et un exemple de configuration sans secrets. Poursuis les validations indépendantes. Indique les vérifications bloquées et les paramètres exacts nécessaires. Ne présente pas une simulation comme un accès réel réussi.
- Ne modifie pas le contrat historique, ne supprime aucune donnée existante, ne fais pas de migration distante ni de mise en ligne. Aucun SMS, message, débit ou remboursement réel pendant les essais.

## 10. Réponse et livrables attendus

**En mode CADRAGE**, produis un seul document `doc/PLAN_EVOLUTION_LAAFIA_SO.md` dans le projet et résume-le dans la conversation. Il doit contenir les éléments suivants.

1. Reformule mon objectif en termes simples, avec le parcours d’un hôtelier et celui d’un voyageur.
2. Distingue ce qui est déjà utilisable, ce qui est simulé, ce qu’il faut corriger et ce qu’il faut créer. Cite les vrais fichiers du dépôt.
3. Dessine l’architecture cible et le flux réservation web → réception → séjour → caisse → ménage. Donne la matrice des droits et les relations de données nécessaires.
4. Décris les cinq lots, leurs dépendances, les fichiers concernés et les tests d’acceptation. Détaille le lot 1 suffisamment pour démarrer sans refaire d’audit.
5. Termine par les seules décisions métier qui exigent mon arbitrage. Pour chacune, propose une valeur par défaut et explique sa conséquence. Distingue en particulier les droits du gérant, la durée d’option, les conditions d’annulation et le traitement des soldes au départ.

**En mode RÉALISATION**, réalise le lot demandé, en respectant les prérequis vérifiés. Fournis les fichiers modifiés, les migrations préparées ou appliquées localement, les commandes exécutées, les résultats, les limites et la prochaine étape. Classe chaque test en réussi, échoué, non exécuté ou bloqué avec son motif. Mets à jour le plan et le guide de personnalisation quand les chemins changent.

À chaque étape, préserve l’identité de Laafia So et les parcours métier de la réception. La réussite de la plateforme se mesure à la capacité de deux exploitants indépendants à travailler en parallèle et d’un voyageur à réserver sans double saisie ni double attribution.

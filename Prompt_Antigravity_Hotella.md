# Adapter Hotella à mon application existante de réservation et de gestion hôtelière

Tu interviens dans le dossier de mon propre projet, déjà développé dans Antigravity. Travaille comme développeur senior et designer d’interface spécialisé dans les logiciels hôteliers. Procède directement aux modifications dans le projet ouvert. Réponds en français.

## 1. Mon objectif

Je veux que plusieurs hôtels et résidences puissent gérer leurs établissements, publier leurs chambres ou appartements et recevoir des réservations directement sur une même plateforme. Un voyageur réserve depuis le site. La réception retrouve la demande dans son espace de gestion, puis suit le séjour jusqu’au départ. Les réservations saisies au comptoir et celles du site doivent utiliser les mêmes disponibilités.

Ma priorité immédiate est d’adapter **l’espace professionnel de mon projet existant** au modèle Hotella, avec ma propre identité bleu pastel et bleu nuit. Préserve le nom, le logo et les choix métier déjà présents dans mon dépôt. Ne renomme pas le projet « Hotella » ou « Lagune » de ta propre initiative.

## 2. Mes réglages pour cette intervention

Lis ces choix avant de commencer. Je peux les modifier à chaque nouvelle demande.

| Paramètre | Valeur retenue |
|---|---|
| Mode actif | REFONTE_EXISTANTE |
| Premier écran à retravailler | Tableau de bord de l’établissement |
| Référence de structure et de composants | Hotella par Oxlao_Inc |
| Référence de couleurs | Bleu pastel et bleu nuit du modèle The Royal |
| Langue principale | Français |
| Marché visé | Côte d’Ivoire |
| Devise par défaut si le projet n’en définit aucune | XOF, affichée en FCFA |
| Fuseau horaire par défaut si aucun n’est défini | Africa/Abidjan |
| Nom commercial | Conserver celui du dépôt |
| Environnement de travail | Développement local |

Applique uniquement le mode actif.

- **AUDIT_SEUL** — inspecte le dépôt, dresse la correspondance des écrans et propose les changements. N’écris aucun fichier.
- **REFONTE_EXISTANTE** — transforme les écrans existants et leurs composants, branche les interactions sur les services existants et conserve les règles métier. Documente les fonctionnalités manquantes dans une liste priorisée. Aucun nouveau schéma de données dans ce mode.
- **REFONTE_ET_PARCOURS** — effectue la refonte, puis complète les étapes manquantes du parcours prioritaire décrit en section 7. Utilise les conventions du dépôt, des migrations additives et des tests. Les modules secondaires absents restent au plan de travail.
- **ECRAN_CIBLE** — modifie uniquement le premier écran désigné dans le tableau et les composants strictement nécessaires. Ce mode sert à affiner un écran après la première passe.

## 3. Inspecte mon travail avant de le modifier

1. Lis les consignes du dépôt, son README, les manifestes, les fichiers de verrouillage et la configuration. Identifie le framework, les commandes de démarrage, le gestionnaire de paquets, les styles, les composants, le routage, les API, l’authentification, les rôles, la base et les tests. N’affiche jamais le contenu des secrets.
2. Vérifie l’état du répertoire de travail. Distingue mes modifications locales de tes changements. Ne réinitialise pas Git, ne remplace pas mes fichiers entiers par un squelette et ne supprime pas mes travaux en cours. Travaille dans l’application existante. Ne crée pas un deuxième projet.
3. Identifie les espaces voyageur, gestionnaire, réception et administration de plateforme. S’ils portent d’autres noms, conserve le vocabulaire de mon application. Si le dossier est vide ou si plusieurs applications sont indiscernables, demande-moi quel dossier est le bon avant de créer quoi que ce soit.
4. Lance localement le projet avec les commandes du dépôt lorsque c’est possible. Relève les erreurs préexistantes. Observe l’interface de départ et capture les écrans clés en utilisant uniquement des données de démonstration non sensibles.
5. Présente un tableau court avec les colonnes « Écran actuel », « Route ou fichier », « Référence Hotella », « À conserver », « Changement prévu ». Pour chaque écran, indique s’il existe, s’il est partiel ou s’il est absent.
6. Sauf en mode AUDIT_SEUL, continue ensuite avec le code. Ne t’arrête pas à une liste de recommandations. Si un conflit porte sur des données, une règle métier ou un changement irréversible, isole le point concerné et poursuis les modifications indépendantes.

Conserve mon framework, mon moteur de base de données, ma bibliothèque de composants, mon système de routage et mon fournisseur d’identité. Évite toute migration technique motivée uniquement par le choix du thème.

## 4. Utilise les bonnes références visuelles

- Fiche Hotella — https://themeforest.net/item/hotellahotel-management-dashboard-figma-ui-kit/63269831
- Galerie des écrans — https://themeforest.net/item/hotellahotel-management-dashboard-figma-ui-kit/screenshots/63269831
- Examine aussi les références jointes à ma demande et les éventuelles maquettes présentes dans le dépôt. Si j’ai fourni un fichier Figma exploitable ou un lien auquel tu as accès, utilise ses composants, ses espacements et ses variantes comme référence pour l’espace professionnel.
- Si seules les captures sont accessibles, appuie-toi sur ce que tu peux réellement observer et sur la direction artistique ci-dessous. Signale brièvement la limite. N’invente pas de mesures issues de Figma.
- Hotella est un kit de conception. Reconstruis les écrans avec les composants natifs du projet. Chaque formulaire, tableau, filtre et graphique doit rester interactif. Ne colle jamais une capture en fond pour simuler un écran.
- Réutilise mes photos et les ressources dont l’usage est autorisé. Les photos d’aperçu du kit ne sont pas incluses. Prévois un état propre quand un établissement n’a pas encore ajouté de photo.

En cas de conflit, préserve d’abord mes parcours métier et l’intégrité des données, puis applique ma palette, puis rapproche les composants de la référence Hotella.

## 5. Crée un système de design que je peux personnaliser

Centralise les réglages au même endroit en utilisant le mécanisme de thème du projet. Si l’application est en CSS, utilise des variables sémantiques. Pour une application mobile native, utilise les équivalents du framework. Évite les valeurs de couleur dispersées dans chaque écran.

| Usage | Couleur |
|---|---|
| Menu latéral et accents principaux | #A6C5FE |
| Texte fort, boutons principaux, en-têtes de tableaux | #012845 |
| Reflets et dégradés légers | #BDE7FF |
| Surfaces et cartes | #FFFFFF |
| Fond de l’espace professionnel | #F5F5F5 |
| Texte secondaire | #516579 |
| Bordures discrètes | #DCE5ED |

- Utilise Manrope pour les titres, les indicateurs et les textes du tableau de bord, avec une police de secours adaptée au projet. Conserve les accents français. Utilise des chiffres de largeur fixe pour les montants dans les tableaux.
- Privilégie des espacements de 4, 8, 12, 16, 24 et 32 px. Pars sur des cartes arrondies de 16 à 20 px, des champs de 10 à 12 px et des ombres douces. Conserve une densité suffisante pour une réception qui traite beaucoup de séjours.
- Affiche des textes bleu nuit sur bleu pastel et des textes blancs sur bleu nuit. Réserve les dégradés à l’indicateur principal et aux graphiques. Évite les ombres épaisses, les effets de verre excessifs et les graphiques décoratifs.
- Utilise une seule famille d’icônes cohérente. Prévois les états normal, survol, sélection, focus clavier, chargement, désactivation, réussite et erreur.
- Distingue toujours la réservation, le ménage, le paiement et la maintenance. Par exemple, un séjour peut être confirmé, le ménage en cours et un acompte reçu. Utilise un libellé explicite en plus de la couleur.
- Crée ou adapte les composants partagés de navigation, indicateur, date, sélection d’établissement, filtre, tableau, badge, fiche séjour, calendrier et fenêtre de confirmation. Utilise des noms cohérents avec le dépôt.
- Documente l’emplacement exact des réglages de palette, logo, police, libellés de menu, rayons, espacements et ordre des indicateurs. Je dois pouvoir personnaliser le projet après ton intervention.

## 6. Adapte les 32 écrans de Hotella à l’existant

Utilise cette grille pour décider quoi transformer. Plusieurs maquettes peuvent correspondre aux différents états d’une même page. Évite les pages dupliquées et les menus sans destination.

| Écrans Hotella | Traduction fonctionnelle attendue |
|---|---|
| 01 Dashboard Home | Vue du jour pour l’établissement sélectionné |
| 02 Notification | Demandes en attente, arrivées et événements à traiter |
| 03 Rooms et 04 Room Details | Chambres, studios, appartements, villas, photos, tarifs, équipements et publication |
| 05 Reservation Profile et 06 Room Info | Fiche voyageur, logement, dates, occupants, prix et solde |
| 07 Booking History | Historique du client et des séjours |
| 08 à 11 Reservation List | Une liste avec filtres, tri, recherche, actions et variantes d’affichage |
| 12 Inbox et 13 Reviews | Conversations et avis rattachés au bon établissement |
| 14 Calendar | Planning des logements et blocages |
| 15 Financial et 16 Invoice | Recettes, versements, reste dû, facture ou reçu selon les fonctions existantes |
| 17 Concierge et 18 Housekeeping | Demandes de services, affectations et suivi du ménage |
| 19 et 20 Inventory | Stocks et mouvements, distincts des logements disponibles |
| 21 à 25 Settings, Personal Information, Privacy, Help Center et Logout | Paramètres, profil, confidentialité, aide et déconnexion |
| 26 à 32 404, Splash, Sign Up, Sign In, Forgot Password, Verify Code et Set New Password | Pages d’erreur, ouverture et accès selon le système d’identité existant |

### Premier écran à réaliser en détail

Dans l’espace professionnel, réalise un tableau de bord exploitable par un réceptionniste à l’ouverture de sa journée.

- À gauche, affiche le logo existant, le sélecteur d’établissement et les modules accessibles au rôle connecté. Le menu est bleu pastel et l’élément actif se détache sur une surface blanche.
- En haut, affiche le nom de l’établissement, la date, la recherche et l’action principale « Nouvelle réservation ». Montre les notifications et le profil si ces fonctions sont disponibles.
- Sur la première ligne, présente les logements libres ce soir, les arrivées attendues, les départs prévus et le solde à encaisser. Si l’indicateur ouvre un détail, filtre la liste selon exactement la même règle de calcul.
- Au centre, présente l’occupation sur sept jours et la disponibilité des logements. Si les données ne permettent pas de produire un graphique fiable, propose un état vide utile. N’invente aucun pourcentage de progression.
- En dessous, affiche les demandes à confirmer, puis les arrivées du jour avec heure, client, logement, canal, ménage, paiement et action. Un clic ouvre le séjour correspondant.
- Sur mobile, conserve l’action principale visible, transforme le menu en tiroir et privilégie les tâches du jour. Les tableaux longs doivent défiler dans leur propre zone ou être présentés en fiches.

### Planning

Une ligne représente un logement physique, une colonne représente une date. Si l’application travaille par catégories avec attribution ultérieure, conserve ce modèle et distingue l’inventaire par catégorie de l’affectation physique. Donne accès à la date du jour, au changement de période et aux filtres. Une réservation s’affiche sur sa durée. Une case libre ouvre le formulaire prérempli si la fonction existe. Un clic sur une réservation ouvre sa fiche.

### Site voyageur et administration

Le catalogue public garde une présentation photographique, une recherche visible et un parcours court sur mobile. Ne lui impose pas le menu latéral de la réception. Le voyageur doit comprendre le tarif par nuit, le nombre de nuits, le montant total et les conditions avant de réserver.

Si l’administration globale existe, sépare-la de la gestion quotidienne des établissements. Conserve ses droits, son processus de validation et ses paramètres. N’active pas de commissions, d’abonnements ou de règles commerciales non définis.

## 7. Parcours prioritaire à préserver ou à compléter selon le mode

1. Le professionnel ouvre son compte, renseigne son établissement, puis crée ses logements et ajoute des photos, tarifs, capacités et équipements.
2. Il publie un logement. Respecte les éventuelles conditions de validation existantes. Une annonce en brouillon ou non autorisée doit rester invisible au public.
3. Le voyageur recherche par ville, quartier, dates, nombre de personnes, type de logement et budget. Il consulte une fiche et vérifie le récapitulatif du tarif.
4. Il soumet sa réservation. Le serveur vérifie à nouveau le prix, la capacité, la disponibilité et l’établissement concerné au moment de l’écriture.
5. Selon le mode de l’établissement, la demande est confirmée immédiatement ou attend la validation de la réception. Le message affiché au client doit correspondre au véritable statut.
6. La réception traite la demande, consulte le planning, saisit une réservation directe, suit les versements et enregistre l’arrivée puis le départ.
7. Le départ crée ou met à jour la tâche de ménage si le module est prévu. Une chambre libérée peut encore nécessiter un nettoyage avant la remise des clés.

### Règles critiques

- Les canaux site, téléphone et réception partagent la même disponibilité. Contrôle les chevauchements côté serveur de manière atomique. Une vérification dans l’interface seule est insuffisante.
- Compte les nuits de l’arrivée incluse au départ exclu. Un séjour du 10 au 12 représente deux nuits. Un autre client peut réserver à partir du 12 si l’établissement l’autorise.
- Préserve la politique existante des demandes en attente. En l’absence de règle et en mode REFONTE_ET_PARCOURS, rends le blocage et l’expiration paramétrables, documente le comportement choisi et évite les blocages indéfinis.
- Une annulation ou un refus doit libérer le bon créneau sans retirer un blocage de maintenance ni modifier un autre séjour.
- Contrôle côté serveur les droits sur chaque établissement et chaque réservation. Changer un identifiant dans une requête ne doit jamais donner accès aux données d’un autre gestionnaire. Un voyageur ne voit que ses propres dossiers.
- Distingue montant du séjour, montant encaissé, remboursement éventuel et solde. Un acompte de 40 000 FCFA sur deux nuits à 45 000 FCFA laisse 50 000 FCFA à payer. Un double clic ne doit pas doubler le débit ou le versement.
- Conserve les intégrations déjà actives. N’active aucun paiement réel, envoi de SMS, WhatsApp ou e-mail en production lors des tests. Identifie les simulations explicitement.

## 8. Vérifie le résultat avant de conclure

Exécute les commandes pertinentes du projet et compare les résultats à l’état initial. Teste au minimum les parcours disponibles du tableau suivant avec des données fictives, dans une base de test isolée.

| Cas à tester | Résultat attendu |
|---|---|
| Publication d’un studio autorisé | Le bon logement apparaît au bon tarif dans la recherche |
| Réservation du studio depuis le catalogue | La réception du bon établissement retrouve le séjour |
| Deux demandes concurrentes pour le même logement unique | Aucune double attribution |
| Séjour du 10 au 12 puis du 12 au 14 | Les dates contiguës sont gérées correctement |
| Refus ou annulation | Les dates concernées se libèrent selon la politique métier |
| Changement d’établissement | Les indicateurs et les dossiers reflètent l’établissement sélectionné |
| Tentative d’accès d’un gestionnaire non autorisé | Le serveur refuse l’accès |
| Acompte partiel | Le solde est identique dans la fiche, la caisse et le tableau de bord |
| Départ et nettoyage | Le statut du séjour et celui de la chambre restent distincts |
| Vue mobile, tablette et bureau | Aucun bouton inaccessible, aucune date tronquée, aucun débordement général |

Vérifie les formats 390, 768 et 1440 px lorsque les outils le permettent. Contrôle aussi la navigation au clavier, les états vides, les erreurs réseau et les noms d’établissement longs. Compare les captures avant et après. Classe chaque contrôle en « réussi », « échoué », « non exécuté » ou « fonctionnalité absente ».

## 9. Ce que j’attends à la fin

- Les modifications effectives dans le projet ouvert, organisées par fonctionnalité.
- Une courte synthèse des écrans transformés et de ce que tu as préservé.
- Un fichier PERSONNALISATION.md, ou une section équivalente dans la documentation existante, avec les chemins exacts pour modifier les couleurs, la marque, les menus et les composants.
- Les commandes pour lancer et tester l’application, les résultats réellement observés et les éventuels blocages.
- Les captures avant et après si disponibles, puis une liste courte des fonctionnalités manquantes, classées par priorité.

Ne publie rien, ne pousse pas sur le dépôt distant et ne modifie pas la base de production. Ne supprime pas les données pour faire fonctionner une démonstration. Commence maintenant par examiner le projet ouvert, puis exécute le mode sélectionné.

# Contexte Global du Projet — Gestion de Résidence Meublée

## 1. Présentation et Vision du Projet

Le projet consiste en la conception et le déploiement d'une application web sur-mesure pour la gestion intégrale d'une résidence meublée de standing (**8 studios meublés**), exploitée sous le nom de **« Maison Lagune »** (Résidence Cocody, Abidjan, Côte d'Ivoire).

L'application vise à digitaliser et fiabiliser la totalité du cycle d'exploitation de la résidence, en remplaçant définitivement les registres papier et carnets manuels par une plateforme moderne, sécurisée, réactive et collaborative.

### Objectifs Principaux
1. **Fiabilité et intégrité opérationnelle** : Éliminer les risques de double réservation, les pertes d'informations et les erreurs de saisie grâce à un suivi en temps réel et un horodatage systématique.
2. **Pilotage financier en temps réel** : Suivre instantanément le chiffre d'affaires encaissé (espèces et mobile money), les reliquats dus, les dépenses engagées, et dégager le **bénéfice net réel** sans attendre les clôtures de fin de mois.
3. **Sécurité et traçabilité** : Connaître à chaque instant l'identité exacte des personnes présentes dans la résidence (clients résidents et visiteurs externes) et consigner chaque action dans un journal d'audit.

---

## 2. Cadre Contractuel et Parties Prenantes

Le projet est régi par les documents contractuels établis en juillet 2026 :
- **Cahier des Charges Fonctionnel (CDC)** du 06/07/2026.
- **Contrat de Développement de Services Numériques** du 13/07/2026.
- **Termes de Référence (TDR)** opérationnels et financiers.

### Parties Prenantes
- **Client & Porteur du projet** :  
  **M. KONE ADAMA**  
  *Qualité* : Gestionnaire de la résidence  
  *Contact* : 01 40 66 26 42  
  *Localisation* : Abidjan, Côte d'Ivoire  

- **Prestataire Technique / Développeur Principal** :  
  **M. NASSERE YACOUBA**  
  *Qualité* : Développeur d'applications & Prestataire de services numériques  
  *Contact* : 07 07 47 60 32 — `moktarnassere@gmail.com`  
  *Localisation* : Abidjan / Cocody-Angré, Côte d'Ivoire  

### Enveloppe et Délais
- **Budget forfaitaire de développement** : **500 000 FCFA**
  - **Acompte (40%)** : 200 000 FCFA versé au démarrage
  - **Solde (60%)** : 300 000 FCFA exigible à la livraison
  - **Moyens de règlement** : Mobile Money (Wave, Orange Money, MTN Money, Moov Money)
- **Durée estimée** : **5 à 7 semaines**

---

## 3. Évolution de l'Architecture Technique : Migration vers Supabase

### Contexte de la décision
Initialement, le CDC et le TDR prévoyaient une répartition du travail entre deux prestataires avec un backend Python (Django / Django REST Framework) et un frontend React. Suite au départ du développeur backend du projet, **la décision a été actée de faire évoluer l'architecture vers Supabase**.

### Nouvelle Stack Technologique
1. **Frontend / Application Framework** :  
   - **Next.js 16 (App Router)** avec **React 19** et **TypeScript**.
   - Performance optimisée (Server Components, Client Components interactifs, Server Actions).
   - Styling : **Tailwind CSS v4** combiné au design system sur-mesure défini dans `app/globals.css`.
   - Icônes : **Lucide React**.

2. **Backend & Données (Supabase)** :  
   - **PostgreSQL managé** : Modélisation relationnelle complète (studios, clients, réservations, séjours, paiements, dépenses, visiteurs, logs).
   - **Supabase Auth & RBAC** : Gestion des accès sécurisée avec politique de sécurité au niveau des lignes (*Row Level Security - RLS*).
   - **Supabase Storage** : Stockage sécurisé des pièces d'identité numérisées et des archives de reçus.
   - **Supabase Realtime** : Mise à jour instantanée du statut des studios sur tous les écrans connectés sans rechargement de page.
   - **Next.js Route Handlers / Server Actions** : Logique métier avancée (calcul automatique des dépassements horaires, génération des reçus PDF).

### Bénéfices de cette évolution
- **Simplification de l'infrastructure** : Fin de la nécessité de déployer et maintenir un serveur VPS Linux dédié pour Django/Gunicorn/Nginx.
- **Réduction des coûts d'exploitation** pour le client : hébergement optimisé et maintenance allégée.
- **Vitesse de livraison** : Réduction des couches d'intégration API REST manuelles redondantes grâce au SDK typé `@supabase/supabase-js`.
- **Conformité stricte avec le CDC** : La base reste PostgreSQL et la logique métier reste 100% conforme aux spécifications validées avec M. KONE ADAMA.

---

## 4. Périmètre du Projet et Règles Métier

### 4.1. Périmètre Inclus
- **Gestion des 8 studios meublés** : Studio 01 à Studio 08, caractéristiques, équipements et grille tarifaire (horaire, journalier, hebdomadaire, mensuel).
- **Cycle des statuts de studios** :
  ```text
  [ Disponible ] ──(Réservation)──> [ Réservé ] ──(Check-in)──┐
        ▲                                                     │
        │                                                     ▼
        └──(Validation Nettoyage)── [ En nettoyage ] <──(Check-out)── [ Occupé ]
                                          ▲
                                          │ (Panne / Réparation)
                                          ▼
                                   [ En maintenance ]
  ```
  - *Règle clé* : À la fin d'un séjour (Check-out), le studio bascule obligatoirement à l'état `En nettoyage`. Il ne peut repasser à `Disponible` qu'après validation explicite du personnel d'entretien.
- **Fiches clients centralisées** : Coordonnées, CNI/Passeport/Permis, nationalité, historique complet des réservations et séjours pour repérer les clients réguliers.
- **Gestion des Réservations** : Planification anticipée, blocage du studio, contrôle des chevauchements de dates.
- **Check-in dynamique en 3 étapes** :
  1. *Étape 1* : Recherche ou création rapide du client.
  2. *Étape 2* : Sélection du studio disponible, choix du type de durée et calcul du montant.
  3. *Étape 3* : Saisie du paiement initial, note de remise de clé physique, passage automatique du studio à `Occupé` et édition immédiate du reçu.
- **Check-out et recalcul des dépassements** :
  - Enregistrement de l'heure exacte de départ.
  - **Calcul automatique des suppléments** en cas de dépassement de la durée convenue sur la base du tarif horaire ou journalier.
- **Gestion des Paiements déclaratifs** :
  - Prise en charge des modes usuels : **Wave, Orange Money, MTN Money, Moov Money, Espèces, Carte Bancaire**.
  - Gestion des acomptes, des règlements partiels et mise en évidence des soldes restant dus avant le départ.
- **Reçus internes dématérialisés** :
  - Génération automatique à chaque encaissement d'un reçu avec numéro unique, montant, reliquat, studio et horodatage.
  - Export et impression au format PDF.
- **Registre des Visiteurs** :
  - Suivi spécifique des personnes extérieures rendant visite à un client (nom, contact, client visité, studio, heure d'entrée, heure de sortie).
- **Suivi des Dépenses d'exploitation** :
  - Enregistrement des charges courantes (salaires, produits d'entretien, factures CIE/SODECI, maintenance).
  - Calcul direct du **Bénéfice net d'exploitation** (`Total Encaissé - Total Dépenses`).
- **Tableau de bord & Rapports** :
  - Vue instantanée des 8 studios, arrivées et départs du jour.
  - Rapports journalier, hebdomadaire, mensuel et annuel exportables en Excel et PDF.
- **Audit & Journal d'activité** :
  - Enregistrement automatique de chaque action avec identifiant de l'opérateur et timestamp.

### 4.2. Exclusions Formelles (Cadrage Contractuel)
Conformément à la section 3 et 8 du Cahier des Charges et du Contrat :
- ❌ **Pas de multi-résidences** : Conçu exclusivement pour la résidence unique de 8 studios.
- ❌ **Pas de passerelle de paiement bancaire en ligne** : Tous les paiements sont déclaratifs et saisis par le réceptionniste.
- ❌ **Pas de facturation légale normalisée** : Reçus internes uniquement.
- ❌ **Pas de contrôle d'accès matériel connecté / serrures connectées** : Remise de clé physique consignée manuellement.

---

## 5. Profils Utilisateurs et Rôles (RBAC)

1. **Administrateur** :
   - Plein pouvoir sur le système.
   - Création et gestion des comptes utilisateurs (réceptionnistes, gérants).
   - Configuration des studios et des grilles tarifaires.
   - Consultation des journaux d'audit et des rapports financiers complets.

2. **Réceptionniste** :
   - Gestion opérationnelle quotidienne au comptoir.
   - Création et recherche des clients.
   - Enregistrement des réservations, check-in et check-out.
   - Enregistrement des paiements et impression des reçus internes.
   - Registre des entrées/sorties des visiteurs.
   - Mise à jour du statut des studios après nettoyage.

3. **Gérant** :
   - Accès en **consultation seule** (sans droits de modification opérationnelle).
   - Suivi des indicateurs clés (chiffre d'affaires, taux d'occupation, dépenses, bénéfices).
   - Consultation de l'historique des séjours et des statistiques de fréquentation.

---

## 6. Synthèse des Livrables

1. Application web responsive complète déployée et opérationnelle.
2. Base de données PostgreSQL (Supabase) sécurisée avec sauvegardes automatiques.
3. Documentation utilisateur (guide de prise en main pour administrateur, gérant, réceptionniste).
4. Documentation technique et d'architecture.
5. Session de formation des utilisateurs avant la mise en exploitation.
6. Garantie corrective post-livraison.

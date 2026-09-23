# LAAFIA SO — Gestion de Résidences Meublées

Plateforme SaaS moderne de gestion hôtelière et de résidences meublées multi-sites.

## 🚀 Fonctionnalités Principales

- **Tableau de Bord Opérationnel & Financier** :
  - **Réceptionniste** : Vue 100% opérationnelle (Taux d'occupation en temps réel, chambres prêtes/disponibles, chambres en cours de nettoyage, visiteurs présents). Pas d'accès aux données financières confidentielles.
  - **Gérant & Administrateur** : Supervision financière consolidée (Chiffre d'affaires encaissé, bénéfice net réel, suivi multi-résidences, salaires et factures).
- **Gestion des Studios & Disponibilités** :
  - Plan interactif des chambres avec statuts en direct (*Disponible*, *Occupé*, *En nettoyage*, *Maintenance*).
  - Validation instantanée du nettoyage dès que la gouvernante termine.
  - Déclenchement rapide du départ (*Check-out*) et gestion des dépassements d'horaires.
- **Enregistrement des Clients & Check-in Intégré** :
  - Fiches d'identité complètes (CNI, Passeport, téléphone, nationalité).
  - Check-in direct depuis la création de fiche ou depuis une réservation préalable.
- **Réservations & Planning** :
  - Calendrier prévisionnel avec prévention automatique des conflits et chevauchements.
- **Caisse & Encaissements** :
  - Journal des règlements (Espèces, Wave, Orange Money, Carte).
  - Génération et impression automatique des **reçus internes officiels Laafia So**.
- **Petite Caisse & Fournitures (Menues Dépenses)** :
  - Déclaration simplifiée par la réceptionniste des achats du quotidien (savon, javel, papier toilette, ampoules).
  - Protection des données : masquage des salaires et grosses factures pour le personnel de réception.
- **Registre de Sécurité des Visiteurs** :
  - Traçabilité des entrées et sorties des visiteurs externes.
- **Administration & Multi-Résidences** :
  - Ajout dynamique de nouvelles résidences et de nouveaux studios.
  - Grilles tarifaires personnalisables (horaire, journalier, hebdomadaire, mensuel).

---

## 🛠️ Stack Technique

- **Framework** : [Next.js](https://nextjs.org/) (App Router)
- **Langage** : TypeScript
- **Style** : CSS Vanilla moderne avec design system sur-mesure (palette terracotta / sauge)
- **Typographie des Chiffres** : Plus Jakarta Sans / Outfit / Inter (`tabular-nums lining-nums`)
- **Icônes** : [Lucide React](https://lucide.dev/)

---

## 💻 Démarrage Local

```bash
# Installation des dépendances
npm install

# Lancement du serveur de développement
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000).

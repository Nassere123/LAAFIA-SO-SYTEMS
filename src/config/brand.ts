export const brandConfig = {
  name: 'Laafia So',
  tagline: 'Réservation directe & gestion hôtelière',
  country: 'Côte d’Ivoire',
  locale: 'fr-FR',
  timezone: 'Africa/Abidjan',
  currency: 'XOF',
  currencyLabel: 'FCFA',
  logoPath: '/logo.png',
  defaultBookingMode: 'manual_approval' as const,
  defaultPendingHoldHoursShort: 2,   // Arrivée < 48h
  defaultPendingHoldHoursLong: 24,   // Arrivée >= 48h
  defaultFreeCancellationHours: 24,  // Annulation autonome sans acompte
  pettyCashCategories: ['produits_entretien', 'achats_divers'] as const,
  pettyCashAlertThresholdXof: 50000,
} as const

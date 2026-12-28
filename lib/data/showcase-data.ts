// ==============================================================================
// DONNÉES DE PRÉSENTATION LOCALES — LAAFIA SO V2
// Utilisées uniquement en mode aperçu / galerie de composants (/dev/design-system)
// et tant que Supabase local n'est pas encore raccordé.
// Aucune note client inventée, aucune promotion fictive, aucune rareté factice.
// ==============================================================================

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'cancelled'
  | 'rejected'
  | 'expired'

export type HousekeepingStatus = 'clean' | 'dirty' | 'in_progress' | 'inspection'
export type OccupationStatus = 'free' | 'occupied' | 'reserved' | 'maintenance'
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'balance_due'
export type BookingMode = 'manual_approval' | 'instant_confirm'
export type ValidationStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'suspended'
export type ChannelType = 'web' | 'comptoir' | 'telephone' | 'whatsapp'

export interface ShowcaseEstablishment {
  id: string
  organizationName: string
  name: string
  slug: string
  code: string
  establishmentType: 'Résidence meublée' | 'Hôtel' | 'Villa & Suites'
  city: string
  neighborhood: string
  country: string
  publicPhone: string
  description: string
  coverImage: string
  gallery: string[]
  amenities: string[]
  checkInTime: string
  checkOutTime: string
  bookingMode: BookingMode
  cancellationPolicy: string
  freeCancelHours: number
  validationStatus: ValidationStatus
  moderationReason?: string
  isArchived: boolean
  unitsCount: number
  submittedAt: string
}

export interface ShowcaseUnit {
  id: string
  establishmentId: string
  establishmentSlug: string
  establishmentName: string
  establishmentType: 'Résidence meublée' | 'Hôtel' | 'Villa & Suites'
  city: string
  neighborhood: string
  number: string
  name: string
  unitType: 'Chambre' | 'Studio' | 'Appartement' | 'Suite' | 'Villa'
  description: string
  capacity: number
  bedsSummary: string
  surfaceSqm: number
  amenities: string[]
  priceHourXof: number
  priceDayXof: number
  priceWeekXof: number
  priceMonthXof: number
  coverImage: string
  gallery: string[]
  bookingMode: BookingMode
  checkInTime: string
  checkOutTime: string
  cancellationPolicy: string
  housekeepingStatus: HousekeepingStatus
  occupationStatus: OccupationStatus
  isPublished: boolean
}

export interface ShowcaseReservation {
  id: string
  referenceCode: string
  establishmentId: string
  establishmentName: string
  unitId: string
  unitNumber: string
  unitName: string
  guestName: string
  guestPhone: string
  guestsCount: number
  channel: ChannelType
  checkInDate: string   // YYYY-MM-DD
  checkOutDate: string  // YYYY-MM-DD
  checkInTime: string   // HH:mm
  checkOutTime: string  // HH:mm
  nights: number
  quotedAmountXof: number
  paidAmountXof: number
  reservationStatus: ReservationStatus
  occupationStatus: OccupationStatus
  housekeepingStatus: HousekeepingStatus
  paymentStatus: PaymentStatus
  expiresAtLabel?: string
  nextAction: string
  notes?: string
  acceptedTerms: string
  createdAtLabel: string
}

export interface ShowcasePlanningBlock {
  id: string
  unitId: string
  reservationId?: string
  label: string
  sublabel?: string
  startDate: string // YYYY-MM-DD inclusive
  endDate: string   // YYYY-MM-DD exclusive
  type: 'pending_hold' | 'confirmed_reservation' | 'active_stay' | 'maintenance'
  channel?: ChannelType
  reason?: string
}

export interface ShowcasePayment {
  id: string
  receiptNumber: string
  reservationRef: string
  establishmentName: string
  unitLabel: string
  guestName: string
  dateLabel: string
  amountXof: number
  method: 'Espèces' | 'Carte' | 'Wave' | 'Orange Money' | 'MTN Money' | 'Moov Money'
  type: 'Acompte' | 'Solde' | 'Total' | 'Supplément'
  author: string
}

export interface ShowcaseModerationEvent {
  id: string
  establishmentId: string
  establishmentName: string
  decision: 'approved' | 'rejected' | 'suspended' | 'reactivated'
  reason: string
  actor: string
  dateLabel: string
}

export const SHOWCASE_ESTABLISHMENTS: ShowcaseEstablishment[] = [
  {
    id: 'est-cocody',
    organizationName: 'Résidences Groupe A',
    name: 'Résidence Cocody — YaPlace',
    slug: 'cocody-laafia-so',
    code: 'COC',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Cocody Danga',
    country: 'Côte d’Ivoire',
    publicPhone: '+225 07 07 00 00 01',
    description:
      'Résidence calme et lumineuse située à Cocody Danga, à proximité du Plateau et des grands axes. Logements climatisés avec groupe électrogène et parking sécurisé.',
    coverImage: '/images/res-cocody.jpg',
    gallery: [
      '/images/res-cocody.jpg',
      '/images/cocody-studio-01.jpg',
      '/images/cocody-deluxe.jpg',
      '/images/suite-bathroom.jpg',
    ],
    amenities: [
      'Wi-Fi fibre',
      'Climatisation',
      'Parking sécurisé',
      'Groupe électrogène',
      'Cuisine équipée',
      'Sécurité 24h/24',
    ],
    checkInTime: '14:00',
    checkOutTime: '12:00',
    bookingMode: 'manual_approval',
    cancellationPolicy:
      'Annulation gratuite en ligne jusqu’à 24 h avant l’arrivée sans acompte versé.',
    freeCancelHours: 24,
    validationStatus: 'approved',
    isArchived: false,
    unitsCount: 4,
    submittedAt: '12 déc. 2026',
  },
  {
    id: 'est-marcory',
    organizationName: 'Résidences Groupe A',
    name: 'Résidence Marcory — Les Palmiers',
    slug: 'marcory-palmiers',
    code: 'MAR',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Marcory Résidentiel',
    country: 'Côte d’Ivoire',
    publicPhone: '+225 07 07 00 00 01',
    description:
      'Studios et appartements fonctionnels à Marcory Résidentiel, à 15 minutes de l’aéroport Félix Houphouët-Boigny. Confirmation instantanée disponible.',
    coverImage: '/images/res-marcory.jpg',
    gallery: [
      '/images/res-marcory.jpg',
      '/images/marcory-palmier.jpg',
      '/images/marcory-deluxe.jpg',
      '/images/suite-bathroom.jpg',
    ],
    amenities: [
      'Wi-Fi fibre',
      'Climatisation',
      'Parking privé',
      'Sécurité 24h/24',
      'Ascenseur',
    ],
    checkInTime: '14:00',
    checkOutTime: '12:00',
    bookingMode: 'instant_confirm',
    cancellationPolicy:
      'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte versé.',
    freeCancelHours: 24,
    validationStatus: 'approved',
    isArchived: false,
    unitsCount: 3,
    submittedAt: '14 déc. 2026',
  },
  {
    id: 'est-bassam',
    organizationName: 'Hôtel Océan Grand-Bassam',
    name: 'Hôtel Océan Grand-Bassam',
    slug: 'hotel-ocean-bassam',
    code: 'BAS',
    establishmentType: 'Hôtel',
    city: 'Grand-Bassam',
    neighborhood: 'Quartier France',
    country: 'Côte d’Ivoire',
    publicPhone: '+225 07 07 00 00 02',
    description:
      'Hôtel de charme en bord de mer au Quartier France. Chambres climatisées avec terrasse privée et suites familiales donnant sur le patio arboré.',
    coverImage: '/images/bassam-ocean.jpg',
    gallery: [
      '/images/bassam-ocean.jpg',
      '/images/bassam-patio.jpg',
      '/images/bassam-suite.jpg',
      '/images/suite-bathroom.jpg',
    ],
    amenities: [
      'Vue mer',
      'Wi-Fi',
      'Climatisation',
      'Restaurant',
      'Parking',
      'Patio arboré',
    ],
    checkInTime: '15:00',
    checkOutTime: '12:00',
    bookingMode: 'manual_approval',
    cancellationPolicy:
      'Annulation autonome jusqu’à 24 h avant l’arrivée sans acompte. Au-delà, contacter la réception.',
    freeCancelHours: 24,
    validationStatus: 'approved',
    isArchived: false,
    unitsCount: 3,
    submittedAt: '10 déc. 2026',
  },
  {
    id: 'est-assinie',
    organizationName: 'Résidences Groupe A',
    name: 'Villa Assinie — Lagune Claire',
    slug: 'assinie-lagune-claire',
    code: 'ASS',
    establishmentType: 'Villa & Suites',
    city: 'Assinie',
    neighborhood: 'Assinie Mafia',
    country: 'Côte d’Ivoire',
    publicPhone: '+225 07 07 00 00 01',
    description:
      'Villa avec accès direct à la lagune et piscine privée. Dossier soumis à la modération YaPlace avant ouverture des réservations en ligne.',
    coverImage: '/images/assinie-villa.jpg',
    gallery: ['/images/assinie-villa.jpg', '/images/hero-residence.jpg'],
    amenities: ['Piscine privée', 'Accès lagune', 'Climatisation', 'Terrasse aménagée'],
    checkInTime: '15:00',
    checkOutTime: '11:00',
    bookingMode: 'manual_approval',
    cancellationPolicy: 'Conditions communiquées après validation de l’établissement.',
    freeCancelHours: 24,
    validationStatus: 'pending_review',
    isArchived: false,
    unitsCount: 1,
    submittedAt: '23 déc. 2026',
  },
]

export const SHOWCASE_UNITS: ShowcaseUnit[] = [
  {
    id: 'unit-coc-01',
    establishmentId: 'est-cocody',
    establishmentSlug: 'cocody-laafia-so',
    establishmentName: 'Résidence Cocody — YaPlace',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Cocody Danga',
    number: '01',
    name: 'Studio 01 — Lagune',
    unitType: 'Studio',
    description:
      'Studio meublé lumineux avec coin salon, kitchenette équipée, lit Queen et salle d’eau moderne. Idéal pour un séjour professionnel ou un week-end au calme.',
    capacity: 2,
    bedsSummary: '1 lit Queen (160 × 200)',
    surfaceSqm: 38,
    amenities: ['Wi-Fi fibre', 'Climatisation', 'Smart TV', 'Kitchenette', 'Coffre-fort', 'Eau chaude'],
    priceHourXof: 6000,
    priceDayXof: 45000,
    priceWeekXof: 270000,
    priceMonthXof: 850000,
    coverImage: '/images/cocody-studio-01.jpg',
    gallery: ['/images/cocody-studio-01.jpg', '/images/suite-bathroom.jpg', '/images/res-cocody.jpg'],
    bookingMode: 'manual_approval',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'clean',
    occupationStatus: 'free',
    isPublished: true,
  },
  {
    id: 'unit-coc-02',
    establishmentId: 'est-cocody',
    establishmentSlug: 'cocody-laafia-so',
    establishmentName: 'Résidence Cocody — YaPlace',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Cocody Danga',
    number: '02',
    name: 'Appartement 02 — Danga Deluxe',
    unitType: 'Appartement',
    description:
      'Grand appartement deux pièces avec balcon privé, séjour spacieux, cuisine complète et machine à laver. Adapté aux séjours moyens ou en famille.',
    capacity: 4,
    bedsSummary: '1 lit King + 1 canapé-lit',
    surfaceSqm: 64,
    amenities: ['Wi-Fi fibre', 'Climatisation', 'Balcon', 'Cuisine complète', 'Machine à laver', 'Parking'],
    priceHourXof: 10000,
    priceDayXof: 75000,
    priceWeekXof: 450000,
    priceMonthXof: 1400000,
    coverImage: '/images/cocody-deluxe.jpg',
    gallery: ['/images/cocody-deluxe.jpg', '/images/suite-bathroom.jpg', '/images/res-cocody.jpg'],
    bookingMode: 'manual_approval',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'clean',
    occupationStatus: 'occupied',
    isPublished: true,
  },
  {
    id: 'unit-coc-03',
    establishmentId: 'est-cocody',
    establishmentSlug: 'cocody-laafia-so',
    establishmentName: 'Résidence Cocody — YaPlace',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Cocody Danga',
    number: '03',
    name: 'Suite 03 — Exécutive',
    unitType: 'Suite',
    description:
      'Suite calme donnant sur la cour arborée avec bureau ergonomique, coin salon indépendant et salle de bain spacieuse.',
    capacity: 2,
    bedsSummary: '1 lit King (180 × 200)',
    surfaceSqm: 48,
    amenities: ['Wi-Fi fibre', 'Climatisation', 'Bureau', 'Smart TV', 'Eau chaude'],
    priceHourXof: 8000,
    priceDayXof: 60000,
    priceWeekXof: 360000,
    priceMonthXof: 1150000,
    coverImage: '/images/chambre-emeraude.jpg',
    gallery: ['/images/chambre-emeraude.jpg', '/images/suite-bathroom.jpg'],
    bookingMode: 'manual_approval',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'dirty',
    occupationStatus: 'free',
    isPublished: true,
  },
  {
    id: 'unit-coc-04',
    establishmentId: 'est-cocody',
    establishmentSlug: 'cocody-laafia-so',
    establishmentName: 'Résidence Cocody — YaPlace',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Cocody Danga',
    number: '04',
    name: 'Chambre 04 — Standard Cour',
    unitType: 'Chambre',
    description:
      'Chambre confortable avec lit double et salle d’eau privative, entretenue quotidiennement.',
    capacity: 2,
    bedsSummary: '1 lit double (140 × 190)',
    surfaceSqm: 26,
    amenities: ['Wi-Fi fibre', 'Climatisation', 'TV', 'Eau chaude'],
    priceHourXof: 5000,
    priceDayXof: 32000,
    priceWeekXof: 195000,
    priceMonthXof: 620000,
    coverImage: '/images/chambre-petrole.jpg',
    gallery: ['/images/chambre-petrole.jpg', '/images/suite-bathroom.jpg'],
    bookingMode: 'manual_approval',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'clean',
    occupationStatus: 'maintenance',
    isPublished: false,
  },
  {
    id: 'unit-mar-01',
    establishmentId: 'est-marcory',
    establishmentSlug: 'marcory-palmiers',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Marcory Résidentiel',
    number: '01',
    name: 'Studio 01 — Palmier Vert',
    unitType: 'Studio',
    description:
      'Studio épuré et climatisé au calme de Marcory Résidentiel, proche Zone 4 et de l’aéroport. Réservation instantanée.',
    capacity: 2,
    bedsSummary: '1 lit double (140 × 190)',
    surfaceSqm: 34,
    amenities: ['Wi-Fi fibre', 'Climatisation', 'Bureau', 'Douche à l’italienne', 'Parking'],
    priceHourXof: 4000,
    priceDayXof: 30000,
    priceWeekXof: 180000,
    priceMonthXof: 580000,
    coverImage: '/images/marcory-palmier.jpg',
    gallery: ['/images/marcory-palmier.jpg', '/images/suite-bathroom.jpg', '/images/res-marcory.jpg'],
    bookingMode: 'instant_confirm',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'clean',
    occupationStatus: 'occupied',
    isPublished: true,
  },
  {
    id: 'unit-mar-02',
    establishmentId: 'est-marcory',
    establishmentSlug: 'marcory-palmiers',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    establishmentType: 'Résidence meublée',
    city: 'Abidjan',
    neighborhood: 'Marcory Résidentiel',
    number: '02',
    name: 'Appartement 02 — Palmier Deluxe',
    unitType: 'Appartement',
    description:
      'Appartement traversant lumineux avec salon contemporain, salle à manger et cuisine équipée.',
    capacity: 4,
    bedsSummary: '2 lits doubles',
    surfaceSqm: 58,
    amenities: ['Wi-Fi fibre', 'Climatisation', 'Cuisine équipée', 'Parking privé', 'Smart TV'],
    priceHourXof: 7500,
    priceDayXof: 55000,
    priceWeekXof: 330000,
    priceMonthXof: 1050000,
    coverImage: '/images/marcory-deluxe.jpg',
    gallery: ['/images/marcory-deluxe.jpg', '/images/suite-bathroom.jpg', '/images/res-marcory.jpg'],
    bookingMode: 'instant_confirm',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'in_progress',
    occupationStatus: 'reserved',
    isPublished: true,
  },
  {
    id: 'unit-bas-01',
    establishmentId: 'est-bassam',
    establishmentSlug: 'hotel-ocean-bassam',
    establishmentName: 'Hôtel Océan Grand-Bassam',
    establishmentType: 'Hôtel',
    city: 'Grand-Bassam',
    neighborhood: 'Quartier France',
    number: '01',
    name: 'Chambre 01 — Vue Océan',
    unitType: 'Chambre',
    description:
      'Chambre lumineuse face à l’Atlantique avec terrasse privée, literie haut de gamme et brise marine.',
    capacity: 2,
    bedsSummary: '1 lit King (180 × 200)',
    surfaceSqm: 36,
    amenities: ['Vue mer', 'Terrasse', 'Climatisation', 'Wi-Fi', 'Mini-bar'],
    priceHourXof: 8000,
    priceDayXof: 55000,
    priceWeekXof: 330000,
    priceMonthXof: 1100000,
    coverImage: '/images/bassam-ocean.jpg',
    gallery: ['/images/bassam-ocean.jpg', '/images/suite-bathroom.jpg', '/images/bassam-patio.jpg'],
    bookingMode: 'manual_approval',
    checkInTime: '15:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation autonome jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'clean',
    occupationStatus: 'free',
    isPublished: true,
  },
  {
    id: 'unit-bas-02',
    establishmentId: 'est-bassam',
    establishmentSlug: 'hotel-ocean-bassam',
    establishmentName: 'Hôtel Océan Grand-Bassam',
    establishmentType: 'Hôtel',
    city: 'Grand-Bassam',
    neighborhood: 'Quartier France',
    number: '02',
    name: 'Suite 02 — Familiale Patio',
    unitType: 'Suite',
    description:
      'Suite spacieuse donnant sur le patio arboré, conçue pour accueillir confortablement quatre voyageurs.',
    capacity: 4,
    bedsSummary: '1 lit King + 2 lits simples',
    surfaceSqm: 56,
    amenities: ['Patio privé', 'Climatisation', 'Wi-Fi', 'Salon séparé', 'Restaurant'],
    priceHourXof: 12000,
    priceDayXof: 85000,
    priceWeekXof: 510000,
    priceMonthXof: 1650000,
    coverImage: '/images/bassam-suite.jpg',
    gallery: ['/images/bassam-suite.jpg', '/images/bassam-patio.jpg', '/images/suite-bathroom.jpg'],
    bookingMode: 'manual_approval',
    checkInTime: '15:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Annulation autonome jusqu’à 24 h avant l’arrivée sans acompte.',
    housekeepingStatus: 'clean',
    occupationStatus: 'free',
    isPublished: true,
  },
]

export const SHOWCASE_RESERVATIONS: ShowcaseReservation[] = [
  {
    id: 'res-101',
    referenceCode: 'LFS-2026-482104',
    establishmentId: 'est-cocody',
    establishmentName: 'Résidence Cocody — YaPlace',
    unitId: 'unit-coc-01',
    unitNumber: '01',
    unitName: 'Studio 01 — Lagune',
    guestName: 'Koffi Yao',
    guestPhone: '+225 07 07 00 00 06',
    guestsCount: 2,
    channel: 'web',
    checkInDate: '2026-12-24',
    checkOutDate: '2026-12-26',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    nights: 2,
    quotedAmountXof: 90000,
    paidAmountXof: 0,
    reservationStatus: 'pending',
    occupationStatus: 'reserved',
    housekeepingStatus: 'clean',
    paymentStatus: 'unpaid',
    expiresAtLabel: 'Expire aujourd’hui à 18:05',
    nextAction: 'Confirmer ou refuser',
    notes: 'Arrivée souhaitée vers 15h00 depuis l’aéroport.',
    acceptedTerms: 'Annulation gratuite jusqu’à 24 h avant l’arrivée sans acompte.',
    createdAtLabel: '24 déc. 2026 · 16:05',
  },
  {
    id: 'res-102',
    referenceCode: 'LFS-2026-481920',
    establishmentId: 'est-cocody',
    establishmentName: 'Résidence Cocody — YaPlace',
    unitId: 'unit-coc-02',
    unitNumber: '02',
    unitName: 'Appartement 02 — Danga Deluxe',
    guestName: 'Aminata Diabaté',
    guestPhone: '+225 05 44 12 88 90',
    guestsCount: 3,
    channel: 'comptoir',
    checkInDate: '2026-12-22',
    checkOutDate: '2026-12-25',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    nights: 3,
    quotedAmountXof: 225000,
    paidAmountXof: 125000,
    reservationStatus: 'checked_in',
    occupationStatus: 'occupied',
    housekeepingStatus: 'clean',
    paymentStatus: 'partial',
    nextAction: 'Encaisser solde / départ',
    acceptedTerms: 'Tarif comptoir nuitée · règlement solde au départ.',
    createdAtLabel: '22 déc. 2026 · 13:18',
  },
  {
    id: 'res-103',
    referenceCode: 'LFS-2026-481655',
    establishmentId: 'est-marcory',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    unitId: 'unit-mar-01',
    unitNumber: '01',
    unitName: 'Studio 01 — Palmier Vert',
    guestName: 'Jean-Baptiste Koné',
    guestPhone: '+225 01 40 23 11 09',
    guestsCount: 1,
    channel: 'web',
    checkInDate: '2026-12-23',
    checkOutDate: '2026-12-24',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    nights: 1,
    quotedAmountXof: 30000,
    paidAmountXof: 30000,
    reservationStatus: 'checked_in',
    occupationStatus: 'occupied',
    housekeepingStatus: 'clean',
    paymentStatus: 'paid',
    nextAction: 'Enregistrer le départ',
    acceptedTerms: 'Confirmation instantanée · réglé intégralement.',
    createdAtLabel: '23 déc. 2026 · 09:42',
  },
  {
    id: 'res-104',
    referenceCode: 'LFS-2026-482012',
    establishmentId: 'est-marcory',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    unitId: 'unit-mar-02',
    unitNumber: '02',
    unitName: 'Appartement 02 — Palmier Deluxe',
    guestName: 'Salimata Bamba',
    guestPhone: '+225 07 88 45 20 14',
    guestsCount: 2,
    channel: 'whatsapp',
    checkInDate: '2026-12-24',
    checkOutDate: '2026-12-27',
    checkInTime: '16:00',
    checkOutTime: '12:00',
    nights: 3,
    quotedAmountXof: 165000,
    paidAmountXof: 65000,
    reservationStatus: 'confirmed',
    occupationStatus: 'reserved',
    housekeepingStatus: 'in_progress',
    paymentStatus: 'partial',
    nextAction: 'Attendre fin ménage',
    acceptedTerms: 'Acompte reçu par Wave · solde à la remise de clé.',
    createdAtLabel: '23 déc. 2026 · 19:10',
  },
  {
    id: 'res-105',
    referenceCode: 'LFS-2026-481301',
    establishmentId: 'est-cocody',
    establishmentName: 'Résidence Cocody — YaPlace',
    unitId: 'unit-coc-03',
    unitNumber: '03',
    unitName: 'Suite 03 — Exécutive',
    guestName: 'Franck Kouadio',
    guestPhone: '+225 07 52 90 13 44',
    guestsCount: 2,
    channel: 'telephone',
    checkInDate: '2026-12-25',
    checkOutDate: '2026-12-28',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    nights: 3,
    quotedAmountXof: 180000,
    paidAmountXof: 0,
    reservationStatus: 'confirmed',
    occupationStatus: 'reserved',
    housekeepingStatus: 'dirty',
    paymentStatus: 'unpaid',
    nextAction: 'Valider ménage avant clé',
    acceptedTerms: 'Réservation téléphone · paiement sur place à l’arrivée.',
    createdAtLabel: '21 déc. 2026 · 11:02',
  },
]

export const SHOWCASE_PLANNING_DAYS = [
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-27',
  '2026-12-28',
  '2026-12-29',
  '2026-12-30',
]

export const SHOWCASE_PLANNING_BLOCKS: ShowcasePlanningBlock[] = [
  {
    id: 'blk-1',
    unitId: 'unit-coc-01',
    reservationId: 'res-101',
    label: 'Koffi Yao',
    sublabel: 'Option web · 2 nuits',
    startDate: '2026-12-24',
    endDate: '2026-12-26',
    type: 'pending_hold',
    channel: 'web',
  },
  {
    id: 'blk-2',
    unitId: 'unit-coc-02',
    reservationId: 'res-102',
    label: 'Aminata Diabaté',
    sublabel: 'Séjour actif',
    startDate: '2026-12-24',
    endDate: '2026-12-25',
    type: 'active_stay',
    channel: 'comptoir',
  },
  {
    id: 'blk-3',
    unitId: 'unit-coc-03',
    reservationId: 'res-105',
    label: 'Franck Kouadio',
    sublabel: 'Confirmée · Tél.',
    startDate: '2026-12-25',
    endDate: '2026-12-28',
    type: 'confirmed_reservation',
    channel: 'telephone',
  },
  {
    id: 'blk-4',
    unitId: 'unit-coc-04',
    label: 'Maintenance clim',
    sublabel: 'Intervention technicien',
    startDate: '2026-12-24',
    endDate: '2026-12-27',
    type: 'maintenance',
    reason: 'Remplacement compresseur climatisation',
  },
  {
    id: 'blk-5',
    unitId: 'unit-mar-01',
    reservationId: 'res-103',
    label: 'Jean-Baptiste Koné',
    sublabel: 'Départ 12:00',
    startDate: '2026-12-24',
    endDate: '2026-12-25',
    type: 'active_stay',
    channel: 'web',
  },
  {
    id: 'blk-6',
    unitId: 'unit-mar-02',
    reservationId: 'res-104',
    label: 'Salimata Bamba',
    sublabel: 'WhatsApp · 3 nuits',
    startDate: '2026-12-24',
    endDate: '2026-12-27',
    type: 'confirmed_reservation',
    channel: 'whatsapp',
  },
]

export const SHOWCASE_PAYMENTS: ShowcasePayment[] = [
  {
    id: 'pay-1',
    receiptNumber: 'REC-20261224-00018',
    reservationRef: 'LFS-2026-482012',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    unitLabel: 'Appartement 02',
    guestName: 'Salimata Bamba',
    dateLabel: '24 déc. 2026 · 09:15',
    amountXof: 65000,
    method: 'Wave',
    type: 'Acompte',
    author: 'Mariam Réception',
  },
  {
    id: 'pay-2',
    receiptNumber: 'REC-20261223-00017',
    reservationRef: 'LFS-2026-481655',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    unitLabel: 'Studio 01',
    guestName: 'Jean-Baptiste Koné',
    dateLabel: '23 déc. 2026 · 14:22',
    amountXof: 30000,
    method: 'Orange Money',
    type: 'Total',
    author: 'Mariam Réception',
  },
  {
    id: 'pay-3',
    receiptNumber: 'REC-20261222-00016',
    reservationRef: 'LFS-2026-481920',
    establishmentName: 'Résidence Cocody — YaPlace',
    unitLabel: 'Appartement 02',
    guestName: 'Aminata Diabaté',
    dateLabel: '22 déc. 2026 · 13:20',
    amountXof: 125000,
    method: 'Espèces',
    type: 'Acompte',
    author: 'Mariam Réception',
  },
]

export const SHOWCASE_MODERATION_EVENTS: ShowcaseModerationEvent[] = [
  {
    id: 'mod-1',
    establishmentId: 'est-cocody',
    establishmentName: 'Résidence Cocody — YaPlace',
    decision: 'approved',
    reason: 'Dossier conforme, photos réelles et localisation vérifiée à Cocody Danga.',
    actor: 'Admin Plateforme YaPlace',
    dateLabel: '12 déc. 2026 · 11:05',
  },
  {
    id: 'mod-2',
    establishmentId: 'est-marcory',
    establishmentName: 'Résidence Marcory — Les Palmiers',
    decision: 'approved',
    reason: 'Établissement conforme et ouvert à la confirmation instantanée.',
    actor: 'Admin Plateforme YaPlace',
    dateLabel: '14 déc. 2026 · 15:40',
  },
  {
    id: 'mod-3',
    establishmentId: 'est-bassam',
    establishmentName: 'Hôtel Océan Grand-Bassam',
    decision: 'approved',
    reason: 'Agrément vérifié pour le site de Grand-Bassam.',
    actor: 'Admin Plateforme YaPlace',
    dateLabel: '10 déc. 2026 · 09:30',
  },
]

export const SHOWCASE_OCCUPANCY_7D = [
  { day: 'Jeu', date: '24/12', rate: 67, occupied: 4, total: 6 },
  { day: 'Ven', date: '25/12', rate: 83, occupied: 5, total: 6 },
  { day: 'Sam', date: '26/12', rate: 67, occupied: 4, total: 6 },
  { day: 'Dim', date: '27/12', rate: 50, occupied: 3, total: 6 },
  { day: 'Lun', date: '28/12', rate: 33, occupied: 2, total: 6 },
  { day: 'Mar', date: '29/12', rate: 33, occupied: 2, total: 6 },
  { day: 'Mer', date: '30/12', rate: 50, occupied: 3, total: 6 },
]

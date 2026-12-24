export type EstablishmentStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'suspended'

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'cancelled'
  | 'rejected'
  | 'expired'

export type HousekeepingStatus = 'clean' | 'dirty' | 'in_progress' | 'inspection'

/**
 * Un hébergement n'est visible et réservable publiquement que si son
 * établissement est validé & actif ET que le logement est publié.
 */
export function isPubliclyBookable(
  orgStatus: 'active' | 'suspended',
  establishmentStatus: EstablishmentStatus,
  isUnitPublished: boolean,
  isUnitArchived: boolean
): boolean {
  return (
    orgStatus === 'active' &&
    establishmentStatus === 'approved' &&
    isUnitPublished &&
    !isUnitArchived
  )
}

const allowedReservationTransitions: Record<ReservationStatus, ReservationStatus[]> = {
  pending: ['confirmed', 'rejected', 'cancelled', 'expired'],
  confirmed: ['checked_in', 'cancelled'],
  checked_in: [],
  cancelled: [],
  rejected: [],
  expired: [],
}

export function canTransitionReservation(
  from: ReservationStatus,
  to: ReservationStatus
): boolean {
  return allowedReservationTransitions[from].includes(to)
}

/**
 * La remise de clé exige un logement propre (ménage validé).
 */
export function canHandOverKey(housekeepingStatus: HousekeepingStatus): boolean {
  return housekeepingStatus === 'clean'
}

import { brandConfig } from '@/config/brand'

export type BlockType =
  | 'pending_hold'
  | 'confirmed_reservation'
  | 'active_stay'
  | 'maintenance'

export interface RoomBlockInterval {
  id: string
  unitId: string
  startIso: string // début inclus [
  endIso: string   // fin exclue )
  blockType: BlockType
  isActive: boolean
  expiresAtIso?: string | null
}

/**
 * Calcule le nombre de nuits sur la règle [arrivée incluse, départ exclu).
 * Du 10 au 12 => 2 nuits.
 */
export function calculateNights(checkInIso: string, checkOutIso: string): number {
  const inDate = new Date(checkInIso)
  const outDate = new Date(checkOutIso)
  const inUtcDay = Date.UTC(inDate.getUTCFullYear(), inDate.getUTCMonth(), inDate.getUTCDate())
  const outUtcDay = Date.UTC(outDate.getUTCFullYear(), outDate.getUTCMonth(), outDate.getUTCDate())
  const diffDays = Math.round((outUtcDay - inUtcDay) / 86_400_000)
  return diffDays > 0 ? diffDays : 0
}

/**
 * Vérifie si deux plages semi-ouvertes [aStart, aEnd) et [bStart, bEnd) se chevauchent.
 * Les séjours contigus [10, 12) et [12, 14) retournent FALSE (compatibles).
 */
export function rangesOverlap(
  aStartIso: string,
  aEndIso: string,
  bStartIso: string,
  bEndIso: string
): boolean {
  const aStart = new Date(aStartIso).getTime()
  const aEnd = new Date(aEndIso).getTime()
  const bStart = new Date(bStartIso).getTime()
  const bEnd = new Date(bEndIso).getTime()
  if (aEnd <= aStart || bEnd <= bStart) {
    throw new Error('La date de fin doit être strictement postérieure à la date de début.')
  }
  return aStart < bEnd && bStart < aEnd
}

/**
 * Vérifie si un blocage est encore effectif à l'instant `nowIso` (ignore les options expirées).
 */
export function isBlockEffective(block: RoomBlockInterval, nowIso: string): boolean {
  if (!block.isActive) return false
  if (block.blockType === 'pending_hold' && block.expiresAtIso) {
    return new Date(block.expiresAtIso).getTime() > new Date(nowIso).getTime()
  }
  return true
}

/**
 * Vérifie si un créneau demandé entre en conflit avec les blocages actifs d'un logement physique.
 */
export function findConflictingBlock(
  blocks: RoomBlockInterval[],
  unitId: string,
  startIso: string,
  endIso: string,
  nowIso: string,
  excludeBlockId?: string
): RoomBlockInterval | null {
  for (const block of blocks) {
    if (block.id === excludeBlockId) continue
    if (block.unitId !== unitId) continue
    if (!isBlockEffective(block, nowIso)) continue
    if (rangesOverlap(startIso, endIso, block.startIso, block.endIso)) {
      return block
    }
  }
  return null
}

/**
 * Calcule l'échéance d'une demande manuelle `pending_hold`:
 * - 2h si arrivée dans moins de 48h
 * - 24h sinon (ou valeur paramétrée par l'établissement)
 * - au plus tard à l'heure d'arrivée
 */
export function computePendingHoldExpiry(
  nowIso: string,
  checkInIso: string,
  customLongHours = brandConfig.defaultPendingHoldHoursLong,
  customShortHours = brandConfig.defaultPendingHoldHoursShort
): string {
  const nowMs = new Date(nowIso).getTime()
  const checkInMs = new Date(checkInIso).getTime()
  const hoursUntilArrival = (checkInMs - nowMs) / 3_600_000
  const holdHours = hoursUntilArrival < 48 ? customShortHours : customLongHours
  const rawExpiryMs = nowMs + holdHours * 3_600_000
  return new Date(Math.min(rawExpiryMs, checkInMs)).toISOString()
}

/**
 * Détermine si un voyageur peut annuler en autonomie :
 * au moins 24h avant l'arrivée ET aucun acompte encaissé.
 */
export function canTravelerSelfCancel(
  nowIso: string,
  checkInIso: string,
  amountPaidXof: number,
  freeCancelHours = brandConfig.defaultFreeCancellationHours
): { allowed: boolean; reason?: string } {
  if (amountPaidXof > 0) {
    return {
      allowed: false,
      reason: 'Un acompte a déjà été encaissé : l’annulation doit être traitée par la réception.',
    }
  }
  const hoursLeft = (new Date(checkInIso).getTime() - new Date(nowIso).getTime()) / 3_600_000
  if (hoursLeft < freeCancelHours) {
    return {
      allowed: false,
      reason: `À moins de ${freeCancelHours}h de l’arrivée, merci de contacter la réception pour annuler.`,
    }
  }
  return { allowed: true }
}

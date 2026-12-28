export type OrgRole = 'owner' | 'manager' | 'receptionist' | 'housekeeping'

export type ActionKey =
  | 'org.manage_team'
  | 'site.create_edit'
  | 'site.submit_odace'
  | 'unit.manage_inventory'
  | 'unit.edit_pricing'
  | 'unit.publish'
  | 'reservation.read'
  | 'reservation.write'
  | 'stay.checkin_checkout'
  | 'housekeeping.validate'
  | 'maintenance.manage'
  | 'cashbox.record_payment'
  | 'expense.petty_cash'
  | 'expense.full'
  | 'reports.read_export'
  | 'platform.moderate'

export interface AccessContext {
  isPlatformAdmin: boolean
  isActiveMember: boolean
  orgRole?: OrgRole | null
  assignedResidenceIds?: string[]
  canWriteOperations?: boolean
  canManagePricing?: boolean
}

/**
 * Matrice RBAC unique appliquée côté serveur (et reflétée en base par RLS).
 */
export function hasPermission(
  ctx: AccessContext,
  action: ActionKey,
  targetResidenceId?: string
): boolean {
  if (action === 'platform.moderate') {
    return ctx.isPlatformAdmin
  }

  if (!ctx.isActiveMember || !ctx.orgRole) return false

  // Contrôle du périmètre établissement (sauf owner)
  if (
    ctx.orgRole !== 'owner' &&
    targetResidenceId &&
    ctx.assignedResidenceIds &&
    !ctx.assignedResidenceIds.includes(targetResidenceId)
  ) {
    return false
  }

  switch (ctx.orgRole) {
    case 'owner':
      return true
    case 'manager':
      if (action === 'reservation.read' || action === 'reports.read_export') return true
      if (action === 'unit.edit_pricing' || action === 'unit.publish') {
        return Boolean(ctx.canManagePricing)
      }
      if (
        action === 'reservation.write' ||
        action === 'stay.checkin_checkout' ||
        action === 'maintenance.manage' ||
        action === 'housekeeping.validate' ||
        action === 'cashbox.record_payment' ||
        action === 'expense.petty_cash'
      ) {
        return Boolean(ctx.canWriteOperations)
      }
      return false
    case 'receptionist':
      return (
        action === 'reservation.read' ||
        action === 'reservation.write' ||
        action === 'stay.checkin_checkout' ||
        action === 'housekeeping.validate' ||
        action === 'maintenance.manage' ||
        action === 'cashbox.record_payment' ||
        action === 'expense.petty_cash'
      )
    case 'housekeeping':
      return action === 'housekeeping.validate'
    default:
      return false
  }
}

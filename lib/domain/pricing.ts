export type DurationUnit = 'hours' | 'days' | 'weeks' | 'months'

export interface UnitRateCard {
  priceHourXof: number
  priceDayXof: number
  priceWeekXof: number
  priceMonthXof: number
}

/**
 * Calcule le montant entier en FCFA selon la durée choisie.
 */
export function calculateStayAmount(
  rates: UnitRateCard,
  durationUnit: DurationUnit,
  quantity: number
): number {
  const safeQty = Math.max(1, Math.floor(quantity))
  switch (durationUnit) {
    case 'hours':
      return Math.round(rates.priceHourXof) * safeQty
    case 'weeks':
      return Math.round(rates.priceWeekXof) * safeQty
    case 'months':
      return Math.round(rates.priceMonthXof) * safeQty
    case 'days':
    default:
      return Math.round(rates.priceDayXof) * safeQty
  }
}

/**
 * Calcule les heures et le supplément de dépassement au départ.
 */
export function calculateOvertime(
  expectedCheckoutIso: string,
  actualCheckoutIso: string,
  hourlyRateXof: number
): { overtimeHours: number; overtimeAmountXof: number } {
  const expectedMs = new Date(expectedCheckoutIso).getTime()
  const actualMs = new Date(actualCheckoutIso).getTime()
  if (actualMs <= expectedMs) {
    return { overtimeHours: 0, overtimeAmountXof: 0 }
  }
  const diffHours = Math.ceil((actualMs - expectedMs) / 3_600_000)
  return {
    overtimeHours: diffHours,
    overtimeAmountXof: diffHours * Math.round(hourlyRateXof),
  }
}

export interface PaymentMovement {
  amountXof: number
  status: 'valid' | 'voided' | 'refunded'
}

/**
 * Calcule le net encaissé et le reste à payer à partir des mouvements validés.
 * Aucun faux paiement : un départ ne remet jamais le solde à 0.
 */
export function calculateBalance(
  baseAmountXof: number,
  supplementsXof: number,
  payments: PaymentMovement[]
): { totalDueXof: number; netPaidXof: number; balanceDueXof: number } {
  const totalDueXof = Math.max(0, Math.round(baseAmountXof) + Math.round(supplementsXof))
  const netPaidXof = payments.reduce((sum, p) => {
    if (p.status === 'valid') return sum + Math.round(p.amountXof)
    if (p.status === 'refunded') return sum - Math.round(p.amountXof)
    return sum
  }, 0)
  return {
    totalDueXof,
    netPaidXof: Math.max(0, netPaidXof),
    balanceDueXof: Math.max(0, totalDueXof - Math.max(0, netPaidXof)),
  }
}

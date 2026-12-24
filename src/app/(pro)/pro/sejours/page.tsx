import { KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PaymentStatusPill } from '@/components/ui/status-pill'
import { SHOWCASE_RESERVATIONS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProStaysPage() {
  const activeStays = SHOWCASE_RESERVATIONS.filter((r) => r.reservationStatus === 'checked_in')

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Occupation en cours</p>
        <h1 className="page-title flex items-center gap-2.5">
          <KeyRound className="h-7 w-7 text-[var(--brand-navy)]" />
          Séjours & Départs
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Prolongations, suppléments horaires, encaissements, départs avec contrôle de dette et consignes ménage.
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Référence</th>
              <th>Client</th>
              <th>Site & logement</th>
              <th>Départ prévu</th>
              <th>Paiement</th>
              <th className="ds-num">Total</th>
              <th className="ds-num">Payé</th>
              <th className="ds-num">Solde</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {activeStays.map((s) => (
              <tr key={s.id}>
                <td className="tabular font-bold">{s.referenceCode}</td>
                <td className="font-bold">{s.guestName}</td>
                <td>
                  <div className="font-semibold">{s.unitName}</div>
                  <div className="text-xs text-[var(--text-muted)]">{s.establishmentName}</div>
                </td>
                <td className="tabular">{s.checkOutDate} · {s.checkOutTime}</td>
                <td><PaymentStatusPill status={s.paymentStatus} /></td>
                <td className="ds-num">{formatFcfa(s.quotedAmountXof)}</td>
                <td className="ds-num font-semibold text-[var(--success)]">{formatFcfa(s.paidAmountXof)}</td>
                <td className="ds-num font-extrabold">{formatFcfa(Math.max(0, s.quotedAmountXof - s.paidAmountXof))}</td>
                <td><Button variant="primary" size="sm">Préparer le départ</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

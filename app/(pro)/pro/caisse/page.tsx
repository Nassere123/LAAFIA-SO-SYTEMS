import { Printer, Wallet } from 'lucide-react'
import { Button } from '@/components/ds/button'
import { ReceiptPaper } from '@/components/ds/feedback'
import { SHOWCASE_PAYMENTS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProCashboxPage() {
  const total = SHOWCASE_PAYMENTS.reduce((sum, p) => sum + p.amountXof, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Journal & reçus numérotés</p>
          <h1 className="page-title flex items-center gap-2.5">
            <Wallet className="h-7 w-7 text-[var(--brand-navy)]" />
            Caisse & Reçus
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Saisie manuelle des règlements reçus (Espèces, Carte, Wave, Orange Money, MTN, Moov). Total affiché :{' '}
            <strong className="tabular text-[var(--brand-navy)]">{formatFcfa(total)}</strong>.
          </p>
        </div>
        <Button variant="secondary">
          <Printer className="h-4 w-4" />
          Imprimer le journal
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Reçu</th>
                <th>Date</th>
                <th>Client & dossier</th>
                <th>Établissement</th>
                <th>Mode</th>
                <th className="ds-num">Montant</th>
              </tr>
            </thead>
            <tbody>
              {SHOWCASE_PAYMENTS.map((p) => (
                <tr key={p.id}>
                  <td className="tabular font-bold">{p.receiptNumber}</td>
                  <td className="tabular text-xs">{p.dateLabel}</td>
                  <td>
                    <div className="font-bold">{p.guestName}</div>
                    <div className="tabular text-xs text-[var(--text-muted)]">{p.reservationRef}</div>
                  </td>
                  <td className="text-xs">{p.establishmentName}</td>
                  <td>{p.method}</td>
                  <td className="ds-num font-extrabold">{formatFcfa(p.amountXof)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ReceiptPaper
          receiptNumber={SHOWCASE_PAYMENTS[0].receiptNumber}
          establishmentName={SHOWCASE_PAYMENTS[0].establishmentName}
          guestName={SHOWCASE_PAYMENTS[0].guestName}
          unitLabel={SHOWCASE_PAYMENTS[0].unitLabel}
          reservationRef={SHOWCASE_PAYMENTS[0].reservationRef}
          dateLabel={SHOWCASE_PAYMENTS[0].dateLabel}
          method={SHOWCASE_PAYMENTS[0].method}
          paymentType={SHOWCASE_PAYMENTS[0].type}
          amountXof={SHOWCASE_PAYMENTS[0].amountXof}
          remainingXof={100000}
        />
      </div>
    </div>
  )
}

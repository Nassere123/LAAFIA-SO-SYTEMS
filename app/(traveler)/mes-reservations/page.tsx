import Link from 'next/link'
import { CalendarCheck, FileText, MapPin } from 'lucide-react'
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell'
import {
  PaymentStatusPill,
  ReservationStatusPill,
} from '@/components/ds/status-pill'
import { Button } from '@/components/ds/button'
import { Alert } from '@/components/ds/feedback'
import { SHOWCASE_RESERVATIONS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function MyReservationsPage() {
  const travelerRows = [SHOWCASE_RESERVATIONS[0], SHOWCASE_RESERVATIONS[3]]

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)]">
      <PublicHeader />
      <main className="pub-container flex-1 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Espace voyageur</p>
            <h1 className="page-title flex items-center gap-2.5">
              <CalendarCheck className="h-7 w-7 text-[var(--brand-navy)]" />
              Mes réservations
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Suivez vos demandes, séjours confirmés, acomptes versés et soldes restants auprès de toutes les enseignes.
            </p>
          </div>
          <Link href="/recherche" className="ds-btn ds-btn-primary ds-btn-sm no-underline">
            Nouvelle recherche
          </Link>
        </div>

        <Alert tone="info">
          L’annulation autonome est proposée jusqu’à 24 h avant l’arrivée sans acompte. Sinon, une demande est transmise à la réception.
        </Alert>

        <div className="space-y-4">
          {travelerRows.map((res) => {
            const remaining = Math.max(0, res.quotedAmountXof - res.paidAmountXof)
            return (
              <div key={res.id} className="ds-card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular text-xs font-extrabold text-[var(--brand-navy)]">
                      {res.referenceCode}
                    </span>
                    <ReservationStatusPill status={res.reservationStatus} />
                    <PaymentStatusPill status={res.paymentStatus} />
                  </div>
                  <h2 className="m-0 text-lg font-extrabold text-[var(--brand-navy)]">
                    {res.unitName}
                  </h2>
                  <p className="m-0 flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                    <MapPin className="h-4 w-4" />
                    {res.establishmentName}
                  </p>
                  <p className="tabular m-0 text-xs font-semibold text-[var(--brand-navy)]">
                    Du {res.checkInDate} ({res.checkInTime}) au {res.checkOutDate} ({res.checkOutTime}) ·{' '}
                    {res.nights} nuit{res.nights > 1 ? 's' : ''} · {res.guestsCount} voyageur(s)
                  </p>
                  {res.expiresAtLabel && (
                    <p className="m-0 text-xs font-bold text-[var(--warning)]">{res.expiresAtLabel}</p>
                  )}
                </div>

                <div className="flex flex-col items-start gap-3 border-t border-[var(--border)] pt-3 md:items-end md:border-t-0 md:pt-0">
                  <div className="md:text-right">
                    <p className="m-0 text-xs text-[var(--text-muted)]">Total : <strong className="tabular text-[var(--brand-navy)]">{formatFcfa(res.quotedAmountXof)}</strong></p>
                    <p className="m-0 text-xs text-[var(--text-muted)]">Acompte : <strong className="tabular text-[var(--success)]">{formatFcfa(res.paidAmountXof)}</strong></p>
                    <p className="tabular m-0 text-base font-extrabold text-[var(--brand-navy)]">
                      Reste dû : {formatFcfa(remaining)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm">
                      <FileText className="h-3.5 w-3.5" />
                      Reçu (aperçu)
                    </Button>
                    {res.paidAmountXof === 0 && (
                      <Button variant="danger" size="sm">
                        Annuler la demande
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

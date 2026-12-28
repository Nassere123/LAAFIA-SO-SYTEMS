'use client'

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Printer,
  XCircle,
} from 'lucide-react'
import { Payment, Residence, Reservation, Stay, UserProfile } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface TravelerSpaceViewProps {
  traveler: UserProfile
  reservations: Reservation[]
  stays: Stay[]
  payments: Payment[]
  residences: Residence[]
  onCancelReservation: (resId: string) => void
  onOpenReceipt: (payment: Payment) => void
  onBackToCatalog: () => void
}

export function TravelerSpaceView({
  traveler,
  reservations,
  stays,
  payments,
  residences,
  onCancelReservation,
  onOpenReceipt,
  onBackToCatalog,
}: TravelerSpaceViewProps) {
  const myReservations = reservations.filter(
    (r) => r.traveler_id === traveler.id || r.client_phone === traveler.phone
  )

  return (
    <div className="public-shell">
      <header className="public-header">
        <div className="public-header-inner">
          <div className="brand-lockup">
            <img src="/logo.png" alt="Laafia So" className="sidebar-main-logo" />
            <div className="brand-text">
              <strong>Laafia So — Espace Voyageur</strong>
              <span>Compte personnel : {traveler.name}</span>
            </div>
          </div>

          <button type="button" className="btn-secondary" onClick={onBackToCatalog}>
            <ArrowLeft /> Retour au catalogue
          </button>
        </div>
      </header>

      <main className="public-main">
        <div className="page-header">
          <div>
            <p className="eyebrow">Compte personnel multi-enseignes</p>
            <h1>Mes réservations ({myReservations.length})</h1>
            <p className="subtitle">
              Retrouvez toutes vos demandes et séjours dans les différents établissements
              partenaires Laafia So.
            </p>
          </div>
        </div>

        <div className="studio-list">
          {myReservations.length > 0 ? (
            myReservations.map((res) => {
              const residence = residences.find((r) => r.id === res.residence_id)
              const linkedStay = stays.find((s) => s.reservation_id === res.id)
              const linkedPayments = payments.filter(
                (p) =>
                  p.reservation_id === res.id ||
                  (linkedStay && p.stay_id === linkedStay.id)
              )
              const totalPaid =
                linkedStay?.amount_paid ??
                linkedPayments.reduce((a, b) => a + b.amount, 0) + (res.amount_paid || 0)
              const remaining = Math.max(
                0,
                (linkedStay?.total_amount ?? res.estimated_amount) - totalPaid
              )

              return (
                <div className="studio-row" key={res.id}>
                  <div className="row-thumb">
                    <img
                      src={residence?.cover_image || '/images/cocody-studio-01.jpg'}
                      alt={residence?.name || 'Établissement'}
                    />
                  </div>

                  <div className="row-main">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{residence?.name || 'Établissement'}</strong>
                      <span className="type-chip">
                        {res.reference_code || res.id} • Logement {res.studio_number}
                      </span>
                    </div>
                    <span>
                      <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                      {residence?.neighborhood}, {residence?.city} • Arrivée le{' '}
                      {new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      ({res.duration_value} nuit(s))
                    </span>
                    <div className="row-subnote">
                      Total : <strong>{formatFCFA(res.estimated_amount)}</strong> • Payé :{' '}
                      <strong>{formatFCFA(totalPaid)}</strong> • Solde restant :{' '}
                      <strong
                        style={{
                          color:
                            remaining > 0
                              ? 'var(--status-cleaning-fg)'
                              : 'var(--status-available-fg)',
                        }}
                      >
                        {formatFCFA(remaining)}
                      </strong>
                    </div>
                  </div>

                  <div>
                    <span
                      className={`status-pill ${
                        res.status === 'confirmed'
                          ? 'available'
                          : res.status === 'pending'
                          ? 'cleaning'
                          : res.status === 'completed'
                          ? 'occupied'
                          : 'maintenance'
                      }`}
                    >
                      {res.status === 'pending'
                        ? 'Demande envoyée'
                        : res.status === 'confirmed'
                        ? 'Confirmée'
                        : res.status === 'completed'
                        ? 'Séjour enregistré'
                        : 'Annulée'}
                    </span>
                  </div>

                  <div className="row-note">
                    <strong>{formatFCFA(remaining)}</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>Solde à régler</div>
                  </div>

                  <div className="row-actions">
                    {linkedPayments[0] && (
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => onOpenReceipt(linkedPayments[0])}
                      >
                        <Printer size={13} /> Reçu
                      </button>
                    )}
                    {(res.status === 'pending' || res.status === 'confirmed') && totalPaid === 0 && (
                      <button
                        type="button"
                        className="btn-danger-ghost"
                        onClick={() => onCancelReservation(res.id)}
                      >
                        <XCircle size={13} /> Annuler
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="empty-list">
              <CalendarDays size={28} style={{ margin: '0 auto 10px', color: 'var(--muted)' }} />
              <div>Vous n’avez pas encore de réservation enregistrée.</div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

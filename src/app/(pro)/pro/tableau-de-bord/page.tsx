'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  BedDouble,
  DoorClosed,
  DoorOpen,
  Plus,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { KpiCard } from '@/components/ui/kpi-card'
import { OccupancyBarChart, StatusDonutChart } from '@/components/ui/charts'
import {
  ChannelPill,
  HousekeepingStatusPill,
  OccupationStatusPill,
  PaymentStatusPill,
  ReservationStatusPill,
} from '@/components/ui/status-pill'
import { Modal } from '@/components/ui/modal'
import { Alert } from '@/components/ui/feedback'
import {
  SHOWCASE_OCCUPANCY_7D,
  SHOWCASE_RESERVATIONS,
  SHOWCASE_UNITS,
  type ShowcaseReservation,
} from '@/lib/data/showcase-data'
import { formatFcfa, formatTodayLabel } from '@/lib/format'

export default function ProDashboardPage() {
  const [filterMode, setFilterMode] = useState<'all' | 'pending' | 'arrivals' | 'departures' | 'balance'>('all')
  const [selectedReservation, setSelectedReservation] = useState<ShowcaseReservation | null>(null)
  const [newBookingOpen, setNewBookingOpen] = useState(false)
  const [actionToast, setActionToast] = useState<string | null>(null)

  // Périmètre du propriétaire A (Cocody + Marcory = 6 logements physiques)
  const orgUnits = SHOWCASE_UNITS.filter(
    (u) => u.establishmentId === 'est-cocody' || u.establishmentId === 'est-marcory',
  )

  const freeTonightCount = orgUnits.filter((u) => u.occupationStatus === 'free').length
  const occupiedCount = orgUnits.filter((u) => u.occupationStatus === 'occupied').length
  const reservedCount = orgUnits.filter((u) => u.occupationStatus === 'reserved').length
  const maintenanceCount = orgUnits.filter((u) => u.occupationStatus === 'maintenance').length

  const arrivalsToday = SHOWCASE_RESERVATIONS.filter(
    (r) => r.checkInDate === '2026-12-24' && (r.reservationStatus === 'pending' || r.reservationStatus === 'confirmed'),
  )
  const departuresToday = SHOWCASE_RESERVATIONS.filter(
    (r) => r.checkOutDate === '2026-12-24' && r.reservationStatus === 'checked_in',
  )
  const remainingBalance = SHOWCASE_RESERVATIONS.reduce(
    (sum, r) => sum + Math.max(0, r.quotedAmountXof - r.paidAmountXof),
    0,
  )

  const filteredReservations = useMemo(() => {
    switch (filterMode) {
      case 'pending':
        return SHOWCASE_RESERVATIONS.filter((r) => r.reservationStatus === 'pending')
      case 'arrivals':
        return arrivalsToday
      case 'departures':
        return departuresToday
      case 'balance':
        return SHOWCASE_RESERVATIONS.filter((r) => r.quotedAmountXof > r.paidAmountXof)
      default:
        return SHOWCASE_RESERVATIONS
    }
  }, [filterMode, arrivalsToday, departuresToday])

  const donutSegments = [
    { id: 'free', label: 'Libres', count: freeTonightCount, color: '#146343' },
    { id: 'occupied', label: 'Occupés', count: occupiedCount, color: '#012845' },
    { id: 'reserved', label: 'Réservés (à venir)', count: reservedCount, color: '#A6C5FE' },
    { id: 'maintenance', label: 'Maintenance', count: maintenanceCount, color: '#A32632' },
  ]

  function triggerQuickAction(message: string) {
    setActionToast(message)
    setSelectedReservation(null)
    setTimeout(() => setActionToast(null), 4000)
  }

  return (
    <div className="space-y-6">
      {/* En-tête de journée */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{formatTodayLabel(new Date('2026-12-24T16:00:00Z'))} · Africa/Abidjan</p>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Résidences Groupe A · Vue consolidée de vos 2 sites approuvés ({orgUnits.length} logements physiques).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/pro/arrivees" className="ds-btn ds-btn-secondary no-underline">
            <DoorOpen className="h-4 w-4" />
            Enregistrer une arrivée
          </Link>
          <Button variant="primary" onClick={() => setNewBookingOpen(true)}>
            <Plus className="h-4 w-4" />
            Nouvelle réservation
          </Button>
        </div>
      </div>

      {actionToast && <Alert tone="success">{actionToast}</Alert>}

      {/* Première rangée : 4 KPI (1re carte en dégradé pastel, 3 cartes blanches) */}
      <div className="ds-kpi-grid">
        <KpiCard
          primary
          label="Libres ce soir"
          value={String(freeTonightCount)}
          meta={`Sur ${orgUnits.length} logements du parc filtré`}
          icon={<BedDouble className="h-5 w-5" />}
          onClick={() => setFilterMode('all')}
        />
        <KpiCard
          label="Arrivées attendues"
          value={String(arrivalsToday.length)}
          meta="Prévues aujourd’hui (24/12)"
          icon={<DoorOpen className="h-5 w-5" />}
          onClick={() => setFilterMode('arrivals')}
        />
        <KpiCard
          label="Départs prévus"
          value={String(departuresToday.length)}
          meta="Clôtures attendues avant 12:00"
          icon={<DoorClosed className="h-5 w-5" />}
          onClick={() => setFilterMode('departures')}
        />
        <KpiCard
          label="Reste à encaisser"
          value={formatFcfa(remainingBalance)}
          meta="Sur les dossiers actifs affichés"
          icon={<Wallet className="h-5 w-5" />}
          onClick={() => setFilterMode('balance')}
        />
      </div>

      {/* Deuxième rangée : histogramme 7j + anneau exclusif */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Occupation sur 7 jours"
            subtitle="Calculée uniquement sur les réservations confirmées et séjours actifs (du 24 au 30 déc.)."
          />
          <OccupancyBarChart data={SHOWCASE_OCCUPANCY_7D} />
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="État actuel du parc"
            subtitle="Catégories exclusives : chaque logement n’est compté qu’une seule fois."
          />
          <StatusDonutChart segments={donutSegments} totalLabel="logements" />
        </Card>
      </div>

      {/* Actions du jour */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="section-title">Actions du jour</h2>
            <p className="m-0 mt-0.5 text-sm text-[var(--text-muted)]">
              Demandes à confirmer, arrivées et départs du périmètre autorisé. Cliquez sur une ligne pour ouvrir le dossier.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Tous' },
              { id: 'pending', label: 'À confirmer' },
              { id: 'arrivals', label: 'Arrivées' },
              { id: 'departures', label: 'Départs' },
              { id: 'balance', label: 'Solde dû' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id as typeof filterMode)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  filterMode === tab.id
                    ? 'border-[var(--brand-navy)] bg-[var(--brand-navy)] text-white'
                    : 'border-[var(--border)] bg-white text-[var(--brand-navy)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Client</th>
                <th>Site & Logement</th>
                <th>Heure</th>
                <th>Canal</th>
                <th>Statuts (séparés)</th>
                <th className="ds-num">Solde dû</th>
                <th>Prochaine action</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((res) => {
                const balance = Math.max(0, res.quotedAmountXof - res.paidAmountXof)
                return (
                  <tr
                    key={res.id}
                    onClick={() => setSelectedReservation(res)}
                    className="cursor-pointer"
                  >
                    <td className="tabular font-bold text-[var(--brand-navy)]">
                      {res.referenceCode}
                    </td>
                    <td>
                      <div className="font-bold text-[var(--brand-navy)]">{res.guestName}</div>
                      <div className="text-xs text-[var(--text-muted)]">{res.guestPhone}</div>
                    </td>
                    <td>
                      <div className="font-semibold text-[var(--brand-navy)]">{res.unitName}</div>
                      <div className="text-xs text-[var(--text-muted)]">{res.establishmentName}</div>
                    </td>
                    <td className="tabular whitespace-nowrap text-xs font-semibold">
                      {res.checkInTime} – {res.checkOutTime}
                      {res.expiresAtLabel && (
                        <div className="mt-0.5 text-[11px] font-bold text-[var(--warning)]">
                          {res.expiresAtLabel}
                        </div>
                      )}
                    </td>
                    <td>
                      <ChannelPill channel={res.channel} />
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <ReservationStatusPill status={res.reservationStatus} />
                        <OccupationStatusPill status={res.occupationStatus} />
                        <HousekeepingStatusPill status={res.housekeepingStatus} />
                        <PaymentStatusPill status={res.paymentStatus} />
                      </div>
                    </td>
                    <td className="ds-num font-extrabold">
                      {formatFcfa(balance)}
                    </td>
                    <td>
                      <Button
                        variant={res.reservationStatus === 'pending' ? 'pastel' : 'secondary'}
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedReservation(res)
                        }}
                      >
                        {res.nextAction}
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modale détail dossier */}
      <Modal
        open={selectedReservation !== null}
        onClose={() => setSelectedReservation(null)}
        title={selectedReservation ? `Dossier ${selectedReservation.referenceCode}` : ''}
        subtitle={
          selectedReservation
            ? `${selectedReservation.establishmentName} · ${selectedReservation.unitName}`
            : ''
        }
        footer={
          selectedReservation && (
            <>
              {selectedReservation.reservationStatus === 'pending' && (
                <>
                  <Button
                    variant="danger"
                    onClick={() =>
                      triggerQuickAction(
                        `Refus simulé (aperçu) pour ${selectedReservation.referenceCode}. Le créneau serait immédiatement libéré.`,
                      )
                    }
                  >
                    Refuser avec motif
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() =>
                      triggerQuickAction(
                        `Confirmation simulée (aperçu) pour ${selectedReservation.referenceCode}.`,
                      )
                    }
                  >
                    Confirmer la demande
                  </Button>
                </>
              )}
              {selectedReservation.reservationStatus !== 'pending' && (
                <Button variant="secondary" onClick={() => setSelectedReservation(null)}>
                  Fermer
                </Button>
              )}
            </>
          )
        }
      >
        {selectedReservation && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              <ReservationStatusPill status={selectedReservation.reservationStatus} />
              <OccupationStatusPill status={selectedReservation.occupationStatus} />
              <HousekeepingStatusPill status={selectedReservation.housekeepingStatus} />
              <PaymentStatusPill status={selectedReservation.paymentStatus} />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--surface-subtle)] p-4 text-sm">
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Client</p>
                <p className="m-0 font-bold text-[var(--brand-navy)]">
                  {selectedReservation.guestName}
                </p>
                <p className="m-0 text-xs text-[var(--text-muted)]">
                  {selectedReservation.guestPhone}
                </p>
              </div>
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Séjour</p>
                <p className="tabular m-0 font-bold text-[var(--brand-navy)]">
                  {selectedReservation.checkInDate} → {selectedReservation.checkOutDate}
                </p>
                <p className="m-0 text-xs text-[var(--text-muted)]">
                  {selectedReservation.nights} nuit{selectedReservation.nights > 1 ? 's' : ''} ·{' '}
                  {selectedReservation.guestsCount} voyageur(s)
                </p>
              </div>
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Montant du séjour</p>
                <p className="tabular m-0 text-base font-extrabold text-[var(--brand-navy)]">
                  {formatFcfa(selectedReservation.quotedAmountXof)}
                </p>
              </div>
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Encaissé / Reste dû</p>
                <p className="tabular m-0 text-sm font-bold text-[var(--success)]">
                  {formatFcfa(selectedReservation.paidAmountXof)} payés
                </p>
                <p className="tabular m-0 text-sm font-extrabold text-[var(--danger)]">
                  {formatFcfa(
                    Math.max(
                      0,
                      selectedReservation.quotedAmountXof - selectedReservation.paidAmountXof,
                    ),
                  )}{' '}
                  restant
                </p>
              </div>
            </div>

            {selectedReservation.notes && (
              <Alert tone="info" title="Note du voyageur">
                {selectedReservation.notes}
              </Alert>
            )}
            <p className="m-0 text-xs text-[var(--text-muted)]">
              Conditions acceptées : {selectedReservation.acceptedTerms}
            </p>
          </div>
        )}
      </Modal>

      {/* Modale nouvelle réservation comptoir */}
      <Modal
        open={newBookingOpen}
        onClose={() => setNewBookingOpen(false)}
        title="Nouvelle réservation comptoir"
        subtitle="Utilise le même calendrier que les réservations du site public."
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewBookingOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setNewBookingOpen(false)
                triggerQuickAction(
                  'En mode aperçu, aucune écriture base n’est effectuée. Le parcours complet est prêt côté PostgreSQL.',
                )
              }}
            >
              Enregistrer la réservation
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="nr-unit" className="ds-field-label">
              Logement physique
            </label>
            <select id="nr-unit" className="ds-select">
              {orgUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.establishmentName} — {u.name} ({formatFcfa(u.priceDayXof)}/nuit)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="nr-in" className="ds-field-label">
              Arrivée
            </label>
            <input id="nr-in" type="date" defaultValue="2026-12-26" className="ds-input" />
          </div>
          <div>
            <label htmlFor="nr-out" className="ds-field-label">
              Départ
            </label>
            <input id="nr-out" type="date" defaultValue="2026-12-28" className="ds-input" />
          </div>
          <div>
            <label htmlFor="nr-name" className="ds-field-label">
              Client
            </label>
            <input id="nr-name" type="text" placeholder="Nom complet" className="ds-input" />
          </div>
          <div>
            <label htmlFor="nr-phone" className="ds-field-label">
              Téléphone
            </label>
            <input id="nr-phone" type="tel" placeholder="+225 …" className="ds-input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="nr-channel" className="ds-field-label">
              Canal de réservation
            </label>
            <select id="nr-channel" className="ds-select">
              <option value="comptoir">Comptoir</option>
              <option value="telephone">Téléphone</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}

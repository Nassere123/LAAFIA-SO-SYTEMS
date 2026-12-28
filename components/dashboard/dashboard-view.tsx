'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  DoorOpen,
  LogOut,
  Sparkles,
  UserRound,
  WalletCards,
} from 'lucide-react'
import {
  Expense,
  Payment,
  Residence,
  Reservation,
  Stay,
  Studio,
  UserProfile,
  Visitor,
} from '@/lib/types'
import { formatFCFA } from '@/lib/store'
import {
  FernlyAvatar,
  FernlyCard,
  FernlyChipButton,
  FernlyModal,
  FernlyOccupancyBars,
  FernlySemiGauge,
  FernlyStatCard,
  fyViewVariants,
  type FernlyBarDatum,
} from '@/components/ui/fernly-primitives'

interface DashboardViewProps {
  studios: Studio[]
  allStudios: Studio[]
  stays: Stay[]
  payments: Payment[]
  allPayments: Payment[]
  expenses: Expense[]
  allExpenses: Expense[]
  visitors: Visitor[]
  reservations: Reservation[]
  residences: Residence[]
  selectedResidenceId: string
  onSelectResidence: (id: string) => void
  currentUser: UserProfile
  onNavigate: (view: string, opts?: { studioFilter?: string; reservationFilter?: string }) => void
  onCheckoutStudio: (studio: Studio) => void
  onCheckInFromReservation: (res: Reservation) => void
  onConfirmReservation: (resId: string) => void
  onCancelReservation: (resId: string) => void
  onValidateCleaning: (studioId: string) => void
}

function StatusDot({ tone }: { tone: string }) {
  return <span className={`status-dot ${tone}`} aria-hidden="true" />
}

function toLocalDayStart(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function getReservationEndDate(res: Reservation): Date {
  const start = new Date(res.check_in_expected)
  const end = new Date(start)
  if (res.duration_type === 'hours') {
    end.setHours(end.getHours() + res.duration_value)
  } else if (res.duration_type === 'weeks') {
    end.setDate(end.getDate() + res.duration_value * 7)
  } else if (res.duration_type === 'months') {
    end.setMonth(end.getMonth() + res.duration_value)
  } else {
    end.setDate(end.getDate() + Math.max(1, res.duration_value))
  }
  return end
}

export function DashboardView({
  studios,
  allStudios,
  stays,
  payments,
  allPayments,
  expenses,
  allExpenses,
  reservations,
  residences,
  selectedResidenceId,
  onSelectResidence,
  currentUser,
  onNavigate,
  onCheckoutStudio,
  onCheckInFromReservation,
  onConfirmReservation,
  onCancelReservation,
  onValidateCleaning,
}: DashboardViewProps) {
  const [selectedProfile, setSelectedProfile] = useState<
    { kind: 'reservation'; item: Reservation } | { kind: 'stay'; item: Stay } | null
  >(null)

  const isGlobal = selectedResidenceId === 'all'
  const isReceptionist = currentUser.role === 'receptionist'
  const isHousekeeping = currentUser.role === 'housekeeping'
  const isReadOnlyManager = currentUser.role === 'manager' && !currentUser.can_write_operations

  // =========================================================================
  // 1. INDICATEURS MÉTIER
  // =========================================================================
  const availableStudios = studios.filter((s) => s.status === 'available')
  const expectedArrivals = reservations.filter(
    (r) => r.status === 'confirmed' || r.status === 'pending'
  )
  const activeStays = stays.filter((s) => s.status === 'active')
  const staysWithOpenBalance = stays.filter(
    (s) => (s.status === 'active' || s.status === 'completed_with_balance') && s.balance_due > 0
  )
  const balanceToCollect = staysWithOpenBalance.reduce(
    (acc, s) => acc + Math.max(0, s.balance_due),
    0
  )
  const balanceToCollectReservations = expectedArrivals.reduce(
    (acc, r) => acc + Math.max(0, r.estimated_amount - (r.amount_paid || 0)),
    0
  )
  const staysWithBalanceCount = staysWithOpenBalance.length

  const currentPayments = isGlobal ? allPayments : payments
  const currentExpenses = isGlobal ? allExpenses : expenses
  const caMois = currentPayments.reduce((acc, p) => acc + p.amount, 0)
  const totalDepenses = currentExpenses.reduce((acc, e) => acc + e.amount, 0)
  const beneficeNet = caMois - totalDepenses
  const margePct = caMois > 0 ? Math.max(0, Math.min(100, Math.round((beneficeNet / caMois) * 100))) : 0

  const pendingReservations = reservations.filter((r) => r.status === 'pending')

  // =========================================================================
  // 2. GRAPHIQUE D'OCCUPATION SUR 7 JOURS (CALCULÉ SUR DONNÉES RÉELLES)
  // =========================================================================
  const referenceAnchorDate = (() => {
    const todayStart = toLocalDayStart(new Date())
    const todayHasActivity =
      activeStays.some(
        (s) =>
          toLocalDayStart(new Date(s.check_in_time)) <= todayStart &&
          todayStart < toLocalDayStart(new Date(s.check_out_expected))
      ) ||
      expectedArrivals.some((r) => toLocalDayStart(new Date(r.check_in_expected)) >= todayStart)

    if (todayHasActivity) return new Date(todayStart)

    const allDates = [
      ...activeStays.map((s) => toLocalDayStart(new Date(s.check_in_time))),
      ...expectedArrivals.map((r) => toLocalDayStart(new Date(r.check_in_expected))),
    ].sort((a, b) => a - b)

    return allDates.length > 0 ? new Date(allDates[0]) : new Date(todayStart)
  })()

  const sevenDayData = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(referenceAnchorDate)
    d.setDate(d.getDate() + idx)
    const dayStart = toLocalDayStart(d)
    const occupiedSet = new Set<string>()

    activeStays.forEach((s) => {
      const start = toLocalDayStart(new Date(s.check_in_time))
      const end = toLocalDayStart(new Date(s.check_out_expected))
      if (start <= dayStart && dayStart < end) {
        occupiedSet.add(`${s.residence_id || ''}:${s.studio_number}`)
      }
    })

    expectedArrivals.forEach((r) => {
      const start = toLocalDayStart(new Date(r.check_in_expected))
      const end = toLocalDayStart(getReservationEndDate(r))
      if (start <= dayStart && dayStart < end) {
        occupiedSet.add(`${r.residence_id || ''}:${r.studio_number}`)
      }
    })

    const count = occupiedSet.size
    const rate = studios.length > 0 ? Math.round((count / studios.length) * 100) : 0
    return {
      date: d,
      label: d
        .toLocaleDateString('fr-FR', { weekday: 'short', timeZone: 'Africa/Abidjan' })
        .replace('.', ''),
      fullDay: d.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        timeZone: 'Africa/Abidjan',
      }),
      dayNum: d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        timeZone: 'Africa/Abidjan',
      }),
      count,
      rate,
      isToday: dayStart === toLocalDayStart(new Date()),
    }
  })

  const maxOccupancyRate = Math.max(...sevenDayData.map((d) => d.rate), 0)
  const hasChartData = studios.length > 0 && sevenDayData.some((d) => d.count > 0)

  const fernlyBars: FernlyBarDatum[] = hasChartData
    ? sevenDayData.map((d) => {
        const kind: FernlyBarDatum['kind'] =
          d.count === 0
            ? 'plan'
            : d.rate === maxOccupancyRate
            ? 'dark'
            : d.rate >= 55
            ? 'mid'
            : 'light'
        return {
          key: d.dayNum,
          shortLabel: d.label.slice(0, 3),
          subLabel: d.dayNum,
          fullLabel: d.fullDay,
          value: d.rate,
          detail:
            d.count === 0
              ? `Prévu 0% (${d.dayNum})`
              : `${d.rate}% · ${d.count}/${studios.length}`,
          kind,
        }
      })
    : []

  // Statuts des logements
  const availableCount = availableStudios.length
  const occupiedCount = studios.filter((s) => s.status === 'occupied').length
  const reservedCount = studios.filter((s) => s.status === 'reserved').length
  const cleaningCount = studios.filter((s) => s.status === 'cleaning').length
  const maintenanceCount = studios.filter((s) => s.status === 'maintenance').length
  const availPct = studios.length > 0 ? Math.round((availableCount / studios.length) * 100) : 0

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Disponible'
      case 'occupied':
        return 'Occupé'
      case 'reserved':
        return 'Réservé'
      case 'cleaning':
        return 'Ménage'
      case 'maintenance':
        return 'Maintenance'
      default:
        return status
    }
  }

  const getHousekeepingBadge = (studio?: Studio) => {
    if (!studio) return { label: 'Non assigné', tone: 'occupied' }
    if (studio.status === 'cleaning') return { label: 'Ménage en cours', tone: 'cleaning' }
    if (studio.status === 'maintenance') return { label: 'Maintenance', tone: 'maintenance' }
    return { label: 'Logement prêt', tone: 'available' }
  }

  return (
    <motion.div
      variants={fyViewVariants}
      initial="hidden"
      animate="show"
      className="space-y-4 sm:space-y-5"
    >
      {isReadOnlyManager && (
        <div className="readonly-banner">
          <span>
            <strong>Mode Gérant — Consultation seule :</strong> vous supervisez les sites de votre
            organisation sans modification directe des tarifs ni de la caisse.
          </span>
          <span className="site-pill">Lecture seule</span>
        </div>
      )}

      {isHousekeeping && (
        <div className="readonly-banner">
          <span>
            <strong>Espace Personnel d’Entretien :</strong> consultez vos chambres affectées, les
            consignes de ménage et validez la remise en état (données financières masquées).
          </span>
          <span className="status-pill cleaning">{cleaningCount} chambre(s) à préparer</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 1. RANGÉE DE 4 CARTES KPI FERNLY                                    */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <FernlyStatCard
          hero
          title="Logements libres ce soir"
          value={availableCount}
          valueSuffix={` / ${studios.length}`}
          badge={`${availPct}%`}
          note="Prêts pour check-in immédiat"
          onOpen={() => onNavigate('studios', { studioFilter: 'Disponible' })}
          actionLabel="Afficher les logements disponibles"
        />

        <FernlyStatCard
          title="Arrivées attendues"
          value={expectedArrivals.length}
          badge={pendingReservations.length > 0 ? pendingReservations.length : undefined}
          note={
            pendingReservations.length > 0
              ? `Dont ${pendingReservations.length} à confirmer`
              : 'Toutes confirmées'
          }
          onOpen={() =>
            onNavigate('reservations', { reservationFilter: 'À confirmer / Confirmée' })
          }
          actionLabel="Afficher les arrivées attendues"
        />

        <FernlyStatCard
          title="Départs & séjours actifs"
          value={activeStays.length}
          badge={occupiedCount > 0 ? `${occupiedCount} occ.` : undefined}
          note={`${activeStays.length} séjour(s) en cours`}
          onOpen={() => onNavigate('studios', { studioFilter: 'Occupé' })}
          actionLabel="Afficher les logements occupés"
        />

        {isHousekeeping ? (
          <FernlyStatCard
            title="Chambres à nettoyer"
            value={cleaningCount}
            note="Valider après remise en état"
            onOpen={() => onNavigate('studios', { studioFilter: 'En nettoyage' })}
            actionLabel="Voir les chambres en cours de ménage"
          />
        ) : (
          <FernlyStatCard
            title="Solde séjours à encaisser"
            value={balanceToCollect}
            displayOverride={formatFCFA(balanceToCollect)}
            note={
              staysWithBalanceCount > 0
                ? `${staysWithBalanceCount} séjour(s) · Résas : ${formatFCFA(balanceToCollectReservations)}`
                : `Résas à venir : ${formatFCFA(balanceToCollectReservations)}`
            }
            onOpen={() => onNavigate('payments')}
            actionLabel="Ouvrir la caisse et les encaissements"
          />
        )}
      </div>

      {/* =================================================================== */}
      {/* 2. BENTO ANALYTIQUE FERNLY (BARRES 7J + JAUGE PARC + CARTE SWIRL)   */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <FernlyOccupancyBars
            eyebrow="Prévision d'exploitation"
            title="Occupation sur 7 jours"
            data={fernlyBars}
            headerAction={
              <FernlyChipButton icon={ArrowRight} onClick={() => onNavigate('reservations')}>
                Planning
              </FernlyChipButton>
            }
            footerLeft={
              <>
                Période : <strong className="text-[var(--fy-fg)]">{sevenDayData[0]?.dayNum}</strong>{' '}
                au <strong className="text-[var(--fy-fg)]">{sevenDayData[6]?.dayNum}</strong>
              </>
            }
            footerRight={
              <>
                Parc suivi :{' '}
                <strong className="text-[var(--fy-fg)]">{studios.length} logements</strong>
              </>
            }
            emptyContent={
              <div className="my-auto flex flex-col items-center justify-center py-10 text-center">
                <CalendarClock className="mb-2.5 h-7 w-7 text-[var(--fy-faint)]" />
                <p className="text-[13.5px] text-[var(--fy-muted-fg)]">
                  Aucune occupation enregistrée sur cette fenêtre de 7 jours.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('reservations')}
                  className="fy-ghost mt-3 rounded-full px-4 py-2 text-[13px] font-medium"
                >
                  Ouvrir le planning
                </button>
              </div>
            }
          />
        </div>

        <FernlyCard label="Répartition du parc" className="flex flex-col lg:col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
            Taux d&apos;engagement
          </p>
          <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
            État du parc
          </h2>
          <FernlySemiGauge
            primaryValue={occupiedCount}
            secondaryValue={reservedCount}
            pendingValue={cleaningCount + maintenanceCount + availableCount}
            total={studios.length}
            centerLabel="Occupé / Réservé"
            legendPrimary={`Occupés (${occupiedCount})`}
            legendSecondary={`Réservés (${reservedCount})`}
            legendPending={`Libres / Ménage (${availableCount + cleaningCount + maintenanceCount})`}
          />
        </FernlyCard>

        {isHousekeeping ? (
          <FernlyCard swirl label="Priorités ménage" className="flex flex-col lg:col-span-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#eef6f1] text-[#071a10]">
              <Sparkles className="h-4 w-4" />
            </span>
            <h2 className="mt-4 text-[18px] font-semibold !text-[#eef6f1]">
              Remise en état
            </h2>
            <p className="mt-1 text-[13px] text-[#b9d4c3]">
              Chambres en attente de validation avant prochain check-in.
            </p>
            <p className="mt-auto pt-5 text-[42px] font-semibold leading-none tracking-[-0.04em] text-[#eef6f1] tabular-nums">
              {cleaningCount}
            </p>
            <p className="mt-1 text-[12px] text-[#b9d4c3]">
              {maintenanceCount} en maintenance · {availableCount} déjà prêtes
            </p>
            <button
              type="button"
              onClick={() => onNavigate('studios', { studioFilter: 'En nettoyage' })}
              className="mt-4 w-full rounded-full bg-[#eef6f1] py-2.5 text-[13.5px] font-semibold text-[#071a10] transition-opacity hover:opacity-90"
            >
              Traiter le ménage
            </button>
          </FernlyCard>
        ) : (
          <FernlyCard swirl label="Synthèse trésorerie" className="flex flex-col lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#eef6f1] text-[#071a10]">
                <WalletCards className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#eef6f1]">
                Marge {margePct}%
              </span>
            </div>
            <h2 className="mt-4 text-[18px] font-semibold !text-[#eef6f1]">
              Caisse du périmètre
            </h2>
            <p className="mt-3 text-[26px] font-semibold leading-tight tracking-[-0.03em] text-[#eef6f1] tabular-nums">
              {formatFCFA(caMois)}
            </p>
            <p className="mt-1 text-[12px] text-[#b9d4c3]">
              Encaissé · Dépenses {formatFCFA(totalDepenses)}
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#eef6f1]/20">
              <div
                className="h-full rounded-full bg-[#eef6f1]"
                style={{ width: `${Math.max(8, margePct)}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[12.5px] text-[#cdeedb]">
              <span>Solde net</span>
              <strong className="tabular-nums text-[#eef6f1]">{formatFCFA(beneficeNet)}</strong>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('payments')}
              className="mt-auto pt-4"
            >
              <span className="block w-full rounded-full bg-[#eef6f1] py-2.5 text-center text-[13.5px] font-semibold text-[#071a10] transition-opacity hover:opacity-90">
                Ouvrir la caisse
              </span>
            </button>
          </FernlyCard>
        )}
      </div>

      {/* =================================================================== */}
      {/* 3. DISPONIBILITÉ DES LOGEMENTS (TUILES MODERNES + PHOTO)            */}
      {/* =================================================================== */}
      <FernlyCard label="Disponibilité des logements">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
              État en temps réel
            </p>
            <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
              Disponibilité des logements ({studios.length})
            </h2>
          </div>
          <FernlyChipButton icon={ArrowRight} onClick={() => onNavigate('studios')}>
            Tout gérer
          </FernlyChipButton>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {studios.map((studio) => (
            <button
              type="button"
              key={studio.id || studio.number}
              onClick={() => {
                if (studio.status === 'occupied' && !isHousekeeping && !isReadOnlyManager) {
                  onCheckoutStudio(studio)
                } else if (studio.status === 'cleaning' && !isReadOnlyManager) {
                  onValidateCleaning(studio.id)
                } else {
                  onNavigate('studios')
                }
              }}
              title={
                studio.status === 'occupied'
                  ? `Gérer le check-out de ${studio.guest}`
                  : studio.status === 'cleaning'
                  ? 'Cliquer pour valider la fin du ménage'
                  : `${studio.name} (${getStatusLabel(studio.status)})`
              }
              className="fy-focus group flex flex-col overflow-hidden rounded-[16px] border border-[var(--fy-border)] bg-[var(--fy-muted)]/60 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--fy-600)] hover:shadow-[var(--fy-shadow)]"
            >
              <div className="relative h-[96px] w-full overflow-hidden bg-[var(--fy-soft)]">
                <img
                  src={studio.photo_url || '/images/cocody-studio-01.jpg'}
                  alt={studio.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1.5">
                  <span className="rounded-lg bg-white/95 px-2 py-0.5 text-[11.5px] font-bold text-[#131a15] shadow-xs tabular-nums">
                    {studio.number}
                  </span>
                  <span className={`tile-status-tag tag-${studio.status}`}>
                    <StatusDot tone={studio.tone} />
                    {getStatusLabel(studio.status)}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2 p-3">
                <div>
                  <strong className="block truncate text-[13.5px] font-semibold text-[var(--fy-fg)]">
                    {studio.name}
                  </strong>
                  <span className="block truncate text-[11.5px] text-[var(--fy-muted-fg)]">
                    {studio.type}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--fy-border)] pt-2">
                  {studio.guest ? (
                    <span
                      className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-[var(--fy-fg)]"
                      title={`Occupant : ${studio.guest}`}
                    >
                      <UserRound className="h-3 w-3 flex-none text-[var(--fy-muted-fg)]" />
                      <span className="truncate">{studio.guest}</span>
                    </span>
                  ) : (
                    <span className="truncate text-[11.5px] text-[var(--fy-muted-fg)]">
                      {studio.status === 'cleaning'
                        ? 'Cliquer : ménage fini'
                        : studio.note || 'Prêt'}
                    </span>
                  )}
                  {!isHousekeeping && (
                    <span className="flex-none text-[11.5px] font-bold text-[var(--fy-text)] tabular-nums">
                      {studio.price.replace(' FCFA', '')}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--fy-border)] pt-3 text-[12px]">
          <span className="legend-item tag-available">
            <StatusDot tone="available" /> Disponible <b>{availableCount}</b>
          </span>
          <span className="legend-item tag-occupied">
            <StatusDot tone="occupied" /> Occupé <b>{occupiedCount}</b>
          </span>
          <span className="legend-item tag-reserved">
            <StatusDot tone="reserved" /> Réservé <b>{reservedCount}</b>
          </span>
          <span className="legend-item tag-cleaning">
            <StatusDot tone="cleaning" /> Ménage <b>{cleaningCount}</b>
          </span>
          <span className="legend-item tag-maintenance">
            <StatusDot tone="maintenance" /> Maintenance <b>{maintenanceCount}</b>
          </span>
        </div>
      </FernlyCard>

      {/* =================================================================== */}
      {/* 4. DEMANDES À CONFIRMER (EN ATTENTE)                                */}
      {/* =================================================================== */}
      {!isHousekeeping && (
        <FernlyCard label="Demandes à confirmer">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
                Validation réception
              </p>
              <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
                Demandes à confirmer ({pendingReservations.length})
              </h2>
            </div>
            <FernlyChipButton
              icon={ArrowRight}
              onClick={() => onNavigate('reservations', { reservationFilter: 'En attente' })}
            >
              Toutes les réservations
            </FernlyChipButton>
          </div>

          {pendingReservations.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {pendingReservations.map((res) => {
                const studio = studios.find(
                  (s) =>
                    (res.studio_id && s.id === res.studio_id) ||
                    (s.residence_id === res.residence_id && s.number === res.studio_number)
                )
                const hk = getHousekeepingBadge(studio)
                return (
                  <div
                    key={res.id}
                    className="flex flex-col gap-3 rounded-[16px] border border-[var(--fy-border)] bg-[var(--fy-muted)]/70 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <FernlyAvatar name={res.client_name} size={40} />
                      <div className="min-w-0 flex-1">
                        <strong className="block truncate text-[14.5px] font-semibold text-[var(--fy-fg)]">
                          {res.client_name}
                        </strong>
                        <p className="truncate text-[12px] text-[var(--fy-muted-fg)]">
                          {res.client_phone} · {studio?.name || `Logement ${res.studio_number}`} (
                          {res.duration_value} nuit(s))
                        </p>
                      </div>
                      <span className="status-pill cleaning flex-none">
                        {res.channel === 'web' ? 'Web' : 'Attente'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--fy-card)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--fy-muted-fg)] shadow-[inset_0_0_0_1px_var(--fy-border)]">
                        {new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                          timeZone: 'Africa/Abidjan',
                        })}
                      </span>
                      <span className={`status-pill ${hk.tone}`}>{hk.label}</span>
                      <strong className="ml-auto text-[14px] font-semibold text-[var(--fy-fg)] tabular-nums">
                        {formatFCFA(res.estimated_amount)}
                      </strong>
                    </div>

                    {res.notes && (
                      <p className="text-[12px] text-[var(--fy-muted-fg)]">{res.notes}</p>
                    )}

                    <div className="mt-auto flex items-center justify-end gap-2 border-t border-[var(--fy-border)] pt-3">
                      {!isReadOnlyManager && (
                        <button
                          type="button"
                          className="btn-danger-ghost"
                          onClick={() => onCancelReservation(res.id)}
                        >
                          Refuser
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => setSelectedProfile({ kind: 'reservation', item: res })}
                      >
                        Fiche
                      </button>
                      {!isReadOnlyManager && (
                        <button
                          type="button"
                          className="primary-button btn-sm"
                          onClick={() => onConfirmReservation(res.id)}
                        >
                          <CheckCircle2 size={13} /> Confirmer
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-[16px] border border-dashed border-[var(--fy-border)] py-8 text-center text-[13.5px] text-[var(--fy-faint)]">
              Aucune demande en attente de confirmation sur ce périmètre.
            </div>
          )}
        </FernlyCard>
      )}

      {/* =================================================================== */}
      {/* 5. ARRIVÉES & SÉJOURS (STATUTS DISSOCIÉS)                           */}
      {/* =================================================================== */}
      {!isHousekeeping && (
        <FernlyCard label="Arrivées du jour et séjours en cours">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
                Opérations comptoir
              </p>
              <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
                Arrivées du jour &amp; séjours en cours
              </h2>
            </div>
            <FernlyChipButton icon={DoorOpen} onClick={() => onNavigate('checkin')}>
              Nouveau check-in
            </FernlyChipButton>
          </div>

          <div className="table-responsive">
            <table className="hotella-table">
              <thead>
                <tr>
                  <th>Heure / Date</th>
                  <th>Client</th>
                  <th>Logement</th>
                  <th>Canal / Statut</th>
                  <th>Ménage</th>
                  <th>Paiement</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {expectedArrivals.map((res) => {
                  const studio = studios.find(
                    (s) =>
                      (res.studio_id && s.id === res.studio_id) ||
                      (s.residence_id === res.residence_id && s.number === res.studio_number)
                  )
                  const hk = getHousekeepingBadge(studio)
                  const paid = res.amount_paid || 0
                  const rem = Math.max(0, res.estimated_amount - paid)
                  return (
                    <tr
                      key={res.id}
                      className="clickable-row"
                      onClick={() => setSelectedProfile({ kind: 'reservation', item: res })}
                    >
                      <td>
                        <strong>
                          {new Date(res.check_in_expected).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            timeZone: 'Africa/Abidjan',
                          })}
                        </strong>
                        <div className="text-[11.5px] text-[var(--fy-muted-fg)]">
                          {new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            timeZone: 'Africa/Abidjan',
                          })}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <FernlyAvatar name={res.client_name} size={32} />
                          <div>
                            <strong className="block">{res.client_name}</strong>
                            <span className="text-[11.5px] text-[var(--fy-muted-fg)]">
                              {res.client_phone}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>{studio?.name || `Logement ${res.studio_number}`}</strong>
                        <div className="text-[11.5px] text-[var(--fy-muted-fg)]">
                          {res.duration_value} nuit(s)
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-pill ${
                            res.status === 'confirmed' ? 'reserved' : 'cleaning'
                          }`}
                        >
                          {res.channel === 'web' ? 'Web · ' : 'Comptoir · '}
                          {res.status === 'confirmed' ? 'Confirmée' : 'À confirmer'}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill ${hk.tone}`}>
                          <StatusDot tone={hk.tone} />
                          {hk.label}
                        </span>
                      </td>
                      <td>
                        {paid > 0 && rem > 0 ? (
                          <span className="status-pill cleaning">
                            Acompte {formatFCFA(paid)} · Reste {formatFCFA(rem)}
                          </span>
                        ) : rem === 0 ? (
                          <span className="status-pill available">Soldé ({formatFCFA(paid)})</span>
                        ) : (
                          <span className="status-pill reserved">
                            À régler ({formatFCFA(res.estimated_amount)})
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        {!isReadOnlyManager &&
                          (res.status === 'confirmed' ? (
                            <button
                              type="button"
                              className="primary-button btn-sm"
                              onClick={() => onCheckInFromReservation(res)}
                            >
                              <DoorOpen size={13} /> Check-in
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn-accent btn-sm"
                              onClick={() => onConfirmReservation(res.id)}
                            >
                              Confirmer
                            </button>
                          ))}
                      </td>
                    </tr>
                  )
                })}

                {activeStays.map((stay) => {
                  const studio = studios.find(
                    (s) =>
                      (stay.studio_id && s.id === stay.studio_id) ||
                      (s.residence_id === stay.residence_id && s.number === stay.studio_number)
                  )
                  const hk = getHousekeepingBadge(studio)
                  return (
                    <tr
                      key={stay.id}
                      className="clickable-row"
                      onClick={() => setSelectedProfile({ kind: 'stay', item: stay })}
                    >
                      <td>
                        <strong>En séjour</strong>
                        <div className="text-[11.5px] text-[var(--fy-muted-fg)]">
                          Départ{' '}
                          {new Date(stay.check_out_expected).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            timeZone: 'Africa/Abidjan',
                          })}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <FernlyAvatar name={stay.client_name} size={32} />
                          <div>
                            <strong className="block">{stay.client_name}</strong>
                            <span className="text-[11.5px] text-[var(--fy-muted-fg)]">
                              {stay.client_phone}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>{studio?.name || `Logement ${stay.studio_number}`}</strong>
                        <div className="text-[11.5px] text-[var(--fy-muted-fg)]">
                          {stay.duration_value} jour(s)
                        </div>
                      </td>
                      <td>
                        <span className="status-pill occupied">Séjour actif</span>
                      </td>
                      <td>
                        <span className={`status-pill ${hk.tone}`}>
                          <StatusDot tone={hk.tone} />
                          {hk.label}
                        </span>
                      </td>
                      <td>
                        {stay.balance_due > 0 ? (
                          <span className="status-pill cleaning">
                            Reste {formatFCFA(stay.balance_due)}
                          </span>
                        ) : (
                          <span className="status-pill available">
                            Soldé ({formatFCFA(stay.amount_paid)})
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        {studio && !isReadOnlyManager && (
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => onCheckoutStudio(studio)}
                          >
                            <LogOut size={13} /> Check-out
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}

                {expectedArrivals.length === 0 && activeStays.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-list">
                      Aucune arrivée ou séjour actif sur cet établissement.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </FernlyCard>
      )}

      {/* =================================================================== */}
      {/* 6. PERFORMANCES FINANCIÈRES MULTI-ÉTABLISSEMENTS (GÉRANT & ADMIN)   */}
      {/* =================================================================== */}
      {!isReceptionist && !isHousekeeping && (
        <FernlyCard label="Performances financières par établissement">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
                Pilotage consolidé (sites autorisés)
              </p>
              <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
                Performances financières par établissement
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
              <span className="rounded-full bg-[var(--fy-muted)] px-3 py-1 text-[var(--fy-muted-fg)]">
                Encaissé :{' '}
                <strong className="text-[var(--fy-fg)] tabular-nums">{formatFCFA(caMois)}</strong>
              </span>
              <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-[var(--fy-text)]">
                Solde net : <strong className="tabular-nums">{formatFCFA(beneficeNet)}</strong>
              </span>
              {currentUser.role === 'admin' && (
                <FernlyChipButton icon={ArrowRight} onClick={() => onNavigate('admin')}>
                  Administration
                </FernlyChipButton>
              )}
            </div>
          </div>

          <div className="table-responsive">
            <table className="consolidated-sites-table">
              <thead>
                <tr>
                  <th>Établissement</th>
                  <th>Localisation</th>
                  <th>Logements</th>
                  <th>Occupation</th>
                  <th>Encaissements</th>
                  <th>Dépenses</th>
                  <th>Solde d&apos;exploitation</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {residences.map((res) => {
                  const resStudios = allStudios.filter((s) => s.residence_id === res.id)
                  const resOcc = resStudios.filter((s) => s.status === 'occupied').length
                  const occRate =
                    resStudios.length > 0 ? Math.round((resOcc / resStudios.length) * 100) : 0
                  const resCA = allPayments
                    .filter((p) => p.residence_id === res.id)
                    .reduce((a, b) => a + b.amount, 0)
                  const resExp = allExpenses
                    .filter((e) => e.residence_id === res.id)
                    .reduce((a, b) => a + b.amount, 0)
                  const resNet = resCA - resExp

                  return (
                    <tr key={res.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <span className="site-pill">{res.code}</span>
                          <strong>{res.name}</strong>
                        </div>
                      </td>
                      <td>
                        {res.neighborhood ? `${res.neighborhood}, ` : ''}
                        {res.city}
                      </td>
                      <td>
                        <strong>{resStudios.length}</strong> logements
                      </td>
                      <td>
                        <div className="occ-meter">
                          <div className="occ-bar-track">
                            <div className="occ-bar-fill" style={{ width: `${occRate}%` }} />
                          </div>
                          <strong>{occRate}%</strong>
                          <span className="text-[12px] text-[var(--fy-muted-fg)]">
                            ({resOcc}/{resStudios.length})
                          </span>
                        </div>
                      </td>
                      <td>
                        <strong className="tabular-nums">{formatFCFA(resCA)}</strong>
                      </td>
                      <td className="tabular-nums text-[var(--fy-rose)]">{formatFCFA(resExp)}</td>
                      <td>
                        <strong
                          className={`tabular-nums ${
                            resNet >= 0 ? 'text-[var(--fy-text)]' : 'text-[var(--fy-rose)]'
                          }`}
                        >
                          {formatFCFA(resNet)}
                        </strong>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="secondary-btn btn-sm"
                          onClick={() => onSelectResidence(res.id)}
                        >
                          Sélectionner <ArrowRight />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </FernlyCard>
      )}

      {/* =================================================================== */}
      {/* MODALE FICHE SÉJOUR / RÉSERVATION (STYLE FERNLY)                    */}
      {/* =================================================================== */}
      <FernlyModal
        open={Boolean(selectedProfile)}
        onClose={() => setSelectedProfile(null)}
        eyebrow={
          selectedProfile?.kind === 'reservation' ? 'Fiche réservation' : 'Fiche séjour actif'
        }
        title={
          selectedProfile
            ? `${selectedProfile.item.client_name} — Studio ${selectedProfile.item.studio_number}`
            : ''
        }
        footer={
          selectedProfile ? (
            <>
              <button
                type="button"
                className="fy-ghost h-10 rounded-full px-5 text-[13.5px] font-medium"
                onClick={() => setSelectedProfile(null)}
              >
                Fermer
              </button>
              {selectedProfile.kind === 'reservation' &&
                selectedProfile.item.status === 'confirmed' &&
                !isReadOnlyManager && (
                  <button
                    type="button"
                    className="fy-primary inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13.5px] font-medium"
                    onClick={() => {
                      const res = selectedProfile.item
                      setSelectedProfile(null)
                      onCheckInFromReservation(res)
                    }}
                  >
                    <DoorOpen className="h-4 w-4" /> Démarrer le check-in
                  </button>
                )}
              {selectedProfile.kind === 'stay' && !isReadOnlyManager && (
                <button
                  type="button"
                  className="fy-primary inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13.5px] font-medium"
                  onClick={() => {
                    const st = studios.find(
                      (s) => s.number === selectedProfile.item.studio_number
                    )
                    setSelectedProfile(null)
                    if (st) onCheckoutStudio(st)
                  }}
                >
                  <LogOut className="h-4 w-4" /> Ouvrir le check-out
                </button>
              )}
            </>
          ) : null
        }
      >
        {selectedProfile?.kind === 'reservation' ? (
          <div className="grid gap-3 text-[13.5px]">
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Téléphone</span>
              <strong className="text-[var(--fy-fg)]">{selectedProfile.item.client_phone}</strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Arrivée prévue</span>
              <strong className="text-[var(--fy-fg)]">
                {new Date(selectedProfile.item.check_in_expected).toLocaleString('fr-FR', {
                  timeZone: 'Africa/Abidjan',
                })}
              </strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Durée</span>
              <strong className="text-[var(--fy-fg)]">
                {selectedProfile.item.duration_value} nuit(s)
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--fy-muted-fg)]">Montant estimé</span>
              <strong className="text-[15px] text-[var(--fy-text)] tabular-nums">
                {formatFCFA(selectedProfile.item.estimated_amount)}
              </strong>
            </div>
            {selectedProfile.item.notes && (
              <div className="mt-1 rounded-[14px] bg-[var(--fy-muted)] p-3 text-[12.5px] text-[var(--fy-muted-fg)]">
                <strong className="text-[var(--fy-fg)]">Notes :</strong>{' '}
                {selectedProfile.item.notes}
              </div>
            )}
          </div>
        ) : selectedProfile?.kind === 'stay' ? (
          <div className="grid gap-3 text-[13.5px]">
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Téléphone</span>
              <strong className="text-[var(--fy-fg)]">{selectedProfile.item.client_phone}</strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Arrivée enregistrée</span>
              <strong className="text-[var(--fy-fg)]">
                {new Date(selectedProfile.item.check_in_time).toLocaleString('fr-FR', {
                  timeZone: 'Africa/Abidjan',
                })}
              </strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Départ prévu</span>
              <strong className="text-[var(--fy-fg)]">
                {new Date(selectedProfile.item.check_out_expected).toLocaleString('fr-FR', {
                  timeZone: 'Africa/Abidjan',
                })}
              </strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Montant séjour</span>
              <strong className="tabular-nums text-[var(--fy-fg)]">
                {formatFCFA(selectedProfile.item.total_amount)}
              </strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Montant encaissé</span>
              <strong className="tabular-nums text-[var(--fy-text)]">
                {formatFCFA(selectedProfile.item.amount_paid)}
              </strong>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--fy-border)] pb-2.5">
              <span className="text-[var(--fy-muted-fg)]">Solde restant</span>
              <strong
                className={`tabular-nums ${
                  selectedProfile.item.balance_due > 0
                    ? 'text-[var(--fy-amber)]'
                    : 'text-[var(--fy-text)]'
                }`}
              >
                {formatFCFA(selectedProfile.item.balance_due)}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--fy-muted-fg)]">Remise de clé</span>
              <span className="text-[var(--fy-fg)]">{selectedProfile.item.key_handed_over}</span>
            </div>
          </div>
        ) : null}
      </FernlyModal>
    </motion.div>
  )
}

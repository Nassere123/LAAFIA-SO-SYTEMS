'use client'

import { useState } from 'react'
import {
  ArrowRight,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  DoorOpen,
  LogOut,
  Sparkles,
  UserRound,
  WalletCards,
  X,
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
  // 1. CALCULS EXACTS DES 4 INDICATEURS HOTELLA (PREMIÈRE LIGNE)
  // =========================================================================
  const availableStudios = studios.filter((s) => s.status === 'available')
  const expectedArrivals = reservations.filter(
    (r) => r.status === 'confirmed' || r.status === 'pending'
  )
  const activeStays = stays.filter((s) => s.status === 'active')
  const staysWithOpenBalance = stays.filter(
    (s) => (s.status === 'active' || s.status === 'completed_with_balance') && s.balance_due > 0
  )
  const balanceToCollectStays = staysWithOpenBalance.reduce(
    (acc, s) => acc + Math.max(0, s.balance_due),
    0
  )
  const balanceToCollectReservations = expectedArrivals.reduce(
    (acc, r) => acc + Math.max(0, r.estimated_amount - (r.amount_paid || 0)),
    0
  )
  const balanceToCollect = balanceToCollectStays
  const staysWithBalanceCount = staysWithOpenBalance.length

  // Synthèse financière (pour Gérant / Admin, sans masquer le travail existant)
  const currentPayments = isGlobal ? allPayments : payments
  const currentExpenses = isGlobal ? allExpenses : expenses
  const caMois = currentPayments.reduce((acc, p) => acc + p.amount, 0)
  const totalDepenses = currentExpenses.reduce((acc, e) => acc + e.amount, 0)
  const beneficeNet = caMois - totalDepenses

  // Demandes à confirmer (statut pending)
  const pendingReservations = reservations.filter((r) => r.status === 'pending')

  // =========================================================================
  // 2. GRAPHIQUE D'OCCUPATION SUR 7 JOURS (CALCULÉ SUR DONNÉES RÉELLES)
  // Règle : nuit comptée de l'arrivée incluse au départ exclu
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

    // Si les données démo portent sur une autre semaine, on ancre sur la date la plus proche des données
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
      label: d.toLocaleDateString('fr-FR', { weekday: 'short', timeZone: 'Africa/Abidjan' }).replace('.', ''),
      dayNum: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', timeZone: 'Africa/Abidjan' }),
      count,
      rate,
      isToday: dayStart === toLocalDayStart(new Date()),
    }
  })

  const maxOccupancyRate = Math.max(...sevenDayData.map((d) => d.rate), 0)
  const hasChartData = studios.length > 0 && sevenDayData.some((d) => d.count > 0)

  // Statuts des logements pour la légende
  const availableCount = availableStudios.length
  const occupiedCount = studios.filter((s) => s.status === 'occupied').length
  const reservedCount = studios.filter((s) => s.status === 'reserved').length
  const cleaningCount = studios.filter((s) => s.status === 'cleaning').length
  const maintenanceCount = studios.filter((s) => s.status === 'maintenance').length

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

  // Libellé explicite de ménage pour un logement (distinct du statut réservation/paiement)
  const getHousekeepingBadge = (studio?: Studio) => {
    if (!studio) return { label: 'Non assigné', tone: 'occupied' }
    if (studio.status === 'cleaning') return { label: 'Ménage en cours', tone: 'cleaning' }
    if (studio.status === 'maintenance') return { label: 'Maintenance', tone: 'maintenance' }
    return { label: 'Logement prêt', tone: 'available' }
  }

  return (
    <>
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
            <strong>Espace Personnel d’Entretien :</strong> consultez vos chambres affectées,
            les consignes de ménage et validez la remise en état (données financières masquées).
          </span>
          <span className="status-pill cleaning">{cleaningCount} chambre(s) à préparer</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 1. PREMIÈRE LIGNE HOTELLA — 4 INDICATEURS CLIQUABLES                 */}
      {/* =================================================================== */}
      <div className="metrics">
        <button
          type="button"
          className="metric accent"
          onClick={() => onNavigate('studios', { studioFilter: 'Disponible' })}
          title="Afficher la liste des logements disponibles"
        >
          <div className="metric-top">
            <span>Logements libres ce soir</span>
            <span className="metric-icon-badge">
              <BedDouble />
            </span>
          </div>
          <strong>
            {availableCount} / {studios.length}
          </strong>
          <small>
            <span>Voir les disponibles</span>
            <ArrowRight size={13} />
          </small>
        </button>

        <button
          type="button"
          className="metric"
          onClick={() => onNavigate('reservations', { reservationFilter: 'À confirmer / Confirmée' })}
          title="Afficher les arrivées attendues"
        >
          <div className="metric-top">
            <span>Arrivées attendues</span>
            <span className="metric-icon-badge">
              <DoorOpen />
            </span>
          </div>
          <strong>{expectedArrivals.length}</strong>
          <small>
            <span>
              {pendingReservations.length > 0
                ? `Dont ${pendingReservations.length} à confirmer`
                : 'Toutes confirmées'}
            </span>
            <ArrowRight size={13} />
          </small>
        </button>

        <button
          type="button"
          className="metric"
          onClick={() => onNavigate('studios', { studioFilter: 'Occupé' })}
          title="Afficher les logements actuellement occupés"
        >
          <div className="metric-top">
            <span>Départs prévus</span>
            <span className="metric-icon-badge">
              <LogOut />
            </span>
          </div>
          <strong>{activeStays.length}</strong>
          <small>
            <span>{activeStays.length} séjour(s) actif(s)</span>
            <ArrowRight size={13} />
          </small>
        </button>

        {isHousekeeping ? (
          <button
            type="button"
            className="metric"
            onClick={() => onNavigate('studios', { studioFilter: 'En nettoyage' })}
            title="Voir les chambres en cours de ménage"
          >
            <div className="metric-top">
              <span>Chambres à nettoyer</span>
              <span className="metric-icon-badge">
                <Sparkles />
              </span>
            </div>
            <strong>{cleaningCount}</strong>
            <small>
              <span>Valider après remise en état</span>
              <ArrowRight size={13} />
            </small>
          </button>
        ) : (
          <button
            type="button"
            className="metric"
            onClick={() => onNavigate('payments')}
            title="Ouvrir la caisse et les encaissements"
          >
            <div className="metric-top">
              <span>Solde séjours à encaisser</span>
              <span className="metric-icon-badge">
                <WalletCards />
              </span>
            </div>
            <strong>{formatFCFA(balanceToCollect)}</strong>
            <small>
              <span>
                {staysWithBalanceCount > 0
                  ? `${staysWithBalanceCount} séjour(s) • Résas : ${formatFCFA(balanceToCollectReservations)}`
                  : `Résas à venir : ${formatFCFA(balanceToCollectReservations)}`}
              </span>
              <ArrowRight size={13} />
            </small>
          </button>
        )}
      </div>

      {/* =================================================================== */}
      {/* 2. CENTRE — OCCUPATION SUR 7 JOURS + DISPONIBILITÉ DES LOGEMENTS     */}
      {/* =================================================================== */}
      <div className="dashboard-center-grid">
        <section className="section-block occupancy-chart-wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Prévision d&apos;exploitation</p>
              <h2>Occupation sur 7 jours</h2>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('reservations')}
            >
              Planning <ArrowRight />
            </button>
          </div>

          {hasChartData ? (
            <>
              <div className="chart-bars" role="img" aria-label="Graphique d'occupation sur 7 jours">
                {sevenDayData.map((day) => {
                  const isPeak = day.rate > 0 && day.rate === maxOccupancyRate
                  return (
                    <div key={day.dayNum} className="chart-col" title={`${day.dayNum} : ${day.count} / ${studios.length} logements (${day.rate}%)`}>
                      <span className="chart-val">{day.rate}%</span>
                      <div className="chart-track">
                        <div
                          className={`chart-fill ${isPeak ? 'peak' : ''}`}
                          style={{ height: `${Math.max(day.rate, day.count > 0 ? 12 : 4)}%` }}
                        />
                      </div>
                      <span className={`chart-day ${day.isToday ? 'today' : ''}`}>
                        {day.label}
                      </span>
                      <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>{day.dayNum}</span>
                    </div>
                  )
                })}
              </div>

              <div className="chart-footer-meta">
                <span>
                  Période : <strong>{sevenDayData[0].dayNum}</strong> au{' '}
                  <strong>{sevenDayData[6].dayNum}</strong> (arrivée incluse, départ exclu)
                </span>
                <span>
                  Parc suivi : <strong>{studios.length} logements</strong>
                </span>
              </div>
            </>
          ) : (
            <div className="empty-list" style={{ margin: 'auto 0' }}>
              <CalendarClock size={28} style={{ margin: '0 auto 10px', color: 'var(--muted)' }} />
              <div>Aucune occupation enregistrée sur cette fenêtre de 7 jours.</div>
              <button
                type="button"
                className="btn-secondary btn-sm"
                style={{ marginTop: 12 }}
                onClick={() => onNavigate('reservations')}
              >
                Ouvrir le planning
              </button>
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">État en temps réel</p>
              <h2>Disponibilité des logements ({studios.length})</h2>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('studios')}>
              Tout gérer <ArrowRight />
            </button>
          </div>

          <div className="studio-grid">
            {studios.map((studio) => (
              <button
                type="button"
                className={`studio-tile tile-${studio.status}`}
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
              >
                <div className="studio-tile-photo">
                  <img
                    src={studio.photo_url || '/images/cocody-studio-01.jpg'}
                    alt={studio.name}
                  />
                  <div className="studio-tile-photo-overlay">
                    <span className="studio-number">{studio.number}</span>
                    <span className={`tile-status-tag tag-${studio.status}`}>
                      <StatusDot tone={studio.tone} />
                      {getStatusLabel(studio.status)}
                    </span>
                  </div>
                </div>

                <div className="studio-tile-body">
                  <div>
                    <strong className="studio-title">{studio.name}</strong>
                    <span className="studio-info" style={{ marginTop: 2 }}>
                      {studio.type}
                    </span>
                  </div>

                  <div className="studio-tile-meta">
                    {studio.guest ? (
                      <span className="studio-guest" title={`Occupant : ${studio.guest}`}>
                        <UserRound />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {studio.guest}
                        </span>
                      </span>
                    ) : (
                      <span className="studio-info">
                        {studio.status === 'cleaning'
                          ? 'Cliquer : ménage fini'
                          : studio.note || 'Prêt'}
                      </span>
                    )}
                    {!isHousekeeping && (
                      <span className="studio-price-chip">{studio.price.replace(' FCFA', '')}</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="legend">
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
        </section>
      </div>

      {/* =================================================================== */}
      {/* 3. DEMANDES À CONFIRMER (EN ATTENTE)                                 */}
      {/* =================================================================== */}
      {!isHousekeeping && (
      <section className="section-block" style={{ marginBottom: 24 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Validation réception</p>
            <h2>Demandes à confirmer ({pendingReservations.length})</h2>
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => onNavigate('reservations', { reservationFilter: 'En attente' })}
          >
            Toutes les réservations <ArrowRight />
          </button>
        </div>

        {pendingReservations.length > 0 ? (
          <div className="pending-requests-grid">
            {pendingReservations.map((res) => {
              const studio = studios.find(
                (s) =>
                  (res.studio_id && s.id === res.studio_id) ||
                  (s.residence_id === res.residence_id && s.number === res.studio_number)
              )
              const hk = getHousekeepingBadge(studio)
              return (
                <div key={res.id} className="pending-request-card">
                  <div className="pending-request-top">
                    <div>
                      <strong style={{ fontSize: 14.5, color: 'var(--brand-navy)' }}>
                        {res.client_name}
                      </strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                        {res.client_phone} • {studio?.name || `Logement ${res.studio_number}`} ({res.duration_value} nuit(s))
                      </div>
                    </div>
                    <span className="status-pill cleaning">
                      {res.channel === 'web' ? 'Web • À confirmer' : 'En attente'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <span className="type-chip">
                      Arrivée :{' '}
                      {new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'Africa/Abidjan',
                      })}
                    </span>
                    <span className={`status-pill ${hk.tone}`}>{hk.label}</span>
                    <strong className="tabular-nums" style={{ marginLeft: 'auto', fontSize: 13.5 }}>
                      {formatFCFA(res.estimated_amount)}
                    </strong>
                  </div>

                  {res.notes && (
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{res.notes}</div>
                  )}

                  <div className="pending-request-actions">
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
          <div className="empty-list" style={{ padding: '24px 16px' }}>
            Aucune demande en attente de confirmation sur ce périmètre.
          </div>
        )}
      </section>
      )}

      {/* =================================================================== */}
      {/* 4. ARRIVÉES & SÉJOURS (STATUTS DISSOCIÉS : RÉSA / MÉNAGE / PAIEMENT) */}
      {/* =================================================================== */}
      {!isHousekeeping && (
      <section className="section-block" style={{ marginBottom: 24 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Opérations comptoir</p>
            <h2>Arrivées du jour & séjours en cours</h2>
          </div>
          <button type="button" className="text-button" onClick={() => onNavigate('checkin')}>
            Nouveau check-in <ArrowRight />
          </button>
        </div>

        <div className="table-responsive">
          <table className="hotella-table">
            <thead>
              <tr>
                <th>Heure / Date</th>
                <th>Client</th>
                <th>Logement</th>
                <th>Canal / Réf.</th>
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
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        {new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          timeZone: 'Africa/Abidjan',
                        })}
                      </div>
                    </td>
                    <td>
                      <strong>{res.client_name}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{res.client_phone}</div>
                    </td>
                    <td>
                      <strong>{studio?.name || `Logement ${res.studio_number}`}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        {res.duration_value} nuit(s)
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${res.status === 'confirmed' ? 'reserved' : 'cleaning'}`}>
                        {res.channel === 'web' ? 'Web • ' : 'Comptoir • '}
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
                          Acompte {formatFCFA(paid)} • Reste {formatFCFA(rem)}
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
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        Départ{' '}
                        {new Date(stay.check_out_expected).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          timeZone: 'Africa/Abidjan',
                        })}
                      </div>
                    </td>
                    <td>
                      <strong>{stay.client_name}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{stay.client_phone}</div>
                    </td>
                    <td>
                      <strong>{studio?.name || `Logement ${stay.studio_number}`}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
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
                        <span className="status-pill available">Soldé ({formatFCFA(stay.amount_paid)})</span>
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
      </section>
      )}

      {/* =================================================================== */}
      {/* 5. SUPERVISION FINANCIÈRE MULTI-RÉSIDENCES (GÉRANT & ADMIN)          */}
      {/* =================================================================== */}
      {!isReceptionist && !isHousekeeping && (
        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Pilotage consolidé (sites autorisés)</p>
              <h2>Performances financières par établissement</h2>
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                Encaissé : <strong style={{ color: 'var(--brand-navy)' }}>{formatFCFA(caMois)}</strong>
              </span>
              <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                Solde d&apos;exploitation :{' '}
                <strong style={{ color: 'var(--status-available-fg)' }}>
                  {formatFCFA(beneficeNet)}
                </strong>
              </span>
              {currentUser.role === 'admin' && (
                <button type="button" className="text-button" onClick={() => onNavigate('admin')}>
                  Administration <ArrowRight />
                </button>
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>
                            ({resOcc}/{resStudios.length})
                          </span>
                        </div>
                      </td>
                      <td>
                        <strong>{formatFCFA(resCA)}</strong>
                      </td>
                      <td style={{ color: 'var(--status-maintenance-fg)' }}>
                        {formatFCFA(resExp)}
                      </td>
                      <td>
                        <strong
                          style={{
                            color:
                              resNet >= 0
                                ? 'var(--status-available-fg)'
                                : 'var(--status-maintenance-fg)',
                          }}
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
        </section>
      )}

      {/* =================================================================== */}
      {/* FICHE SÉJOUR / RÉSERVATION (05 RESERVATION PROFILE HOTELLA)          */}
      {/* =================================================================== */}
      {selectedProfile && (
        <div className="modal-backdrop" onClick={() => setSelectedProfile(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">
                  {selectedProfile.kind === 'reservation' ? 'Fiche réservation' : 'Fiche séjour actif'}
                </p>
                <h3>
                  {selectedProfile.item.client_name} — Studio {selectedProfile.item.studio_number}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedProfile(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {selectedProfile.kind === 'reservation' ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Téléphone</span>
                    <strong>{selectedProfile.item.client_phone}</strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Arrivée prévue</span>
                    <strong>
                      {new Date(selectedProfile.item.check_in_expected).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Durée</span>
                    <strong>{selectedProfile.item.duration_value} nuit(s)</strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Montant estimé</span>
                    <strong>{formatFCFA(selectedProfile.item.estimated_amount)}</strong>
                  </div>
                  {selectedProfile.item.notes && (
                    <div
                      style={{
                        background: 'var(--surface-subtle)',
                        padding: 12,
                        borderRadius: 10,
                        fontSize: 12.5,
                      }}
                    >
                      <strong>Notes :</strong> {selectedProfile.item.notes}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Téléphone</span>
                    <strong>{selectedProfile.item.client_phone}</strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Arrivée enregistrée</span>
                    <strong>
                      {new Date(selectedProfile.item.check_in_time).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Départ prévu</span>
                    <strong>
                      {new Date(selectedProfile.item.check_out_expected).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Montant séjour</span>
                    <strong>{formatFCFA(selectedProfile.item.total_amount)}</strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Montant encaissé</span>
                    <strong style={{ color: 'var(--status-available-fg)' }}>
                      {formatFCFA(selectedProfile.item.amount_paid)}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Solde restant</span>
                    <strong
                      style={{
                        color:
                          selectedProfile.item.balance_due > 0
                            ? 'var(--status-cleaning-fg)'
                            : 'var(--status-available-fg)',
                      }}
                    >
                      {formatFCFA(selectedProfile.item.balance_due)}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Remise de clé</span>
                    <span>{selectedProfile.item.key_handed_over}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedProfile(null)}
              >
                Fermer
              </button>
              {selectedProfile.kind === 'reservation' &&
                selectedProfile.item.status === 'confirmed' && (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      const res = selectedProfile.item
                      setSelectedProfile(null)
                      onCheckInFromReservation(res)
                    }}
                  >
                    <DoorOpen /> Démarrer le check-in
                  </button>
                )}
              {selectedProfile.kind === 'stay' && (
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    const st = studios.find(
                      (s) => s.number === selectedProfile.item.studio_number
                    )
                    setSelectedProfile(null)
                    if (st) onCheckoutStudio(st)
                  }}
                >
                  <LogOut /> Ouvrir le check-out
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}


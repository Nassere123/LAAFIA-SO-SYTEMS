'use client'

import { useState } from 'react'
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  DoorOpen,
  List,
  Plus,
  Search,
  X,
} from 'lucide-react'
import { Client, Reservation, Stay, Studio } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface ReservationsViewProps {
  reservations: Reservation[]
  stays?: Stay[]
  studios: Studio[]
  clients?: Client[]
  initialClient?: Client | null
  initialFilter?: string
  initialQuery?: string
  openModalOnMount?: boolean
  onAddReservation: (reservation: Reservation) => void
  onConfirmReservation?: (resId: string) => void
  onCheckInFromReservation: (res: Reservation) => void
  onCancelReservation: (resId: string) => void
  onClearInitialClient?: () => void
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

export function ReservationsView({
  reservations,
  stays = [],
  studios,
  clients = [],
  initialClient,
  initialFilter = 'Toutes les réservations',
  initialQuery = '',
  openModalOnMount = false,
  onAddReservation,
  onConfirmReservation,
  onCheckInFromReservation,
  onCancelReservation,
  onClearInitialClient,
}: ReservationsViewProps) {
  const [displayMode, setDisplayMode] = useState<'list' | 'calendar'>('list')
  const [query, setQuery] = useState(initialQuery)
  const [filter, setFilter] = useState(initialFilter)
  const [modalOpen, setModalOpen] = useState(!!initialClient || openModalOnMount)
  const [formError, setFormError] = useState<string | null>(null)
  const [selectedBooking, setSelectedBooking] = useState<
    { kind: 'reservation'; item: Reservation } | { kind: 'stay'; item: Stay } | null
  >(null)

  // Ancre de date du planning (ancrée sur les données actives ou aujourd'hui)
  const [calendarAnchor, setCalendarAnchor] = useState<Date>(() => {
    const dates = [
      ...stays.filter((s) => s.status === 'active').map((s) => toLocalDayStart(new Date(s.check_in_time))),
      ...reservations
        .filter((r) => r.status === 'confirmed' || r.status === 'pending')
        .map((r) => toLocalDayStart(new Date(r.check_in_expected))),
    ].sort((a, b) => a - b)
    return dates.length > 0 ? new Date(dates[0]) : new Date(toLocalDayStart(new Date()))
  })

  // Formulaire nouvelle réservation (identifié par studio.id)
  const [useExistingClient, setUseExistingClient] = useState(!!initialClient)
  const [selectedClientId, setSelectedClientId] = useState(initialClient?.id || '')
  const [clientName, setClientName] = useState(initialClient?.full_name || '')
  const [clientPhone, setClientPhone] = useState(initialClient?.phone || '')
  const [studioId, setStudioId] = useState(studios[0]?.id || '')
  const [checkInDate, setCheckInDate] = useState('2027-01-12T14:00')
  const [durationDays, setDurationDays] = useState(2)
  const [notes, setNotes] = useState('')

  const handleCloseModal = () => {
    setModalOpen(false)
    setFormError(null)
    if (onClearInitialClient) onClearInitialClient()
  }

  const filters = [
    'Toutes les réservations',
    'À confirmer / Confirmée',
    'Confirmée',
    'En attente',
    'Terminée',
    'Annulée',
  ]

  const filteredReservations = reservations.filter((r) => {
    const matchesQuery =
      r.client_name.toLowerCase().includes(query.toLowerCase()) ||
      r.client_phone.includes(query) ||
      `Studio ${r.studio_number}`.toLowerCase().includes(query.toLowerCase())

    let matchesFilter = true
    if (filter === 'À confirmer / Confirmée')
      matchesFilter = r.status === 'confirmed' || r.status === 'pending'
    if (filter === 'Confirmée') matchesFilter = r.status === 'confirmed'
    if (filter === 'En attente') matchesFilter = r.status === 'pending'
    if (filter === 'Terminée') matchesFilter = r.status === 'completed'
    if (filter === 'Annulée') matchesFilter = r.status === 'cancelled'

    return matchesQuery && matchesFilter
  })

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId)
    const client = clients.find((c) => c.id === clientId)
    if (client) {
      setClientName(client.full_name)
      setClientPhone(client.phone)
    }
  }

  // Contrôle de chevauchement par studio.id (arrivée incluse, départ exclu : 10→12 autorise 12→14)
  const hasOverlap = (targetStudioId: string, startIso: string, nights: number): string | null => {
    const targetStudio = studios.find((s) => s.id === targetStudioId)
    const newStart = toLocalDayStart(new Date(startIso))
    const endDate = new Date(newStart)
    endDate.setDate(endDate.getDate() + Math.max(1, nights))
    const newEnd = endDate.getTime()

    const conflictStay = stays.find((s) => {
      const sameStudio = s.studio_id
        ? s.studio_id === targetStudioId
        : targetStudio &&
          s.residence_id === targetStudio.residence_id &&
          s.studio_number === targetStudio.number
      if (s.status !== 'active' || !sameStudio) return false
      const sStart = toLocalDayStart(new Date(s.check_in_time))
      const sEnd = toLocalDayStart(new Date(s.check_out_expected))
      return newStart < sEnd && sStart < newEnd
    })
    if (conflictStay) {
      return `Conflit détecté : ${targetStudio?.name || 'ce logement'} est occupé par ${conflictStay.client_name} sur ces dates.`
    }

    const conflictRes = reservations.find((r) => {
      const sameStudio = r.studio_id
        ? r.studio_id === targetStudioId
        : targetStudio &&
          r.residence_id === targetStudio.residence_id &&
          r.studio_number === targetStudio.number
      if ((r.status !== 'confirmed' && r.status !== 'pending') || !sameStudio) {
        return false
      }
      const rStart = toLocalDayStart(new Date(r.check_in_expected))
      const rEnd = toLocalDayStart(getReservationEndDate(r))
      return newStart < rEnd && rStart < newEnd
    })
    if (conflictRes) {
      return `Conflit détecté : ${targetStudio?.name || 'ce logement'} est déjà réservé par ${conflictRes.client_name} sur ces dates.`
    }

    return null
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const conflictMessage = hasOverlap(studioId, checkInDate, durationDays)
    if (conflictMessage) {
      setFormError(conflictMessage)
      return
    }

    const studio = studios.find((s) => s.id === studioId) || studios[0]
    const estimated = (studio?.price_day || 35000) * durationDays
    const endDate = new Date(checkInDate)
    endDate.setDate(endDate.getDate() + durationDays)

    const newRes: Reservation = {
      id: 'res-' + Date.now(),
      organization_id: studio?.organization_id,
      residence_id: studio?.residence_id,
      studio_id: studio?.id,
      client_id: selectedClientId || undefined,
      client_name: clientName,
      client_phone: clientPhone,
      studio_number: studio?.number || '01',
      check_in_expected: new Date(checkInDate).toISOString(),
      check_out_expected: endDate.toISOString(),
      duration_type: 'days',
      duration_value: durationDays,
      channel: 'comptoir',
      estimated_amount: estimated,
      amount_paid: 0,
      status: 'confirmed',
      notes,
    }

    onAddReservation(newRes)
    handleCloseModal()
    setClientName('')
    setClientPhone('')
    setSelectedClientId('')
    setUseExistingClient(false)
    setNotes('')
  }

  // Jours affichés dans le planning (7 colonnes)
  const calendarDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(calendarAnchor)
    d.setDate(d.getDate() + i)
    return d
  })

  const shiftCalendar = (daysDelta: number) => {
    setCalendarAnchor((prev) => {
      const next = new Date(prev)
      next.setDate(next.getDate() + daysDelta)
      return next
    })
  }

  const openPrefilledReservation = (targetStudioId: string, date: Date) => {
    const yyyy = date.getFullYear()
    const mm = String(date.getMonth() + 1).padStart(2, '0')
    const dd = String(date.getDate()).padStart(2, '0')
    setStudioId(targetStudioId)
    setCheckInDate(`${yyyy}-${mm}-${dd}T14:00`)
    setDurationDays(2)
    setFormError(null)
    setModalOpen(true)
  }

  const getHousekeepingLabel = (studioNumberToCheck: string) => {
    const st = studios.find((s) => s.number === studioNumberToCheck)
    if (!st) return { label: 'Non assigné', tone: 'occupied' }
    if (st.status === 'cleaning') return { label: 'Ménage en cours', tone: 'cleaning' }
    if (st.status === 'maintenance') return { label: 'Maintenance', tone: 'maintenance' }
    return { label: 'Logement prêt', tone: 'available' }
  }

  const todayStart = toLocalDayStart(new Date())

  return (
    <section className="list-view">
      <div className="list-toolbar">
        <div className="view-mode-switch" role="tablist" aria-label="Mode d'affichage">
          <button
            type="button"
            role="tab"
            aria-selected={displayMode === 'list'}
            className={`view-mode-btn ${displayMode === 'list' ? 'active' : ''}`}
            onClick={() => setDisplayMode('list')}
          >
            <List size={15} /> Liste
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={displayMode === 'calendar'}
            className={`view-mode-btn ${displayMode === 'calendar' ? 'active' : ''}`}
            onClick={() => setDisplayMode('calendar')}
          >
            <CalendarDays size={15} /> Planning
          </button>
        </div>

        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par client, téléphone ou logement..."
            aria-label="Rechercher"
          />
        </div>

        {displayMode === 'list' && (
          <label className="filter-wrap">
            <span className="sr-only">Filtrer par statut</span>
            <select
              className="filter-button"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {filters.map((opt) => (
                <option key={opt}>{opt}</option>
              ))}
            </select>
            <ChevronDown />
          </label>
        )}

        <button
          type="button"
          className="primary-button"
          onClick={() => {
            setFormError(null)
            setModalOpen(true)
          }}
        >
          <Plus />
          <span>Nouvelle réservation</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* MODE LISTE                                                          */}
      {/* =================================================================== */}
      {displayMode === 'list' && (
        <div className="studio-list">
          {filteredReservations.length ? (
            filteredReservations.map((res) => {
              const dateStr = new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Africa/Abidjan',
              })
              const hk = getHousekeepingLabel(res.studio_number)

              return (
                <div className="studio-row" key={res.id}>
                  <div className="row-number">{res.studio_number}</div>

                  <div className="row-main">
                    <strong>{res.client_name}</strong>
                    <span>
                      Arrivée : {dateStr} ({res.duration_value} nuit(s)) • Tél : {res.client_phone}
                    </span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                      <span className={`status-pill ${hk.tone}`}>{hk.label}</span>
                      {res.notes && <span className="row-subnote">{res.notes}</span>}
                    </div>
                  </div>

                  <div>
                    <span
                      className={`status-pill ${
                        res.status === 'confirmed'
                          ? 'reserved'
                          : res.status === 'completed'
                          ? 'available'
                          : res.status === 'cancelled'
                          ? 'maintenance'
                          : 'cleaning'
                      }`}
                    >
                      <span
                        className={`status-dot ${
                          res.status === 'confirmed'
                            ? 'reserved'
                            : res.status === 'completed'
                            ? 'available'
                            : res.status === 'cancelled'
                            ? 'maintenance'
                            : 'cleaning'
                        }`}
                      />
                      {res.status === 'confirmed'
                        ? 'Confirmée'
                        : res.status === 'pending'
                        ? 'En attente'
                        : res.status === 'completed'
                        ? 'Installé'
                        : 'Annulée'}
                    </span>
                  </div>

                  <div className="row-note">
                    <strong>{formatFCFA(res.estimated_amount)}</strong>
                  </div>

                  <div className="row-actions">
                    {res.status === 'pending' && onConfirmReservation && (
                      <button
                        type="button"
                        className="btn-accent btn-sm"
                        onClick={() => onConfirmReservation(res.id)}
                      >
                        <CheckCircle2 size={13} /> Confirmer
                      </button>
                    )}
                    {res.status === 'confirmed' && (
                      <button
                        type="button"
                        className="primary-button btn-sm"
                        title="Procéder au check-in immédiat avec ces données"
                        onClick={() => onCheckInFromReservation(res)}
                      >
                        <DoorOpen size={13} /> Check-in
                      </button>
                    )}
                    {(res.status === 'confirmed' || res.status === 'pending') && (
                      <button
                        type="button"
                        className="btn-danger-ghost"
                        title="Annuler cette réservation"
                        onClick={() => onCancelReservation(res.id)}
                      >
                        Annuler
                      </button>
                    )}
                    {res.status === 'completed' && (
                      <span className="status-pill available">
                        <CheckCircle2 size={13} /> Séjour actif
                      </span>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="empty-list">Aucune réservation ne correspond à vos critères.</div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE PLANNING / CALENDRIER (14 CALENDAR HOTELLA)                    */}
      {/* =================================================================== */}
      {displayMode === 'calendar' && (
        <div>
          <div className="calendar-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => shiftCalendar(-7)}
                aria-label="Semaine précédente"
              >
                <ChevronLeft size={14} /> Précédent
              </button>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setCalendarAnchor(new Date(toLocalDayStart(new Date())))}
              >
                Aujourd&apos;hui
              </button>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => shiftCalendar(7)}
                aria-label="Semaine suivante"
              >
                Suivant <ChevronRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
              <span className="status-pill occupied">Séjour actif</span>
              <span className="status-pill reserved">Confirmée</span>
              <span className="status-pill cleaning">En attente</span>
              <span className="status-pill maintenance">Maintenance</span>
            </div>
          </div>

          <div className="calendar-grid-wrap">
            <table className="calendar-table">
              <thead>
                <tr>
                  <th>Logement</th>
                  {calendarDays.map((day) => {
                    const isToday = toLocalDayStart(day) === todayStart
                    return (
                      <th key={day.toISOString()} className={isToday ? 'is-today' : ''}>
                        <div style={{ textTransform: 'capitalize' }}>
                          {day.toLocaleDateString('fr-FR', { weekday: 'short', timeZone: 'Africa/Abidjan' })}
                        </div>
                        <div style={{ fontSize: 12.5, marginTop: 2 }}>
                          {day.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', timeZone: 'Africa/Abidjan' })}
                        </div>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {studios
                  .filter(
                    (s) =>
                      !query.trim() ||
                      s.name.toLowerCase().includes(query.toLowerCase()) ||
                      s.number.toLowerCase().includes(query.toLowerCase()) ||
                      (s.guest && s.guest.toLowerCase().includes(query.toLowerCase()))
                  )
                  .map((studio) => {
                    const cells: React.ReactNode[] = []
                    let dayIdx = 0

                    while (dayIdx < calendarDays.length) {
                      const currentDay = calendarDays[dayIdx]
                      const dayStart = toLocalDayStart(currentDay)

                      // 1. Chercher un séjour actif sur ce jour (par studio.id)
                      const matchedStay = stays.find((s) => {
                        const same = s.studio_id
                          ? s.studio_id === studio.id
                          : s.residence_id === studio.residence_id && s.studio_number === studio.number
                        if (s.status !== 'active' || !same) return false
                        const sStart = toLocalDayStart(new Date(s.check_in_time))
                        const sEnd = toLocalDayStart(new Date(s.check_out_expected))
                        return sStart <= dayStart && dayStart < sEnd
                      })

                      if (matchedStay) {
                        let span = 1
                        while (dayIdx + span < calendarDays.length) {
                          const nextStart = toLocalDayStart(calendarDays[dayIdx + span])
                          const sEnd = toLocalDayStart(new Date(matchedStay.check_out_expected))
                          if (nextStart < sEnd) span++
                          else break
                        }
                        cells.push(
                          <td key={`${studio.id}-${dayIdx}`} colSpan={span}>
                            <button
                              type="button"
                              className="calendar-booking-bar stay"
                              onClick={() => setSelectedBooking({ kind: 'stay', item: matchedStay })}
                            >
                              <span>{matchedStay.client_name}</span>
                              <small>
                                Séjour •{' '}
                                {matchedStay.balance_due > 0
                                  ? `Reste ${formatFCFA(matchedStay.balance_due)}`
                                  : 'Soldé'}
                              </small>
                            </button>
                          </td>
                        )
                        dayIdx += span
                        continue
                      }

                      // 2. Chercher une réservation confirmée ou en attente (par studio.id)
                      const matchedRes = reservations.find((r) => {
                        const same = r.studio_id
                          ? r.studio_id === studio.id
                          : r.residence_id === studio.residence_id && r.studio_number === studio.number
                        if ((r.status !== 'confirmed' && r.status !== 'pending') || !same) {
                          return false
                        }
                        const rStart = toLocalDayStart(new Date(r.check_in_expected))
                        const rEnd = toLocalDayStart(getReservationEndDate(r))
                        return rStart <= dayStart && dayStart < rEnd
                      })

                      if (matchedRes) {
                        let span = 1
                        while (dayIdx + span < calendarDays.length) {
                          const nextStart = toLocalDayStart(calendarDays[dayIdx + span])
                          const rEnd = toLocalDayStart(getReservationEndDate(matchedRes))
                          if (nextStart < rEnd) span++
                          else break
                        }
                        cells.push(
                          <td key={`${studio.id}-${dayIdx}`} colSpan={span}>
                            <button
                              type="button"
                              className={`calendar-booking-bar ${matchedRes.status}`}
                              onClick={() =>
                                setSelectedBooking({ kind: 'reservation', item: matchedRes })
                              }
                            >
                              <span>{matchedRes.client_name}</span>
                              <small>
                                {matchedRes.status === 'pending' ? 'À confirmer' : 'Confirmée'} •{' '}
                                {matchedRes.duration_value}n
                              </small>
                            </button>
                          </td>
                        )
                        dayIdx += span
                        continue
                      }

                      // 3. Maintenance bloquante
                      if (studio.status === 'maintenance') {
                        cells.push(
                          <td key={`${studio.id}-${dayIdx}`}>
                            <div className="calendar-booking-bar maintenance">
                              <span>Maintenance</span>
                            </div>
                          </td>
                        )
                        dayIdx++
                        continue
                      }

                      // 4. Case libre cliquable -> ouvre le formulaire pré-rempli
                      cells.push(
                        <td key={`${studio.id}-${dayIdx}`}>
                          <button
                            type="button"
                            className="calendar-free-slot"
                            onClick={() => openPrefilledReservation(studio.id, currentDay)}
                            title={`Réserver ${studio.name} le ${currentDay.toLocaleDateString('fr-FR')}`}
                          >
                            + Réserver
                          </button>
                        </td>
                      )
                      dayIdx++
                    }

                    return (
                      <tr key={studio.id || studio.number}>
                        <td className="calendar-room-cell">
                          <strong>{studio.name}</strong>
                          <small>
                            {studio.type} • {studio.price}
                          </small>
                        </td>
                        {cells}
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Fiche Réservation / Séjour depuis le Planning */}
      {selectedBooking && (
        <div className="modal-backdrop" onClick={() => setSelectedBooking(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">
                  {selectedBooking.kind === 'stay' ? 'Séjour en cours' : 'Dossier réservation'}
                </p>
                <h3>
                  {selectedBooking.item.client_name} — Studio {selectedBooking.item.studio_number}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="receipt-line">
                <span style={{ color: 'var(--muted)' }}>Téléphone</span>
                <strong>{selectedBooking.item.client_phone}</strong>
              </div>
              {selectedBooking.kind === 'reservation' ? (
                <>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Arrivée prévue</span>
                    <strong>
                      {new Date(selectedBooking.item.check_in_expected).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Durée & montant estimé</span>
                    <strong>
                      {selectedBooking.item.duration_value} nuit(s) •{' '}
                      {formatFCFA(selectedBooking.item.estimated_amount)}
                    </strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Départ prévu</span>
                    <strong>
                      {new Date(selectedBooking.item.check_out_expected).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </strong>
                  </div>
                  <div className="receipt-line">
                    <span style={{ color: 'var(--muted)' }}>Encaissé / Reste dû</span>
                    <strong>
                      {formatFCFA(selectedBooking.item.amount_paid)} /{' '}
                      {formatFCFA(selectedBooking.item.balance_due)}
                    </strong>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedBooking(null)}
              >
                Fermer
              </button>
              {selectedBooking.kind === 'reservation' &&
                selectedBooking.item.status === 'confirmed' && (
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      const target = selectedBooking.item
                      setSelectedBooking(null)
                      onCheckInFromReservation(target)
                    }}
                  >
                    <DoorOpen /> Démarrer le check-in
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Création Réservation */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Planification de séjour</p>
                <h3>Nouvelle Réservation</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}

                {clients.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
                      <label className="checkbox-label" style={{ marginBottom: 0 }}>
                        <input
                          type="radio"
                          name="clientType"
                          checked={!useExistingClient}
                          onChange={() => setUseExistingClient(false)}
                        />
                        Nouveau client
                      </label>
                      <label className="checkbox-label" style={{ marginBottom: 0 }}>
                        <input
                          type="radio"
                          name="clientType"
                          checked={useExistingClient}
                          onChange={() => setUseExistingClient(true)}
                        />
                        Client déjà répertorié ({clients.length})
                      </label>
                    </div>

                    {useExistingClient && (
                      <select
                        value={selectedClientId}
                        onChange={(e) => handleSelectClient(e.target.value)}
                        required
                      >
                        <option value="">Sélectionner un client du répertoire...</option>
                        {clients.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.full_name} ({c.phone}) - {c.nationality}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                <label>
                  Nom complet du client *
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex. Moussa Traoré"
                    required
                  />
                </label>

                <div className="form-two">
                  <label>
                    Téléphone *
                    <input
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="07 00 00 00 00"
                      required
                    />
                  </label>

                  <label>
                    Logement réservé
                    <select value={studioId} onChange={(e) => setStudioId(e.target.value)}>
                      {studios.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.type} - {s.price})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="form-two">
                  <label>
                    Date & heure d’arrivée prévue
                    <input
                      type="datetime-local"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Durée prévue (en nuits)
                    <input
                      type="number"
                      min="1"
                      value={durationDays}
                      onChange={(e) => setDurationDays(Math.max(1, parseInt(e.target.value) || 1))}
                      required
                    />
                  </label>
                </div>

                <label style={{ marginBottom: 0 }}>
                  Remarques / Acompte versé
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex. Acompte de 40 000 FCFA reçu par Wave"
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  <CheckCircle2 />
                  Confirmer la réservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

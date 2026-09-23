'use client'

import { useState } from 'react'
import {
  CalendarDays,
  Search,
  ChevronDown,
  Plus,
  DoorOpen,
  X,
  CheckCircle2,
  UsersRound,
} from 'lucide-react'
import { Reservation, Studio, Client } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface ReservationsViewProps {
  reservations: Reservation[]
  studios: Studio[]
  clients?: Client[]
  initialClient?: Client | null
  onAddReservation: (reservation: Reservation) => void
  onCheckInFromReservation: (res: Reservation) => void
  onCancelReservation: (resId: string) => void
  onClearInitialClient?: () => void
}

export function ReservationsView({
  reservations,
  studios,
  clients = [],
  initialClient,
  onAddReservation,
  onCheckInFromReservation,
  onCancelReservation,
  onClearInitialClient,
}: ReservationsViewProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Toutes les réservations')
  const [modalOpen, setModalOpen] = useState(!!initialClient)

  // Formulaire nouvelle réservation
  const [useExistingClient, setUseExistingClient] = useState(!!initialClient)
  const [selectedClientId, setSelectedClientId] = useState(initialClient?.id || '')
  const [clientName, setClientName] = useState(initialClient?.full_name || '')
  const [clientPhone, setClientPhone] = useState(initialClient?.phone || '')
  const [studioNumber, setStudioNumber] = useState(studios[0]?.number || '01')
  const [checkInDate, setCheckInDate] = useState('2026-09-23T14:00')
  const [durationDays, setDurationDays] = useState(2)
  const [notes, setNotes] = useState('')

  const handleCloseModal = () => {
    setModalOpen(false)
    if (onClearInitialClient) onClearInitialClient()
  }

  const filters = ['Toutes les réservations', 'Confirmée', 'En attente', 'Terminée', 'Annulée']

  const filteredReservations = reservations.filter((r) => {
    const matchesQuery =
      r.client_name.toLowerCase().includes(query.toLowerCase()) ||
      r.client_phone.includes(query) ||
      `Studio ${r.studio_number}`.toLowerCase().includes(query.toLowerCase())

    let matchesFilter = true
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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const studio = studios.find((s) => s.number === studioNumber)
    const estimated = (studio?.price_day || 35000) * durationDays

    const newRes: Reservation = {
      id: 'res-' + Date.now(),
      client_id: selectedClientId || undefined,
      client_name: clientName,
      client_phone: clientPhone,
      studio_number: studioNumber,
      check_in_expected: new Date(checkInDate).toISOString(),
      duration_type: 'days',
      duration_value: durationDays,
      estimated_amount: estimated,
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

  return (
    <section className="list-view">
      <div className="list-toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par client, téléphone ou studio"
            aria-label="Rechercher"
          />
        </div>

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

        <button
          className="primary-button"
          style={{ marginTop: 0, padding: '10px 14px', whiteSpace: 'nowrap' }}
          onClick={() => setModalOpen(true)}
        >
          <Plus size={15} />
          <span>Nouvelle réservation</span>
        </button>
      </div>

      <div className="studio-list">
        {filteredReservations.length ? (
          filteredReservations.map((res) => {
            const dateStr = new Date(res.check_in_expected).toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })

            return (
              <div className="studio-row" key={res.id}>
                <div className="row-number">{res.studio_number}</div>

                <div className="row-main">
                  <strong>{res.client_name}</strong>
                  <span>
                    Arrivée : {dateStr} ({res.duration_value} jours) • Tél : {res.client_phone}
                  </span>
                  {res.notes && (
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                      {res.notes}
                    </div>
                  )}
                </div>

                <div>
                  <span
                    className={`status-pill ${
                      res.status === 'confirmed'
                        ? 'reserved'
                        : res.status === 'completed'
                        ? 'available'
                        : 'cleaning'
                    }`}
                  >
                    <span
                      className={`status-dot ${
                        res.status === 'confirmed'
                          ? 'reserved'
                          : res.status === 'completed'
                          ? 'available'
                          : 'cleaning'
                      }`}
                    />
                    {res.status === 'confirmed'
                      ? 'Confirmée'
                      : res.status === 'completed'
                      ? 'Installé (Séjour actif)'
                      : res.status === 'cancelled'
                      ? 'Annulée'
                      : res.status}
                  </span>
                </div>

                <div className="row-note">
                  <strong>{formatFCFA(res.estimated_amount)}</strong>
                </div>

                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
                  {res.status === 'confirmed' && (
                    <>
                      <button
                        className="primary-button"
                        style={{ padding: '6px 12px', fontSize: 11, marginTop: 0 }}
                        title="Procéder au check-in immédiat avec ces données"
                        onClick={() => onCheckInFromReservation(res)}
                      >
                        <DoorOpen size={13} /> Check-in
                      </button>
                      <button
                        className="btn-secondary"
                        style={{ padding: '6px 8px', fontSize: 11, color: '#9b475a' }}
                        title="Annuler cette réservation"
                        onClick={() => onCancelReservation(res.id)}
                      >
                        Annuler
                      </button>
                    </>
                  )}
                  {res.status === 'completed' && (
                    <span style={{ fontSize: 11, color: '#3b8760', fontWeight: 600 }}>
                      ✓ Check-in effectué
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

      {/* Modal Création Réservation */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Planification de séjour</p>
                <h3>Nouvelle Réservation</h3>
              </div>
              <button className="modal-close" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {/* Choix Client existant ou nouveau */}
                {clients.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="clientType"
                          checked={!useExistingClient}
                          onChange={() => setUseExistingClient(false)}
                        />
                        Nouveau client
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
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
                        style={{ width: '100%', height: 40, border: '1px solid var(--line)', padding: '0 10px', background: 'white' }}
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

                <label style={{ display: 'block', marginBottom: 14 }}>
                  Nom complet du client *
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex. Moussa Traoré"
                    required
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    Téléphone *
                    <input
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="07 00 00 00 00"
                      required
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>

                  <label>
                    Studio réservé :
                    <select
                      value={studioNumber}
                      onChange={(e) => setStudioNumber(e.target.value)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
                    >
                      {studios.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.name} ({s.type} - {s.price})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    Date & Heure d’arrivée prévue :
                    <input
                      type="datetime-local"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      required
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>

                  <label>
                    Durée prévue (en jours) :
                    <input
                      type="number"
                      min="1"
                      value={durationDays}
                      onChange={(e) => setDurationDays(Math.max(1, parseInt(e.target.value) || 1))}
                      required
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>
                </div>

                <label style={{ display: 'block' }}>
                  Remarques / Acompte de réservation versé :
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex. Acompte de 50 000 FCFA reçu par Wave"
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Annuler
                </button>
                <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
                  <CheckCircle2 size={14} />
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

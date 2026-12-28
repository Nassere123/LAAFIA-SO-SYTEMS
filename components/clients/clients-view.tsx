'use client'

import { useState } from 'react'
import {
  UsersRound,
  Search,
  ChevronDown,
  Plus,
  Star,
  Phone,
  CreditCard,
  X,
  History,
  CheckCircle2,
  DoorOpen,
} from 'lucide-react'
import { Client, Stay } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface ClientsViewProps {
  clients: Client[]
  stays: Stay[]
  initialQuery?: string
  onAddClient: (client: Client) => void
  onToggleRegular: (clientId: string) => void
  onCheckInClient?: (client: Client) => void
}

export function ClientsView({
  clients,
  stays,
  initialQuery = '',
  onAddClient,
  onToggleRegular,
  onCheckInClient,
}: ClientsViewProps) {
  const [query, setQuery] = useState(initialQuery)
  const [filter, setFilter] = useState('Tous les clients')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  // Formulaire nouveau client
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [idType, setIdType] = useState<'CNI' | 'Passeport' | 'Permis'>('CNI')
  const [idNumber, setIdNumber] = useState('')
  const [nationality, setNationality] = useState('Ivoirienne')
  const [observations, setObservations] = useState('')

  const filters = ['Tous les clients', 'Clients réguliers', 'Nouveaux clients']

  const filteredClients = clients.filter((c) => {
    const matchesQuery =
      c.full_name.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query) ||
      c.id_number.toLowerCase().includes(query.toLowerCase())

    let matchesFilter = true
    if (filter === 'Clients réguliers') matchesFilter = c.is_regular
    if (filter === 'Nouveaux clients') matchesFilter = !c.is_regular

    return matchesQuery && matchesFilter
  })

  // Enregistrement du client et ouverture immédiate du Check-in
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!fullName.trim() || !phone.trim() || !idNumber.trim()) {
      setFormError('Veuillez renseigner le nom complet, le numéro de téléphone et le numéro de pièce.')
      return
    }

    const newClient: Client = {
      id: 'cli-' + Date.now(),
      full_name: fullName.trim(),
      phone: phone.trim(),
      id_type: idType,
      id_number: idNumber.trim(),
      nationality: nationality.trim() || 'Ivoirienne',
      is_regular: false,
      observations: observations.trim(),
      total_stays: 0,
      created_at: new Date().toISOString(),
    }

    onAddClient(newClient)
    setModalOpen(false)

    // Reset du formulaire
    setFullName('')
    setPhone('')
    setIdNumber('')
    setObservations('')

    // Bascule automatique vers le Check-in
    if (onCheckInClient) {
      onCheckInClient(newClient)
    }
  }

  // Historique des séjours du client sélectionné
  const clientStays = selectedClient
    ? stays.filter((s) => s.client_phone === selectedClient.phone || s.client_name === selectedClient.full_name)
    : []

  return (
    <section className="list-view">
      <div className="list-toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom, téléphone ou N° de pièce"
            aria-label="Rechercher"
          />
        </div>

        <label className="filter-wrap">
          <span className="sr-only">Filtrer par type</span>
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

        <button className="primary-button" style={{ marginTop: 0 }} onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Nouveau client
        </button>
      </div>

      <div className="studio-list">
        {filteredClients.length ? (
          filteredClients.map((client) => (
            <div
              className="studio-row"
              key={client.id}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedClient(client)}
            >
              <div className="row-number">
                {client.full_name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>

              <div className="row-main">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{client.full_name}</strong>
                  {client.is_regular && (
                    <span className="badge-regular">
                      <Star size={10} fill="currentColor" /> Régulier
                    </span>
                  )}
                </div>
                <span>
                  {client.phone} • {client.nationality} • {client.id_type} : {client.id_number}
                </span>
                {client.observations && (
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                    Note : {client.observations}
                  </div>
                )}
              </div>

              <div>
                <span className="status-pill available">
                  <History size={12} style={{ marginRight: 4 }} />
                  {client.total_stays || 1} séjour(s)
                </span>
              </div>

              <div className="row-note">
                <span style={{ color: 'var(--muted)', fontSize: 12.5 }}>{client.nationality}</span>
              </div>

              <div className="row-actions">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  title="Marquer comme client fidèle"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleRegular(client.id)
                  }}
                >
                  <Star
                    size={13}
                    color={client.is_regular ? 'var(--accent)' : 'var(--muted)'}
                    fill={client.is_regular ? 'var(--accent)' : 'none'}
                  />
                </button>

                {onCheckInClient && (
                  <button
                    type="button"
                    className="primary-button btn-sm"
                    title="Installer ce client dans un studio immédiatement"
                    onClick={(e) => {
                      e.stopPropagation()
                      onCheckInClient(client)
                    }}
                  >
                    <DoorOpen size={13} /> Check-in
                  </button>
                )}

                <button type="button" className="row-action" aria-label="Voir la fiche client">
                  <ChevronDown style={{ transform: 'rotate(-90deg)' }} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-list">Aucun client trouvé.</div>
        )}
      </div>

      {/* Modal Fiche Client & Historique */}
      {selectedClient && (
        <div className="modal-backdrop" onClick={() => setSelectedClient(null)}>
          <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Fiche Client</p>
                <h3>{selectedClient.full_name}</h3>
              </div>
              <button className="modal-close" onClick={() => setSelectedClient(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, background: 'var(--canvas)', border: '1px solid var(--line)', padding: 16, marginBottom: 20 }}>
                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11 }}>Téléphone :</span>
                  <div style={{ fontWeight: 600 }}>{selectedClient.phone}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11 }}>Pièce d'identité :</span>
                  <div style={{ fontWeight: 600 }}>{selectedClient.id_type} — {selectedClient.id_number}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--muted)', fontSize: 11 }}>Nationalité :</span>
                  <div style={{ fontWeight: 600 }}>{selectedClient.nationality}</div>
                </div>
              </div>

              {selectedClient.observations && (
                <div style={{ marginBottom: 20, padding: 12, background: 'var(--sage)', borderRadius: 4, fontSize: 12 }}>
                  <strong>Observations :</strong> {selectedClient.observations}
                </div>
              )}

              <h4 style={{ margin: '0 0 12px', fontSize: 14, fontFamily: 'Arial, sans-serif' }}>
                Historique des séjours passés ({clientStays.length})
              </h4>

              {clientStays.length ? (
                <div style={{ border: '1px solid var(--line)', borderRadius: 4, overflow: 'hidden' }}>
                  {clientStays.map((stay) => (
                    <div key={stay.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid var(--line)', fontSize: 12 }}>
                      <div>
                        <strong>Studio {stay.studio_number}</strong> • Du {new Date(stay.check_in_time).toLocaleDateString('fr-FR')} au {new Date(stay.check_out_expected).toLocaleDateString('fr-FR')}
                      </div>
                      <div>
                        <strong>{formatFCFA(stay.total_amount)}</strong> ({stay.status === 'completed' ? 'Clôturé' : 'En cours'})
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--muted)', fontSize: 12, padding: 12, textAlign: 'center', background: 'var(--canvas)' }}>
                  Aucun séjour archivé pour le moment.
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onToggleRegular(selectedClient.id)}
              >
                <Star size={13} fill={selectedClient.is_regular ? 'currentColor' : 'none'} />
                {selectedClient.is_regular ? 'Client fidèle' : 'Marquer comme fidèle'}
              </button>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn-secondary" onClick={() => setSelectedClient(null)}>
                  Fermer
                </button>
                {onCheckInClient && (
                  <button
                    type="button"
                    className="primary-button"
                    style={{ marginTop: 0 }}
                    onClick={() => {
                      const clientToInstall = selectedClient
                      setSelectedClient(null)
                      onCheckInClient(clientToInstall)
                    }}
                  >
                    <DoorOpen size={14} /> Installer ce client (Check-in)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL CRÉATION NOUVEAU CLIENT */}
      {/* ============================================================== */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Enregistrement Client</p>
                <h3>Nouveau Client</h3>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <label>
                  Nom complet du client *
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex. Moussa Traoré"
                    required
                  />
                </label>

                <div className="form-two">
                  <label>
                    Téléphone *
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07 00 00 00 00"
                      required
                    />
                  </label>

                  <label>
                    Pièce d’identité
                    <select
                      value={idType}
                      onChange={(e) => setIdType(e.target.value as any)}
                    >
                      <option value="CNI">CNI</option>
                      <option value="Passeport">Passeport</option>
                      <option value="Permis">Permis de conduire</option>
                    </select>
                  </label>
                </div>

                <div className="form-two">
                  <label>
                    Numéro de la pièce *
                    <input
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder="CI..."
                      required
                    />
                  </label>

                  <label>
                    Nationalité
                    <input
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      placeholder="Ivoirienne"
                    />
                  </label>
                </div>

                <label style={{ marginBottom: 0 }}>
                  Observations & préférences
                  <input
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    placeholder="Habitudes, remarques..."
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  title="Enregistre la fiche client et ouvre immédiatement le Check-in pour lui attribuer un studio"
                >
                  <DoorOpen />
                  Enregistrer & Check-in
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

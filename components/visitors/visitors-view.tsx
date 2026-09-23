'use client'

import { useState } from 'react'
import {
  UserRound,
  Search,
  ChevronDown,
  Plus,
  LogOut,
  X,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import { Visitor, Studio } from '@/lib/types'

interface VisitorsViewProps {
  visitors: Visitor[]
  studios: Studio[]
  onAddVisitor: (visitor: Visitor) => void
  onMarkDeparted: (visitorId: string) => void
}

export function VisitorsView({
  visitors,
  studios,
  onAddVisitor,
  onMarkDeparted,
}: VisitorsViewProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Tous les visiteurs')
  const [modalOpen, setModalOpen] = useState(false)

  // Formulaire nouveau visiteur
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [clientVisited, setClientVisited] = useState('')
  const [studioNumber, setStudioNumber] = useState('02')
  const [notes, setNotes] = useState('')

  const filters = ['Tous les visiteurs', 'Actuellement présents', 'Déjà partis']

  const filteredVisitors = visitors.filter((v) => {
    const matchesQuery =
      v.full_name.toLowerCase().includes(query.toLowerCase()) ||
      v.client_visited.toLowerCase().includes(query.toLowerCase()) ||
      v.phone.includes(query) ||
      `Studio ${v.studio_number}`.toLowerCase().includes(query.toLowerCase())

    let matchesFilter = true
    if (filter === 'Actuellement présents') matchesFilter = v.status === 'present'
    if (filter === 'Déjà partis') matchesFilter = v.status === 'parti'

    return matchesQuery && matchesFilter
  })

  const currentlyPresentCount = visitors.filter((v) => v.status === 'present').length

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const newVisitor: Visitor = {
      id: 'vis-' + Date.now(),
      full_name: fullName,
      phone,
      client_visited: clientVisited,
      studio_number: studioNumber,
      entry_time: new Date().toISOString(),
      status: 'present',
      notes,
    }

    onAddVisitor(newVisitor)
    setModalOpen(false)
    setFullName('')
    setPhone('')
    setClientVisited('')
    setNotes('')
  }

  return (
    <section className="list-view">
      <div style={{ background: 'var(--canvas)', border: '1px solid var(--line)', padding: '12px 18px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="status-dot available" />
          <span style={{ fontSize: 12 }}>Visiteurs actuellement présents dans la résidence :</span>
          <strong>{currentlyPresentCount}</strong>
        </div>
        <span style={{ fontSize: 11, color: 'var(--muted)' }}>Registre de sécurité officiel</span>
      </div>

      <div className="list-toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par visiteur, client visité ou studio"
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

        <button className="primary-button" style={{ marginTop: 0 }} onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Enregistrer un visiteur
        </button>
      </div>

      <div className="studio-list">
        {filteredVisitors.length ? (
          filteredVisitors.map((vis) => {
            const entryStr = new Date(vis.entry_time).toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
            })
            const exitStr = vis.exit_time
              ? new Date(vis.exit_time).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : null

            return (
              <div className="studio-row" key={vis.id}>
                <div className="row-number" style={{ fontSize: 12 }}>
                  {vis.studio_number}
                </div>

                <div className="row-main">
                  <strong>{vis.full_name}</strong>
                  <span>
                    Visite : {vis.client_visited} (Studio {vis.studio_number}) • Tél : {vis.phone}
                  </span>
                  {vis.notes && (
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{vis.notes}</div>
                  )}
                </div>

                <div>
                  <span className={`status-pill ${vis.status === 'present' ? 'available' : 'maintenance'}`}>
                    <span className={`status-dot ${vis.status === 'present' ? 'available' : 'maintenance'}`} />
                    {vis.status === 'present' ? 'Présent' : 'Sorti'}
                  </span>
                </div>

                <div className="row-note">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} />
                    <span>Entrée : {entryStr} {exitStr ? `— Sortie : ${exitStr}` : ''}</span>
                  </div>
                </div>

                <div>
                  {vis.status === 'present' && (
                    <button
                      className="btn-secondary"
                      style={{ padding: '5px 10px', fontSize: 11 }}
                      title="Enregistrer la sortie du visiteur"
                      onClick={() => onMarkDeparted(vis.id)}
                    >
                      <LogOut size={12} /> Sortie
                    </button>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="empty-list">Aucun visiteur dans le registre.</div>
        )}
      </div>

      {/* Modal Enregistrement Visiteur */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Sécurité & Contrôle</p>
                <h3>Nouveau Visiteur</h3>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <label style={{ display: 'block', marginBottom: 14 }}>
                  Nom complet du visiteur *
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex. Amadou Bamba"
                    required
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    Téléphone du visiteur *
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07 00 00 00 00"
                      required
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>

                  <label>
                    Studio visité :
                    <select
                      value={studioNumber}
                      onChange={(e) => setStudioNumber(e.target.value)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
                    >
                      {studios.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.name} {s.guest ? `(${s.guest})` : `(${s.status})`}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label style={{ display: 'block', marginBottom: 14 }}>
                  Nom du résident visité *
                  <input
                    value={clientVisited}
                    onChange={(e) => setClientVisited(e.target.value)}
                    placeholder="Ex. Aïcha Kouamé"
                    required
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>

                <label style={{ display: 'block' }}>
                  Motif de la visite / Observations :
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex. Visite personnelle, livraison..."
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
                  Enregistrer l'entrée <CheckCircle2 size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

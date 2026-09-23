'use client'

import { useState } from 'react'
import {
  Search,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Wrench,
  DoorOpen,
  LogOut,
  X,
  CheckCircle2,
  Plus,
  CircleDollarSign,
  Building2,
} from 'lucide-react'
import { Studio, Residence, UserProfile } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface StudiosViewProps {
  studios: Studio[]
  residences?: Residence[]
  selectedResidenceId?: string
  currentUser?: UserProfile
  onAddStudio?: (studio: Studio) => void
  onUpdateStudioPrice?: (
    studioId: string,
    prices: { price_hour: number; price_day: number; price_week: number; price_month: number }
  ) => void
  onValidateCleaning: (studioNumber: string) => void
  onSetMaintenance: (studioNumber: string, reason: string) => void
  onCheckinStudio: (studioNumber: string) => void
  onCheckoutStudio: (studio: Studio) => void
}

export function StudiosView({
  studios,
  residences = [],
  selectedResidenceId = 'all',
  currentUser,
  onAddStudio,
  onUpdateStudioPrice,
  onValidateCleaning,
  onSetMaintenance,
  onCheckinStudio,
  onCheckoutStudio,
}: StudiosViewProps) {
  const [filter, setFilter] = useState('Tous les statuts')
  const [query, setQuery] = useState('')

  // Modals
  const [maintenanceModalStudio, setMaintenanceModalStudio] = useState<string | null>(null)
  const [maintenanceReason, setMaintenanceReason] = useState('')

  const [addStudioModalOpen, setAddStudioModalOpen] = useState(false)
  const [editingStudio, setEditingStudio] = useState<Studio | null>(null)

  // Formulaire d'ajout de studio
  const defaultResidenceId =
    selectedResidenceId !== 'all' ? selectedResidenceId : residences[0]?.id || 'res-01'
  const [newStuResidenceId, setNewStuResidenceId] = useState(defaultResidenceId)
  const [newStuNumber, setNewStuNumber] = useState('')
  const [newStuName, setNewStuName] = useState('')
  const [newStuType, setNewStuType] = useState('Standard')
  const [newStuPriceHour, setNewStuPriceHour] = useState(5000)
  const [newStuPriceDay, setNewStuPriceDay] = useState(35000)
  const [newStuPriceWeek, setNewStuPriceWeek] = useState(210000)
  const [newStuPriceMonth, setNewStuPriceMonth] = useState(750000)

  // Formulaire d'édition des tarifs
  const [editPriceHour, setEditPriceHour] = useState(5000)
  const [editPriceDay, setEditPriceDay] = useState(35000)
  const [editPriceWeek, setEditPriceWeek] = useState(210000)
  const [editPriceMonth, setEditPriceMonth] = useState(750000)

  // Le Gérant ou l'Administrateur ont le droit d'ajouter des studios et fixer les prix
  const canManageStudios =
    currentUser?.role === 'manager' || currentUser?.role === 'admin' || !currentUser

  const filters = [
    'Tous les statuts',
    'Disponible',
    'Occupé',
    'Réservé',
    'En nettoyage',
    'En maintenance',
  ]

  const filteredStudios = studios.filter((studio) => {
    const statusLabel =
      studio.status === 'available'
        ? 'Disponible'
        : studio.status === 'occupied'
        ? 'Occupé'
        : studio.status === 'reserved'
        ? 'Réservé'
        : studio.status === 'cleaning'
        ? 'En nettoyage'
        : 'En maintenance'

    const matchesFilter = filter === 'Tous les statuts' || statusLabel === filter
    const matchesQuery = `${studio.name} ${studio.guest ?? ''} ${studio.type} ${studio.number}`
      .toLowerCase()
      .includes(query.toLowerCase())

    return matchesFilter && matchesQuery
  })

  const handleMaintenanceSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (maintenanceModalStudio) {
      onSetMaintenance(maintenanceModalStudio, maintenanceReason || 'Entretien programmé')
      setMaintenanceModalStudio(null)
      setMaintenanceReason('')
    }
  }

  const handleCreateStudioSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!onAddStudio) return

    const newStudio: Studio = {
      id: 'stu-' + Date.now(),
      residence_id: newStuResidenceId,
      number: newStuNumber.trim(),
      name: newStuName.trim() || `Studio ${newStuNumber.trim()}`,
      type: newStuType,
      status: 'available',
      tone: 'available',
      note: 'Prêt à accueillir',
      price: formatFCFA(newStuPriceDay),
      price_hour: Number(newStuPriceHour),
      price_day: Number(newStuPriceDay),
      price_week: Number(newStuPriceWeek),
      price_month: Number(newStuPriceMonth),
    }

    onAddStudio(newStudio)
    setNewStuNumber('')
    setNewStuName('')
    setAddStudioModalOpen(false)
  }

  const handleOpenEditPrice = (studio: Studio) => {
    setEditingStudio(studio)
    setEditPriceHour(studio.price_hour || 5000)
    setEditPriceDay(studio.price_day || 35000)
    setEditPriceWeek(studio.price_week || 210000)
    setEditPriceMonth(studio.price_month || 750000)
  }

  const handleSavePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStudio || !onUpdateStudioPrice) return

    onUpdateStudioPrice(editingStudio.id, {
      price_hour: Number(editPriceHour),
      price_day: Number(editPriceDay),
      price_week: Number(editPriceWeek),
      price_month: Number(editPriceMonth),
    })

    setEditingStudio(null)
  }

  return (
    <section className="list-view">
      <div className="list-toolbar" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="search" style={{ minWidth: 260 }}>
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par numéro, nom, type ou client..."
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

        {/* Bouton pour ajouter un studio (Gérant & Admin) */}
        {canManageStudios && onAddStudio && (
          <button
            type="button"
            className="primary-button"
            style={{ marginTop: 0, padding: '10px 14px', whiteSpace: 'nowrap' }}
            onClick={() => {
              setNewStuResidenceId(
                selectedResidenceId !== 'all' ? selectedResidenceId : residences[0]?.id || 'res-01'
              )
              setAddStudioModalOpen(true)
            }}
            title="Ajouter un nouveau studio au parc immobilier (Gérant)"
          >
            <Plus size={15} />
            <span>+ Ajouter un studio</span>
          </button>
        )}
      </div>

      <div className="studio-list">
        {filteredStudios.length ? (
          filteredStudios.map((studio) => {
            const studioRes = residences.find((r) => r.id === studio.residence_id)

            return (
              <div className="studio-row" key={studio.id || studio.number}>
                <div className="row-number">{studio.number}</div>

                <div className="row-main">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{studio.name}</strong>
                    {studioRes && (
                      <span className="site-pill">{studioRes.code}</span>
                    )}
                    <span
                      style={{
                        fontSize: 11,
                        color: 'var(--muted)',
                        background: 'var(--canvas)',
                        padding: '1px 6px',
                        border: '1px solid var(--line)',
                        borderRadius: 3,
                      }}
                    >
                      {studio.type}
                    </span>
                  </div>
                  <span>
                    {studio.guest
                      ? `Occupant actuel : ${studio.guest}`
                      : `${studio.price} / jour • Climatisation, Wifi, TV`}
                  </span>
                  {studio.note && (
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                      {studio.note}
                    </div>
                  )}
                </div>

                <div>
                  <span className={`status-pill ${studio.tone}`}>
                    <span className={`status-dot ${studio.tone}`} />
                    {studio.status === 'available'
                      ? 'Disponible'
                      : studio.status === 'occupied'
                      ? 'Occupé'
                      : studio.status === 'reserved'
                      ? 'Réservé'
                      : studio.status === 'cleaning'
                      ? 'En nettoyage'
                      : 'En maintenance'}
                  </span>
                </div>

                <div className="row-note">
                  <strong>{studio.price}</strong>
                  <div style={{ fontSize: 10, color: 'var(--muted)' }}>
                    {formatFCFA(studio.price_hour || 5000)}/h
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
                  {/* Bouton modification tarifs pour le Gérant & Admin */}
                  {canManageStudios && onUpdateStudioPrice && (
                    <button
                      className="secondary-btn"
                      style={{ padding: '6px 8px', fontSize: 11 }}
                      title="Modifier les tarifs de ce studio"
                      onClick={() => handleOpenEditPrice(studio)}
                    >
                      <CircleDollarSign size={13} />
                    </button>
                  )}

                  {studio.status === 'cleaning' && (
                    <button
                      className="btn-accent"
                      style={{ padding: '6px 10px', fontSize: 11 }}
                      title="Valider la fin du ménage et rendre disponible"
                      onClick={() => onValidateCleaning(studio.number)}
                    >
                      <Sparkles size={12} /> Prêt
                    </button>
                  )}

                  {studio.status === 'occupied' && (
                    <button
                      className="btn-secondary"
                      style={{ padding: '6px 10px', fontSize: 11 }}
                      title="Déclencher le départ (Check-out)"
                      onClick={() => onCheckoutStudio(studio)}
                    >
                      <LogOut size={12} /> Check-out
                    </button>
                  )}

                  {studio.status === 'available' && (
                    <>
                      <button
                        className="primary-button"
                        style={{ padding: '6px 10px', fontSize: 11, marginTop: 0 }}
                        title="Enregistrer un client dans ce studio"
                        onClick={() => onCheckinStudio(studio.number)}
                      >
                        <DoorOpen size={12} /> Check-in
                      </button>
                      <button
                        className="btn-secondary"
                        style={{ padding: '6px 8px', fontSize: 11 }}
                        title="Signaler un besoin de maintenance"
                        onClick={() => setMaintenanceModalStudio(studio.number)}
                      >
                        <Wrench size={12} />
                      </button>
                    </>
                  )}

                  {studio.status === 'maintenance' && (
                    <button
                      className="btn-secondary"
                      style={{ padding: '6px 10px', fontSize: 11 }}
                      title="Fin de maintenance, studio prêt"
                      onClick={() => onValidateCleaning(studio.number)}
                    >
                      <CheckCircle2 size={12} /> Réactiver
                    </button>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="empty-list">Aucun studio ne correspond à votre recherche.</div>
        )}
      </div>

      {/* ============================================================== */}
      {/* MODAL CRÉATION NOUVEAU STUDIO (GÉRANT & ADMIN) */}
      {/* ============================================================== */}
      {addStudioModalOpen && (
        <div className="modal-backdrop" onClick={() => setAddStudioModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Extension du parc immobilier</p>
                <h3>Ajouter un nouveau studio</h3>
              </div>
              <button className="icon-button" onClick={() => setAddStudioModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateStudioSubmit} className="modal-form">
              {residences.length > 0 && (
                <label>
                  Résidence / Site de rattachement *
                  <select
                    value={newStuResidenceId}
                    onChange={(e) => setNewStuResidenceId(e.target.value)}
                    required
                  >
                    {residences.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.city})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="form-two">
                <label>
                  Numéro du studio *
                  <input
                    type="text"
                    placeholder="Ex. 09, 10, B01..."
                    value={newStuNumber}
                    onChange={(e) => setNewStuNumber(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Type de studio
                  <select
                    value={newStuType}
                    onChange={(e) => setNewStuType(e.target.value)}
                  >
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Suite Executive">Suite Executive</option>
                  </select>
                </label>
              </div>

              <label>
                Nom d'affichage (optionnel)
                <input
                  type="text"
                  placeholder="Ex. Studio 09 — Vue Piscine"
                  value={newStuName}
                  onChange={(e) => setNewStuName(e.target.value)}
                />
              </label>

              <p className="eyebrow" style={{ marginTop: 14 }}>
                Grille tarifaire (FCFA)
              </p>

              <div className="form-two">
                <label>
                  Tarif journalier (24h) *
                  <input
                    type="number"
                    step={1000}
                    value={newStuPriceDay}
                    onChange={(e) => setNewStuPriceDay(Number(e.target.value))}
                    required
                  />
                </label>

                <label>
                  Tarif horaire
                  <input
                    type="number"
                    step={500}
                    value={newStuPriceHour}
                    onChange={(e) => setNewStuPriceHour(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="form-two">
                <label>
                  Tarif hebdomadaire (7 jours)
                  <input
                    type="number"
                    step={5000}
                    value={newStuPriceWeek}
                    onChange={(e) => setNewStuPriceWeek(Number(e.target.value))}
                    required
                  />
                </label>

                <label>
                  Tarif mensuel (30 jours)
                  <input
                    type="number"
                    step={10000}
                    value={newStuPriceMonth}
                    onChange={(e) => setNewStuPriceMonth(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setAddStudioModalOpen(false)}
                >
                  Annuler
                </button>
                <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
                  <CheckCircle2 size={14} />
                  Enregistrer le studio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL MODIFICATION TARIFS */}
      {/* ============================================================== */}
      {editingStudio && (
        <div className="modal-backdrop" onClick={() => setEditingStudio(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Grille tarifaire</p>
                <h3>Modifier les tarifs — {editingStudio.name}</h3>
              </div>
              <button className="icon-button" onClick={() => setEditingStudio(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSavePriceSubmit} className="modal-form">
              <div className="form-two">
                <label>
                  Tarif journalier (FCFA) *
                  <input
                    type="number"
                    step={1000}
                    value={editPriceDay}
                    onChange={(e) => setEditPriceDay(Number(e.target.value))}
                    required
                  />
                </label>

                <label>
                  Tarif horaire (FCFA)
                  <input
                    type="number"
                    step={500}
                    value={editPriceHour}
                    onChange={(e) => setEditPriceHour(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="form-two">
                <label>
                  Tarif hebdomadaire (FCFA)
                  <input
                    type="number"
                    step={5000}
                    value={editPriceWeek}
                    onChange={(e) => setEditPriceWeek(Number(e.target.value))}
                    required
                  />
                </label>

                <label>
                  Tarif mensuel (FCFA)
                  <input
                    type="number"
                    step={10000}
                    value={editPriceMonth}
                    onChange={(e) => setEditPriceMonth(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setEditingStudio(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
                  <CheckCircle2 size={14} />
                  Mettre à jour les tarifs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL MISE EN MAINTENANCE */}
      {/* ============================================================== */}
      {maintenanceModalStudio && (
        <div className="modal-backdrop" onClick={() => setMaintenanceModalStudio(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Maintenance technique</p>
                <h3>Studio {maintenanceModalStudio}</h3>
              </div>
              <button className="modal-close" onClick={() => setMaintenanceModalStudio(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleMaintenanceSubmit}>
              <div className="modal-body">
                <label style={{ display: 'block' }}>
                  Motif de mise hors service :
                  <input
                    value={maintenanceReason}
                    onChange={(e) => setMaintenanceReason(e.target.value)}
                    placeholder="Ex. Révision climatiseur ou problème plomberie..."
                    required
                    style={{
                      width: '100%',
                      height: 40,
                      border: '1px solid var(--line)',
                      marginTop: 6,
                      padding: '0 10px',
                    }}
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setMaintenanceModalStudio(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="btn-accent">
                  Mettre en maintenance <Wrench size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

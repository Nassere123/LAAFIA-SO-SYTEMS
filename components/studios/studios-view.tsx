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
import { formatFCFA, canPerformAction } from '@/lib/store'

interface StudiosViewProps {
  studios: Studio[]
  residences?: Residence[]
  selectedResidenceId?: string
  currentUser?: UserProfile
  initialFilter?: string
  initialQuery?: string
  onAddStudio?: (studio: Studio) => void
  onUpdateStudioPrice?: (
    studioId: string,
    prices: { price_hour: number; price_day: number; price_week: number; price_month: number }
  ) => void
  onTogglePublish?: (studioId: string) => void
  onValidateCleaning: (studioId: string) => void
  onSetMaintenance: (studioId: string, reason: string) => void
  onCheckinStudio: (studioId: string) => void
  onCheckoutStudio: (studio: Studio) => void
}

export function StudiosView({
  studios,
  residences = [],
  selectedResidenceId = 'all',
  currentUser,
  initialFilter = 'Tous les statuts',
  initialQuery = '',
  onAddStudio,
  onUpdateStudioPrice,
  onTogglePublish,
  onValidateCleaning,
  onSetMaintenance,
  onCheckinStudio,
  onCheckoutStudio,
}: StudiosViewProps) {
  const [filter, setFilter] = useState(initialFilter)
  const [query, setQuery] = useState(initialQuery)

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

  // Droits stricts issus de la matrice unique RBAC
  const canManageStudios = currentUser ? canPerformAction(currentUser, 'edit_studio') : true
  const canPublishStudios = currentUser ? canPerformAction(currentUser, 'publish_studio') : true
  const canOperateCounter = currentUser ? canPerformAction(currentUser, 'checkin') : true
  const canClean = currentUser ? canPerformAction(currentUser, 'cleaning') : true
  const isHousekeeping = currentUser?.role === 'housekeeping'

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
      organization_id: residences.find((r) => r.id === newStuResidenceId)?.organization_id,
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
      capacity: 2,
      is_published: false,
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
      <div className="list-toolbar">
        <div className="search">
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
            onClick={() => {
              setNewStuResidenceId(
                selectedResidenceId !== 'all' ? selectedResidenceId : residences[0]?.id || 'res-01'
              )
              setAddStudioModalOpen(true)
            }}
            title="Ajouter un nouveau studio au parc immobilier (Gérant)"
          >
            <Plus />
            <span>Ajouter un studio</span>
          </button>
        )}
      </div>

      <div className="studio-list">
        {filteredStudios.length ? (
          filteredStudios.map((studio) => {
            const studioRes = residences.find((r) => r.id === studio.residence_id)

            return (
              <div className="studio-row" key={studio.id || studio.number}>
                <div className="row-thumb">
                  <img
                    src={studio.photo_url || studioRes?.cover_image || '/images/cocody-studio-01.jpg'}
                    alt={studio.name}
                  />
                </div>

                <div className="row-main">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{studio.name}</strong>
                    {studioRes && <span className="site-pill">{studioRes.code}</span>}
                    <span className="type-chip">{studio.type}</span>
                    {!isHousekeeping && (
                      <span
                        className={`status-pill ${
                          studio.is_published && studioRes?.validation_status === 'approved'
                            ? 'available'
                            : 'occupied'
                        }`}
                      >
                        {studio.is_published
                          ? studioRes?.validation_status === 'approved'
                            ? 'Publié en ligne'
                            : 'En attente de validation'
                          : 'Comptoir seul'}
                      </span>
                    )}
                  </div>
                  <span>
                    {isHousekeeping
                      ? studio.cleaning_notes || studio.note || 'Aucune consigne particulière'
                      : studio.guest
                      ? `Occupant actuel : ${studio.guest}`
                      : `${studio.price} / nuit • Capacité ${studio.capacity || 2} pers.`}
                  </span>
                  {!isHousekeeping && studio.cleaning_notes && studio.status === 'cleaning' && (
                    <div className="row-subnote" style={{ color: 'var(--status-cleaning-fg)' }}>
                      Consigne ménage : {studio.cleaning_notes}
                    </div>
                  )}
                  {!isHousekeeping && studio.note && <div className="row-subnote">{studio.note}</div>}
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
                  {isHousekeeping ? (
                    <span style={{ color: 'var(--muted)', fontSize: 12 }}>Entretien</span>
                  ) : (
                    <>
                      <strong style={{ color: 'var(--ink)' }}>{studio.price}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        {formatFCFA(studio.price_hour || 5000)} / h
                      </div>
                    </>
                  )}
                </div>

                <div className="row-actions">
                  {canPublishStudios && onTogglePublish && (
                    <button
                      type="button"
                      className="secondary-btn btn-sm"
                      title={
                        studioRes?.validation_status !== 'approved'
                          ? 'L’établissement doit d’abord être validé par YaPlace pour apparaître en ligne'
                          : studio.is_published
                          ? 'Retirer du catalogue public'
                          : 'Publier sur le catalogue public'
                      }
                      onClick={() => onTogglePublish(studio.id)}
                    >
                      {studio.is_published ? 'Dépublier' : 'Publier'}
                    </button>
                  )}

                  {canManageStudios && onUpdateStudioPrice && (
                    <button
                      type="button"
                      className="secondary-btn btn-sm"
                      title="Modifier les tarifs de ce logement"
                      onClick={() => handleOpenEditPrice(studio)}
                    >
                      <CircleDollarSign size={14} />
                      <span>Tarifs</span>
                    </button>
                  )}

                  {studio.status === 'cleaning' && canClean && (
                    <button
                      type="button"
                      className="btn-accent btn-sm"
                      title="Valider la fin du ménage et rendre disponible"
                      onClick={() => onValidateCleaning(studio.id)}
                    >
                      <Sparkles size={13} /> Ménage validé
                    </button>
                  )}

                  {studio.status === 'occupied' && canOperateCounter && (
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      title="Déclencher le départ (Check-out)"
                      onClick={() => onCheckoutStudio(studio)}
                    >
                      <LogOut size={13} /> Check-out
                    </button>
                  )}

                  {studio.status === 'available' && canOperateCounter && (
                    <>
                      <button
                        type="button"
                        className="primary-button btn-sm"
                        title="Enregistrer un client dans ce logement"
                        onClick={() => onCheckinStudio(studio.id)}
                      >
                        <DoorOpen size={13} /> Check-in
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        title="Signaler un besoin de maintenance"
                        onClick={() => setMaintenanceModalStudio(studio.id)}
                      >
                        <Wrench size={13} />
                      </button>
                    </>
                  )}

                  {studio.status === 'maintenance' && canOperateCounter && (
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      title="Fin de maintenance, logement prêt"
                      onClick={() => onValidateCleaning(studio.id)}
                    >
                      <CheckCircle2 size={13} /> Réactiver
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
                <label>
                  Motif de mise hors service
                  <input
                    value={maintenanceReason}
                    onChange={(e) => setMaintenanceReason(e.target.value)}
                    placeholder="Ex. Révision climatiseur ou problème plomberie..."
                    required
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

'use client'

import { useState } from 'react'
import {
  Building2,
  BedDouble,
  ShieldCheck,
  UsersRound,
  Plus,
  Search,
  CheckCircle2,
  X,
  MapPin,
  Phone,
  Clock,
  CircleDollarSign,
  Sparkles,
} from 'lucide-react'
import { Residence, Studio, AuditLog, UserProfile } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface AdminViewProps {
  residences: Residence[]
  studios: Studio[]
  auditLogs: AuditLog[]
  users: UserProfile[]
  onAddResidence: (residence: Residence) => void
  onAddStudio: (studio: Studio) => void
  onUpdateStudioPrice: (
    studioId: string,
    prices: { price_hour: number; price_day: number; price_week: number; price_month: number }
  ) => void
}

export function AdminView({
  residences,
  studios,
  auditLogs,
  users,
  onAddResidence,
  onAddStudio,
  onUpdateStudioPrice,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<'residences' | 'studios' | 'audit' | 'users'>('residences')

  // Modals
  const [residenceModalOpen, setResidenceModalOpen] = useState(false)
  const [studioModalOpen, setStudioModalOpen] = useState(false)
  const [editingStudio, setEditingStudio] = useState<Studio | null>(null)

  // Formulaire Nouvelle Résidence
  const [resName, setResName] = useState('')
  const [resCode, setResCode] = useState('')
  const [resCity, setResCity] = useState('Abidjan')
  const [resNeighborhood, setResNeighborhood] = useState('')
  const [resManager, setResManager] = useState('M. Adama Koné')
  const [resPhone, setResPhone] = useState('01 40 66 26 42')
  const [resDesc, setResDesc] = useState('')

  // Formulaire Nouveau Studio
  const [stuResidenceId, setStuResidenceId] = useState(residences[0]?.id || 'res-01')
  const [stuNumber, setStuNumber] = useState('')
  const [stuName, setStuName] = useState('')
  const [stuType, setStuType] = useState('Standard')
  const [stuPriceHour, setStuPriceHour] = useState(5000)
  const [stuPriceDay, setStuPriceDay] = useState(35000)
  const [stuPriceWeek, setStuPriceWeek] = useState(210000)
  const [stuPriceMonth, setStuPriceMonth] = useState(750000)

  // Formulaire Édition Tarifs
  const [editPriceHour, setEditPriceHour] = useState(5000)
  const [editPriceDay, setEditPriceDay] = useState(35000)
  const [editPriceWeek, setEditPriceWeek] = useState(210000)
  const [editPriceMonth, setEditPriceMonth] = useState(750000)

  // Filtre Studios
  const [selectedResidenceFilter, setSelectedResidenceFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Soumission Nouvelle Résidence
  const handleCreateResidence = (e: React.FormEvent) => {
    e.preventDefault()
    const newRes: Residence = {
      id: 'res-' + Date.now(),
      name: resName,
      code: resCode.toUpperCase() || 'RES',
      city: resCity,
      neighborhood: resNeighborhood,
      country: 'Côte d’Ivoire',
      manager_name: resManager,
      phone: resPhone,
      description: resDesc,
      total_studios: 0,
    }
    onAddResidence(newRes)
    setResName('')
    setResCode('')
    setResNeighborhood('')
    setResDesc('')
    setResidenceModalOpen(false)
  }

  // Soumission Nouveau Studio
  const handleCreateStudio = (e: React.FormEvent) => {
    e.preventDefault()
    const newStudio: Studio = {
      id: 'stu-' + Date.now(),
      residence_id: stuResidenceId,
      number: stuNumber,
      name: stuName || `Studio ${stuNumber}`,
      type: stuType,
      status: 'available',
      tone: 'available',
      note: 'Prêt à accueillir',
      price: formatFCFA(stuPriceDay),
      price_hour: stuPriceHour,
      price_day: stuPriceDay,
      price_week: stuPriceWeek,
      price_month: stuPriceMonth,
    }
    onAddStudio(newStudio)
    setStuNumber('')
    setStuName('')
    setStudioModalOpen(false)
  }

  // Ouverture modal édition tarif
  const handleOpenEditPrice = (studio: Studio) => {
    setEditingStudio(studio)
    setEditPriceHour(studio.price_hour)
    setEditPriceDay(studio.price_day)
    setEditPriceWeek(studio.price_week)
    setEditPriceMonth(studio.price_month)
  }

  const handleSavePrice = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStudio) return
    onUpdateStudioPrice(editingStudio.id, {
      price_hour: editPriceHour,
      price_day: editPriceDay,
      price_week: editPriceWeek,
      price_month: editPriceMonth,
    })
    setEditingStudio(null)
  }

  const filteredStudios = studios.filter((s) => {
    const matchesRes = selectedResidenceFilter === 'all' || s.residence_id === selectedResidenceFilter
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.type.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesRes && matchesSearch
  })

  return (
    <div className="admin-container">
      {/* Barre d'onglets d'administration */}
      <div className="admin-tabs">
        <button
          className={`admin-tab-btn ${activeTab === 'residences' ? 'active' : ''}`}
          onClick={() => setActiveTab('residences')}
        >
          <Building2 />
          <span>Résidences & Sites ({residences.length})</span>
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'studios' ? 'active' : ''}`}
          onClick={() => setActiveTab('studios')}
        >
          <BedDouble />
          <span>Studios & Tarifs ({studios.length})</span>
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <ShieldCheck />
          <span>Journal d'Audit ({auditLogs.length})</span>
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <UsersRound />
          <span>Comptes Démo & RBAC ({users.length})</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* ONGLET 1 : RÉSIDENCES & SITES */}
      {/* ============================================================== */}
      {activeTab === 'residences' && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <p className="eyebrow">Patrimoine immobilier</p>
              <h2>Parc des Résidences & Sites</h2>
            </div>
            <button className="primary-button" onClick={() => setResidenceModalOpen(true)}>
              <Plus />
              <span>Créer une nouvelle résidence</span>
            </button>
          </div>

          <div className="residences-grid">
            {residences.map((res) => {
              const resStudios = studios.filter((s) => s.residence_id === res.id)
              const occupiedCount = resStudios.filter((s) => s.status === 'occupied').length
              const occupancyRate = resStudios.length > 0 ? Math.round((occupiedCount / resStudios.length) * 100) : 0

              return (
                <div key={res.id} className="residence-card">
                  <div className="residence-card-cover">
                    <img
                      src={res.cover_image || '/images/res-cocody.jpg'}
                      alt={res.name}
                    />
                  </div>
                  <div className="residence-card-content">
                  <div className="residence-header">
                    <div className="residence-badge">{res.code}</div>
                    <div>
                      <h3>{res.name}</h3>
                      <p className="residence-location">
                        <MapPin />
                        <span>{res.neighborhood ? `${res.neighborhood}, ` : ''}{res.city}</span>
                      </p>
                    </div>
                  </div>

                  {res.description && <p className="residence-desc">{res.description}</p>}

                  <div className="residence-stats">
                    <div className="res-stat">
                      <span className="res-stat-label">Studios actifs</span>
                      <strong className="res-stat-value">{resStudios.length}</strong>
                    </div>
                    <div className="res-stat">
                      <span className="res-stat-label">Occupés</span>
                      <strong className="res-stat-value">{occupiedCount}</strong>
                    </div>
                    <div className="res-stat">
                      <span className="res-stat-label">Taux d'occup.</span>
                      <strong className="res-stat-value" style={{ color: occupancyRate > 50 ? 'var(--accent)' : 'inherit' }}>
                        {occupancyRate}%
                      </strong>
                    </div>
                  </div>

                  <div className="residence-footer">
                    <small>
                      <Phone />
                      <span>{res.manager_name} — {res.phone}</span>
                    </small>
                  </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ============================================================== */}
      {/* ONGLET 2 : STUDIOS & TARIFS DYNAMIQUES */}
      {/* ============================================================== */}
      {activeTab === 'studios' && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <p className="eyebrow">Configuration des logements</p>
              <h2>Gestion des Studios & Grilles Tarifaires</h2>
            </div>
            <button className="primary-button" onClick={() => setStudioModalOpen(true)}>
              <Plus />
              <span>Ajouter un studio</span>
            </button>
          </div>

          <div className="list-toolbar">
            <div className="search-bar">
              <Search />
              <input
                type="search"
                placeholder="Rechercher un studio par numéro, nom ou type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="res-filter" className="filter-label">Filtrer par site :</label>
              <select
                id="res-filter"
                className="select-input"
                value={selectedResidenceFilter}
                onChange={(e) => setSelectedResidenceFilter(e.target.value)}
              >
                <option value="all">Tous les sites ({studios.length} studios)</option>
                {residences.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>N° / Nom</th>
                  <th>Site / Résidence</th>
                  <th>Type</th>
                  <th>Tarif Horaire</th>
                  <th>Tarif Journalier</th>
                  <th>Tarif Hebdo</th>
                  <th>Tarif Mensuel</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudios.map((stu) => {
                  const res = residences.find((r) => r.id === stu.residence_id)
                  return (
                    <tr key={stu.id}>
                      <td>
                        <strong>{stu.name}</strong>
                      </td>
                      <td>
                        <span className="site-pill">{res?.code || 'SITE'}</span> {res?.name}
                      </td>
                      <td>{stu.type}</td>
                      <td>{formatFCFA(stu.price_hour)}</td>
                      <td>
                        <strong>{formatFCFA(stu.price_day)}</strong>
                      </td>
                      <td>{formatFCFA(stu.price_week)}</td>
                      <td>{formatFCFA(stu.price_month)}</td>
                      <td>
                        <span className={`status-pill ${stu.status}`}>
                          {stu.status === 'available'
                            ? 'Disponible'
                            : stu.status === 'occupied'
                            ? 'Occupé'
                            : stu.status === 'reserved'
                            ? 'Réservé'
                            : stu.status === 'cleaning'
                            ? 'Nettoyage'
                            : 'Maintenance'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="secondary-btn"
                          onClick={() => handleOpenEditPrice(stu)}
                          title="Modifier la grille tarifaire"
                        >
                          Modifier tarifs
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

      {/* ============================================================== */}
      {/* ONGLET 3 : JOURNAL D'AUDIT & SÉCURITÉ */}
      {/* ============================================================== */}
      {activeTab === 'audit' && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <p className="eyebrow">Traçabilité & Contrôle</p>
              <h2>Journal d'Audit des Opérations</h2>
            </div>
          </div>
          <p className="section-hint">
            Chaque encaissement, arrivée, départ et opération financière est tracé chronologiquement avec l'auteur et l'horodatage.
          </p>

          <div className="audit-timeline">
            {auditLogs.map((log) => {
              const res = residences.find((r) => r.id === log.residence_id)
              return (
                <div key={log.id} className="audit-row">
                  <div className="audit-icon-mark">
                    <ShieldCheck />
                  </div>
                  <div className="audit-content">
                    <div className="audit-top">
                      <span className="audit-action-badge">{log.action}</span>
                      {res && <span className="site-pill">{res.code}</span>}
                      <span className="audit-time">
                        <Clock />
                        {new Date(log.timestamp).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <p className="audit-details">{log.details}</p>
                    <small className="audit-author">Opérateur : <strong>{log.performed_by}</strong></small>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ============================================================== */}
      {/* ONGLET 4 : COMPTES UTILISATEURS & RBAC */}
      {/* ============================================================== */}
      {activeTab === 'users' && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <p className="eyebrow">Gestion des accès</p>
              <h2>Comptes Démo & Permissions (RBAC)</h2>
            </div>
          </div>

          <div className="users-cards-grid">
            {users.map((u) => (
              <div key={u.id} className="user-profile-card">
                <div className="user-avatar-large">{u.avatarInitials}</div>
                <div className="user-info">
                  <div className="user-title-row">
                    <h3>{u.name}</h3>
                    <span className={`role-badge ${u.role}`}>{u.roleLabel}</span>
                  </div>
                  <p className="user-username">Identifiant : <code>{u.username}</code></p>
                  <p className="user-desc">{u.description}</p>
                  <div className="user-meta">
                    <p><strong>Email :</strong> {u.email}</p>
                    <p><strong>Téléphone :</strong> {u.phone}</p>
                    <p><strong>Périmètre :</strong> {u.residence_name || 'Tous les sites'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ============================================================== */}
      {/* MODAL CRÉATION RÉSIDENCE */}
      {/* ============================================================== */}
      {residenceModalOpen && (
        <div className="modal-backdrop" onClick={() => setResidenceModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Nouveau site</p>
                <h3>Créer une nouvelle résidence</h3>
              </div>
              <button className="icon-button" onClick={() => setResidenceModalOpen(false)}>
                <X />
              </button>
            </div>
            <form onSubmit={handleCreateResidence} className="modal-form">
              <label>
                Nom complet de la résidence *
                <input
                  type="text"
                  placeholder="Ex. Résidence Plateau — Le Belvédère"
                  value={resName}
                  onChange={(e) => setResName(e.target.value)}
                  required
                />
              </label>

              <div className="form-two">
                <label>
                  Code court (3 lettres) *
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="Ex. PLA"
                    value={resCode}
                    onChange={(e) => setResCode(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Ville *
                  <input
                    type="text"
                    value={resCity}
                    onChange={(e) => setResCity(e.target.value)}
                    required
                  />
                </label>
              </div>

              <label>
                Quartier / Zone
                <input
                  type="text"
                  placeholder="Ex. Plateau Centre, Rue du Commerce"
                  value={resNeighborhood}
                  onChange={(e) => setResNeighborhood(e.target.value)}
                />
              </label>

              <div className="form-two">
                <label>
                  Nom du responsable
                  <input
                    type="text"
                    value={resManager}
                    onChange={(e) => setResManager(e.target.value)}
                  />
                </label>
                <label>
                  Téléphone de contact
                  <input
                    type="tel"
                    value={resPhone}
                    onChange={(e) => setResPhone(e.target.value)}
                  />
                </label>
              </div>

              <label>
                Description / Particularités
                <textarea
                  rows={2}
                  placeholder="Ex. 6 appartements de standing pour clientèle d'affaires..."
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                />
              </label>

              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setResidenceModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  <CheckCircle2 />
                  Enregistrer la résidence
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL CRÉATION STUDIO DYNAMIQUE */}
      {/* ============================================================== */}
      {studioModalOpen && (
        <div className="modal-backdrop" onClick={() => setStudioModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Extension du parc</p>
                <h3>Ajouter un nouveau studio</h3>
              </div>
              <button className="icon-button" onClick={() => setStudioModalOpen(false)}>
                <X />
              </button>
            </div>
            <form onSubmit={handleCreateStudio} className="modal-form">
              <label>
                Résidence d'affectation *
                <select
                  value={stuResidenceId}
                  onChange={(e) => setStuResidenceId(e.target.value)}
                  required
                >
                  {residences.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.city})
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-two">
                <label>
                  Numéro du studio *
                  <input
                    type="text"
                    placeholder="Ex. 09, 105, Villa 3"
                    value={stuNumber}
                    onChange={(e) => setStuNumber(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Type de logement *
                  <select value={stuType} onChange={(e) => setStuType(e.target.value)}>
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Suite Executive">Suite Executive</option>
                    <option value="Penthouse">Penthouse</option>
                  </select>
                </label>
              </div>

              <label>
                Nom d'affichage
                <input
                  type="text"
                  placeholder="Ex. Studio 09 ou Suite Corail"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                />
              </label>

              <p className="eyebrow" style={{ marginTop: '12px' }}>Grille tarifaire par défaut (FCFA)</p>
              <div className="form-two">
                <label>
                  Tarif horaire
                  <input
                    type="number"
                    step={500}
                    value={stuPriceHour}
                    onChange={(e) => setStuPriceHour(Number(e.target.value))}
                    required
                  />
                </label>
                <label>
                  Tarif journalier *
                  <input
                    type="number"
                    step={1000}
                    value={stuPriceDay}
                    onChange={(e) => setStuPriceDay(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="form-two">
                <label>
                  Tarif hebdomadaire
                  <input
                    type="number"
                    step={5000}
                    value={stuPriceWeek}
                    onChange={(e) => setStuPriceWeek(Number(e.target.value))}
                    required
                  />
                </label>
                <label>
                  Tarif mensuel
                  <input
                    type="number"
                    step={10000}
                    value={stuPriceMonth}
                    onChange={(e) => setStuPriceMonth(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={() => setStudioModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  <CheckCircle2 />
                  Créer le studio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL ÉDITION TARIFS */}
      {/* ============================================================== */}
      {editingStudio && (
        <div className="modal-backdrop" onClick={() => setEditingStudio(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Paramétrage tarifaire</p>
                <h3>Modifier les tarifs — {editingStudio.name}</h3>
              </div>
              <button className="icon-button" onClick={() => setEditingStudio(null)}>
                <X />
              </button>
            </div>
            <form onSubmit={handleSavePrice} className="modal-form">
              <div className="form-two">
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
                <button type="button" className="secondary-btn" onClick={() => setEditingStudio(null)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  <CheckCircle2 />
                  Mettre à jour les tarifs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

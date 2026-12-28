'use client'

import { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react'
import { ModerationEvent, Organization, Residence, Studio } from '@/lib/types'

interface OdaceAdminViewProps {
  organizations: Organization[]
  residences: Residence[]
  studios: Studio[]
  moderationEvents: ModerationEvent[]
  onModerateResidence: (
    residenceId: string,
    decision: 'approved' | 'rejected' | 'suspended' | 'reactivated',
    reason: string
  ) => void
  onOpenPublicCatalog: () => void
}

export function OdaceAdminView({
  organizations,
  residences,
  studios,
  moderationEvents,
  onModerateResidence,
  onOpenPublicCatalog,
}: OdaceAdminViewProps) {
  const [activeTab, setActiveTab] = useState<'establishments' | 'journal'>('establishments')
  const [modalTarget, setModalTarget] = useState<{
    residence: Residence
    decision: 'rejected' | 'suspended'
  } | null>(null)
  const [reason, setReason] = useState('')

  const pendingCount = residences.filter((r) => r.validation_status === 'pending_review').length
  const approvedCount = residences.filter((r) => r.validation_status === 'approved').length
  const publishedStudiosCount = studios.filter((s) => {
    const res = residences.find((r) => r.id === s.residence_id)
    return s.is_published && res?.validation_status === 'approved'
  }).length

  const handleSubmitMotivatedDecision = (e: React.FormEvent) => {
    e.preventDefault()
    if (!modalTarget || !reason.trim()) return
    onModerateResidence(modalTarget.residence.id, modalTarget.decision, reason.trim())
    setModalTarget(null)
    setReason('')
  }

  return (
    <div className="admin-container">
      <div className="metrics-3">
        <div className="metric accent">
          <div className="metric-top">
            <span>Établissements à valider</span>
            <span className="metric-icon-badge">
              <ShieldAlert />
            </span>
          </div>
          <strong>{pendingCount}</strong>
          <small>En attente de validation avant publication</small>
        </div>

        <div className="metric">
          <div className="metric-top">
            <span>Établissements validés</span>
            <span className="metric-icon-badge">
              <Building2 />
            </span>
          </div>
          <strong>
            {approvedCount} / {residences.length}
          </strong>
          <small>{organizations.length} organisations indépendantes</small>
        </div>

        <div className="metric">
          <div className="metric-top">
            <span>Annonces visibles au catalogue</span>
            <span className="metric-icon-badge">
              <ShieldCheck />
            </span>
          </div>
          <strong>{publishedStudiosCount}</strong>
          <small>
            <button type="button" className="text-button" onClick={onOpenPublicCatalog}>
              Vérifier le catalogue public
            </button>
          </small>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'establishments' ? 'active' : ''}`}
          onClick={() => setActiveTab('establishments')}
        >
          <Building2 />
          <span>Validation & Modération ({residences.length})</span>
        </button>
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'journal' ? 'active' : ''}`}
          onClick={() => setActiveTab('journal')}
        >
          <ShieldCheck />
          <span>Journal de modération ODACE ({moderationEvents.length})</span>
        </button>
      </div>

      {activeTab === 'establishments' && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <p className="eyebrow">Administration centrale ODACE (périmètre distinct de /pro)</p>
              <h2>Supervision des établissements partenaires</h2>
            </div>
          </div>

          <div className="table-responsive">
            <table className="hotella-table">
              <thead>
                <tr>
                  <th>Établissement</th>
                  <th>Organisation</th>
                  <th>Localisation</th>
                  <th>Logements / Publiés</th>
                  <th>Statut ODACE</th>
                  <th style={{ textAlign: 'right' }}>Décision</th>
                </tr>
              </thead>
              <tbody>
                {residences.map((res) => {
                  const org = organizations.find((o) => o.id === res.organization_id)
                  const resStudios = studios.filter((s) => s.residence_id === res.id)
                  const pubCount = resStudios.filter((s) => s.is_published).length
                  const status = res.validation_status || 'pending_review'

                  return (
                    <tr key={res.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className="row-thumb" style={{ width: 64, height: 46 }}>
                            <img
                              src={res.cover_image || '/images/res-cocody.jpg'}
                              alt={res.name}
                            />
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className="site-pill">{res.code}</span>
                              <strong>{res.name}</strong>
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                              {res.establishment_type || 'Résidence'} • Mode :{' '}
                              {res.booking_mode === 'instant_confirm'
                                ? 'Instantané'
                                : 'Validation réception'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{org?.name || res.organization_id}</td>
                      <td>
                        <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                        {res.neighborhood}, {res.city}
                      </td>
                      <td>
                        <strong>{resStudios.length}</strong> total • <strong>{pubCount}</strong>{' '}
                        publié(s)
                      </td>
                      <td>
                        <span
                          className={`status-pill ${
                            status === 'approved'
                              ? 'available'
                              : status === 'pending_review'
                              ? 'cleaning'
                              : 'maintenance'
                          }`}
                        >
                          {status === 'approved'
                            ? 'Validé'
                            : status === 'pending_review'
                            ? 'En attente'
                            : status === 'rejected'
                            ? 'Refusé'
                            : 'Suspendu'}
                        </span>
                        {res.moderation_reason && (
                          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>
                            Motif : {res.moderation_reason}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="row-actions">
                          {status !== 'approved' && (
                            <button
                              type="button"
                              className="primary-button btn-sm"
                              onClick={() =>
                                onModerateResidence(
                                  res.id,
                                  status === 'suspended' ? 'reactivated' : 'approved',
                                  'Établissement conforme aux critères qualité Laafia So.'
                                )
                              }
                            >
                              <CheckCircle2 size={13} />{' '}
                              {status === 'suspended' ? 'Réactiver' : 'Valider'}
                            </button>
                          )}
                          {status === 'pending_review' && (
                            <button
                              type="button"
                              className="btn-danger-ghost"
                              onClick={() => {
                                setReason('')
                                setModalTarget({ residence: res, decision: 'rejected' })
                              }}
                            >
                              <XCircle size={13} /> Refuser
                            </button>
                          )}
                          {status === 'approved' && (
                            <button
                              type="button"
                              className="btn-danger-ghost"
                              onClick={() => {
                                setReason('')
                                setModalTarget({ residence: res, decision: 'suspended' })
                              }}
                            >
                              Suspendre
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'journal' && (
        <section className="section-block">
          <div className="section-header">
            <div>
              <p className="eyebrow">Traçabilité réglementaire</p>
              <h2>Journal de modération ODACE</h2>
            </div>
          </div>

          <div className="audit-timeline">
            {moderationEvents.map((ev) => (
              <div key={ev.id} className="audit-row">
                <div className="audit-icon-mark">
                  <ShieldCheck />
                </div>
                <div className="audit-content">
                  <div className="audit-top">
                    <span className="audit-action-badge">{ev.decision.toUpperCase()}</span>
                    <strong>{ev.residence_name}</strong>
                    <span className="audit-time">
                      <Clock />
                      {new Date(ev.timestamp).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </span>
                  </div>
                  <p className="audit-details">Motif : {ev.reason}</p>
                  <small className="audit-author">
                    Décision prise par : <strong>{ev.performed_by}</strong>
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {modalTarget && (
        <div className="modal-backdrop" onClick={() => setModalTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Décision motivée ODACE</p>
                <h3>
                  {modalTarget.decision === 'rejected' ? 'Refuser' : 'Suspendre'} —{' '}
                  {modalTarget.residence.name}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModalTarget(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitMotivatedDecision}>
              <div className="modal-body">
                <label>
                  Motif obligatoire (journalisé dans l’audit ODACE) *
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Ex. Photos manquantes, coordonnées incomplètes ou incident signalé..."
                    required
                  />
                </label>
                <small style={{ color: 'var(--muted)' }}>
                  L’établissement sera immédiatement retiré du catalogue public ; ses séjours en
                  cours resteront gérables par son équipe.
                </small>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModalTarget(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  Confirmer la décision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

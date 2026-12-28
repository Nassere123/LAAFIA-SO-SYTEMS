'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import {
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { ModerationEvent, Organization, Residence, Studio } from '@/lib/types'
import {
  FernlyAvatar,
  FernlyCard,
  FernlyMagneticButton,
  FernlyModal,
  FernlyRiseTitle,
  FernlySegTabs,
  FernlyStatCard,
  fyViewVariants,
} from '@/components/ui/fernly-primitives'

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
  const approvalPct =
    residences.length > 0 ? Math.round((approvedCount / residences.length) * 100) : 0

  const handleSubmitMotivatedDecision = (e: React.FormEvent) => {
    e.preventDefault()
    if (!modalTarget || !reason.trim()) return
    onModerateResidence(modalTarget.residence.id, modalTarget.decision, reason.trim())
    setModalTarget(null)
    setReason('')
  }

  return (
    <motion.div
      variants={fyViewVariants}
      initial="hidden"
      animate="show"
      className="space-y-5"
    >
      {/* En-tête Fernly */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <FernlyRiseTitle text="Gouvernance YaPlace" id="fy-h-odace" />
          <p className="mt-1.5 text-[14.5px] text-[var(--fy-muted-fg)]">
            Supervision des établissements partenaires, modération et journal d&apos;audit central.
          </p>
        </div>
        <FernlyMagneticButton variant="primary" onClick={onOpenPublicCatalog}>
          <Globe className="h-[18px] w-[18px]" />
          Vérifier le catalogue public
        </FernlyMagneticButton>
      </div>

      {/* 3 Cartes KPI Fernly */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <FernlyStatCard
          hero
          title="Établissements à valider"
          value={pendingCount}
          note="En attente avant publication publique"
          onOpen={() => setActiveTab('establishments')}
          actionLabel="Voir les établissements à valider"
        />

        <FernlyStatCard
          title="Établissements validés"
          value={approvedCount}
          valueSuffix={` / ${residences.length}`}
          badge={`${approvalPct}%`}
          note={`${organizations.length} organisations indépendantes`}
          onOpen={() => setActiveTab('establishments')}
          actionLabel="Voir les établissements validés"
        />

        <FernlyStatCard
          title="Annonces au catalogue"
          value={publishedStudiosCount}
          note="Visibles en réservation directe"
          onOpen={onOpenPublicCatalog}
          actionLabel="Ouvrir le catalogue public"
        />
      </div>

      {/* Onglets segmentés Fernly */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FernlySegTabs<'establishments' | 'journal'>
          id="fy-odace-tabs"
          label="Sections administration YaPlace"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            {
              id: 'establishments',
              label: 'Validation & Modération',
              count: residences.length,
              icon: Building2,
            },
            {
              id: 'journal',
              label: 'Journal de modération',
              count: moderationEvents.length,
              icon: ShieldCheck,
            },
          ]}
        />
      </div>

      {activeTab === 'establishments' && (
        <FernlyCard label="Supervision des établissements partenaires">
          <div className="mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
              Administration centrale YaPlace
            </p>
            <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
              Supervision des établissements partenaires
            </h2>
          </div>

          <div className="table-responsive">
            <table className="hotella-table">
              <thead>
                <tr>
                  <th>Établissement</th>
                  <th>Organisation</th>
                  <th>Localisation</th>
                  <th>Logements / Publiés</th>
                  <th>Statut YaPlace</th>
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
                        <div className="flex items-center gap-3">
                          <div className="h-[46px] w-[64px] flex-none overflow-hidden rounded-[10px] border border-[var(--fy-border)]">
                            <img
                              src={res.cover_image || '/images/res-cocody.jpg'}
                              alt={res.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="site-pill">{res.code}</span>
                              <strong>{res.name}</strong>
                            </div>
                            <div className="mt-0.5 text-[11.5px] text-[var(--fy-muted-fg)]">
                              {res.establishment_type || 'Résidence'} · Mode :{' '}
                              {res.booking_mode === 'instant_confirm'
                                ? 'Instantané'
                                : 'Validation réception'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{org?.name || res.organization_id}</td>
                      <td>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-[var(--fy-text)]" />
                          {res.neighborhood}, {res.city}
                        </span>
                      </td>
                      <td>
                        <strong>{resStudios.length}</strong> total · <strong>{pubCount}</strong>{' '}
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
                          <div className="mt-1 text-[11px] text-[var(--fy-muted-fg)]">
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
                                  'Établissement conforme aux critères qualité YaPlace.'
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
        </FernlyCard>
      )}

      {activeTab === 'journal' && (
        <FernlyCard label="Journal de modération YaPlace">
          <div className="mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
              Traçabilité réglementaire
            </p>
            <h2 className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em]">
              Journal de modération YaPlace
            </h2>
          </div>

          <div className="grid gap-3">
            {moderationEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start gap-3.5 rounded-[16px] border border-[var(--fy-border)] bg-[var(--fy-muted)]/70 p-4"
              >
                <FernlyAvatar name={ev.performed_by} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--fy-text)]">
                      {ev.decision}
                    </span>
                    <strong className="text-[14px] text-[var(--fy-fg)]">
                      {ev.residence_name}
                    </strong>
                    <span className="ml-auto inline-flex items-center gap-1 text-[11.5px] text-[var(--fy-muted-fg)]">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(ev.timestamp).toLocaleString('fr-FR', {
                        timeZone: 'Africa/Abidjan',
                      })}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[var(--fy-fg)]">Motif : {ev.reason}</p>
                  <p className="mt-1 text-[11.5px] text-[var(--fy-muted-fg)]">
                    Décision prise par :{' '}
                    <strong className="text-[var(--fy-fg)]">{ev.performed_by}</strong>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </FernlyCard>
      )}

      <FernlyModal
        open={Boolean(modalTarget)}
        onClose={() => setModalTarget(null)}
        eyebrow="Décision motivée YaPlace"
        title={
          modalTarget
            ? `${modalTarget.decision === 'rejected' ? 'Refuser' : 'Suspendre'} — ${modalTarget.residence.name}`
            : ''
        }
      >
        <form onSubmit={handleSubmitMotivatedDecision} className="grid gap-4">
          <label className="grid gap-1.5 text-[13px] font-medium text-[var(--fy-muted-fg)]">
            Motif obligatoire (journalisé dans l’audit YaPlace) *
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              placeholder="Ex. Photos manquantes, coordonnées incomplètes ou incident signalé…"
              required
              className="w-full rounded-[14px] border border-[var(--fy-border)] bg-[var(--fy-muted)] p-3 text-[14px] text-[var(--fy-fg)] outline-none focus:border-[var(--fy-600)]"
            />
          </label>
          <p className="text-[12px] text-[var(--fy-muted-fg)]">
            L’établissement sera immédiatement retiré du catalogue public ; ses séjours en cours
            resteront gérables par son équipe.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              className="fy-ghost h-10 rounded-full px-5 text-[13.5px] font-medium"
              onClick={() => setModalTarget(null)}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="fy-primary h-10 rounded-full px-5 text-[13.5px] font-medium"
            >
              Confirmer la décision
            </button>
          </div>
        </form>
      </FernlyModal>
    </motion.div>
  )
}

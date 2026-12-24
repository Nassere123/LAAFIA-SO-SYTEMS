'use client'

import { useMemo, useState } from 'react'
import { CalendarRange, Plus } from 'lucide-react'
import { PlanningMatrix } from '@/components/booking/planning-matrix'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Alert } from '@/components/ui/feedback'
import {
  SHOWCASE_ESTABLISHMENTS,
  SHOWCASE_PLANNING_BLOCKS,
  SHOWCASE_PLANNING_DAYS,
  SHOWCASE_UNITS,
  type ShowcasePlanningBlock,
  type ShowcaseUnit,
} from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProPlanningPage() {
  const [siteFilter, setSiteFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [slotModal, setSlotModal] = useState<{ unit: ShowcaseUnit; date: string } | null>(null)
  const [blockModal, setBlockModal] = useState<{ block: ShowcasePlanningBlock; unit: ShowcaseUnit } | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const orgSites = SHOWCASE_ESTABLISHMENTS.filter(
    (e) => e.organizationName === 'Résidences Groupe A' && e.validationStatus === 'approved',
  )

  const units = useMemo(() => {
    return SHOWCASE_UNITS.filter((u) => {
      if (u.establishmentId !== 'est-cocody' && u.establishmentId !== 'est-marcory') return false
      if (siteFilter !== 'all' && u.establishmentId !== siteFilter) return false
      if (typeFilter !== 'all' && u.unitType !== typeFilter) return false
      return true
    })
  }, [siteFilter, typeFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Calendrier unique web + comptoir</p>
          <h1 className="page-title flex items-center gap-2.5">
            <CalendarRange className="h-7 w-7 text-[var(--brand-navy)]" />
            Planning de la réception
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Cliquez sur un créneau libre pour préremplir une réservation, ou sur une barre pour consulter le dossier.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setSlotModal({ unit: units[0] ?? SHOWCASE_UNITS[0], date: SHOWCASE_PLANNING_DAYS[0] })}
        >
          <Plus className="h-4 w-4" />
          Bloquer ou réserver
        </Button>
      </div>

      {feedback && <Alert tone="success">{feedback}</Alert>}

      {/* Filtres */}
      <div className="ds-card flex flex-wrap items-end gap-4 p-4">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="pl-site" className="ds-field-label">
            Établissement
          </label>
          <select
            id="pl-site"
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="ds-select"
          >
            <option value="all">Tous les sites autorisés ({orgSites.length})</option>
            {orgSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[180px] flex-1">
          <label htmlFor="pl-type" className="ds-field-label">
            Type de logement
          </label>
          <select
            id="pl-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="ds-select"
          >
            <option value="all">Tous</option>
            <option value="Chambre">Chambre</option>
            <option value="Studio">Studio</option>
            <option value="Appartement">Appartement</option>
            <option value="Suite">Suite</option>
          </select>
        </div>
        <div className="rounded-xl bg-[var(--surface-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--brand-navy)]">
          Période affichée : <strong>24 déc. → 30 déc. 2026</strong> (7 jours)
        </div>
      </div>

      <PlanningMatrix
        units={units}
        days={SHOWCASE_PLANNING_DAYS}
        blocks={SHOWCASE_PLANNING_BLOCKS}
        today="2026-12-24"
        onSelectSlot={(unit, date) => setSlotModal({ unit, date })}
        onSelectBlock={(block, unit) => setBlockModal({ block, unit })}
      />

      {/* Modale créneau libre */}
      <Modal
        open={slotModal !== null}
        onClose={() => setSlotModal(null)}
        title="Préremplir un créneau libre"
        subtitle={slotModal ? `${slotModal.unit.name} · ${slotModal.unit.establishmentName}` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSlotModal(null)}>
              Annuler
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (slotModal) {
                  setFeedback(
                    `Pré-réservation simulée (aperçu) sur ${slotModal.unit.name} à partir du ${slotModal.date}.`,
                  )
                }
                setSlotModal(null)
              }}
            >
              Valider le créneau
            </Button>
          </>
        }
      >
        {slotModal && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sl-in" className="ds-field-label">
                Arrivée
              </label>
              <input id="sl-in" type="date" defaultValue={slotModal.date} className="ds-input" />
            </div>
            <div>
              <label htmlFor="sl-out" className="ds-field-label">
                Départ
              </label>
              <input id="sl-out" type="date" defaultValue="2026-12-27" className="ds-input" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sl-guest" className="ds-field-label">
                Client ou motif de maintenance
              </label>
              <input id="sl-guest" type="text" placeholder="Ex. Koné Moussa" className="ds-input" />
            </div>
            <div className="sm:col-span-2 rounded-xl bg-[var(--info-bg)] p-3 text-xs font-semibold text-[var(--brand-navy)]">
              Tarif nuitée de référence : <span className="tabular">{formatFcfa(slotModal.unit.priceDayXof)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Modale détail blocage */}
      <Modal
        open={blockModal !== null}
        onClose={() => setBlockModal(null)}
        title={blockModal ? blockModal.block.label : ''}
        subtitle={blockModal ? `${blockModal.unit.name} · ${blockModal.block.startDate} → ${blockModal.block.endDate}` : ''}
        footer={
          <Button variant="secondary" onClick={() => setBlockModal(null)}>
            Fermer
          </Button>
        }
      >
        {blockModal && (
          <div className="space-y-3 text-sm">
            <p className="m-0 text-[var(--text-muted)]">
              {blockModal.block.reason ?? blockModal.block.sublabel ?? 'Blocage actif sur le registre unique.'}
            </p>
            <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5 text-xs text-[var(--brand-navy)]">
              Les réservations web et comptoir partagent exactement ce même créneau. Aucune double attribution n’est possible.
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { HousekeepingStatusPill } from '@/components/ui/status-pill'
import { SHOWCASE_UNITS, type HousekeepingStatus } from '@/lib/data/showcase-data'

export default function ProHousekeepingPage() {
  const [statuses, setStatuses] = useState<Record<string, HousekeepingStatus>>({
    'unit-coc-03': 'dirty',
    'unit-mar-02': 'in_progress',
  })

  const units = SHOWCASE_UNITS.filter(
    (u) => u.establishmentId === 'est-cocody' || u.establishmentId === 'est-marcory',
  )

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Équipe d’entretien (sans données financières)</p>
        <h1 className="page-title flex items-center gap-2.5">
          <Sparkles className="h-7 w-7 text-[var(--brand-navy)]" />
          Ménage & préparation
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Un logement « À nettoyer » bloque la remise de clé suivante sans supprimer ses disponibilités futures.
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Logement</th>
              <th>Site</th>
              <th>État actuel</th>
              <th>Consigne</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {units.map((u) => {
              const st = statuses[u.id] ?? u.housekeepingStatus
              return (
                <tr key={u.id}>
                  <td className="font-bold">{u.name}</td>
                  <td>{u.establishmentName}</td>
                  <td><HousekeepingStatusPill status={st} /></td>
                  <td className="text-xs text-[var(--text-muted)]">
                    {st === 'dirty' ? 'Nettoyage complet après départ.' : st === 'in_progress' ? 'Remise en état linge et salle d’eau.' : 'Aucune consigne en attente.'}
                  </td>
                  <td>
                    {st !== 'clean' ? (
                      <Button
                        variant="pastel"
                        size="sm"
                        onClick={() => setStatuses((p) => ({ ...p, [u.id]: 'clean' }))}
                      >
                        Valider « Prêt »
                      </Button>
                    ) : (
                      <span className="text-xs font-semibold text-[var(--success)]">Validé</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

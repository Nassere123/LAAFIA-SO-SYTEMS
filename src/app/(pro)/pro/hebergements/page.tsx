'use client'

import { useState } from 'react'
import { LayoutGrid, List } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  HousekeepingStatusPill,
  OccupationStatusPill,
} from '@/components/ui/status-pill'
import { SHOWCASE_UNITS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProUnitsPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const units = SHOWCASE_UNITS.filter(
    (u) => u.establishmentId === 'est-cocody' || u.establishmentId === 'est-marcory',
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Logements physiques</p>
          <h1 className="page-title">Hébergements</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Chaque logement « 01 » est isolé par son identifiant unique et son établissement de rattachement.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-xl border border-[var(--border)] bg-white p-1">
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              view === 'grid' ? 'bg-[var(--brand-navy)] text-white' : 'text-[var(--brand-navy)]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grille
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              view === 'list' ? 'bg-[var(--brand-navy)] text-white' : 'text-[var(--brand-navy)]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Liste
          </button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((u) => (
            <div key={u.id} className="overflow-hidden rounded-[18px] border border-[var(--border)] bg-white shadow-[var(--shadow-sm)]">
              <img src={u.coverImage} alt={u.name} className="aspect-[4/3] w-full object-cover" />
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">N° {u.number}</Badge>
                  <Badge tone={u.isPublished ? 'success' : 'neutral'}>
                    {u.isPublished ? 'Publié' : 'Non publié'}
                  </Badge>
                </div>
                <div>
                  <h2 className="m-0 text-base font-extrabold text-[var(--brand-navy)]">{u.name}</h2>
                  <p className="m-0 text-xs text-[var(--text-muted)]">{u.establishmentName}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <OccupationStatusPill status={u.occupationStatus} />
                  <HousekeepingStatusPill status={u.housekeepingStatus} />
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-sm">
                  <span className="text-[var(--text-muted)]">Tarif nuitée</span>
                  <span className="tabular font-extrabold text-[var(--brand-navy)]">
                    {formatFcfa(u.priceDayXof)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead>
              <tr>
                <th>N°</th>
                <th>Nom</th>
                <th>Établissement</th>
                <th>Type</th>
                <th>Occupation</th>
                <th>Ménage</th>
                <th>Visibilité</th>
                <th className="ds-num">Heure</th>
                <th className="ds-num">Nuitée</th>
              </tr>
            </thead>
            <tbody>
              {units.map((u) => (
                <tr key={u.id}>
                  <td className="tabular font-extrabold">{u.number}</td>
                  <td className="font-bold">{u.name}</td>
                  <td>{u.establishmentName}</td>
                  <td>{u.unitType}</td>
                  <td><OccupationStatusPill status={u.occupationStatus} /></td>
                  <td><HousekeepingStatusPill status={u.housekeepingStatus} /></td>
                  <td>
                    <Badge tone={u.isPublished ? 'success' : 'neutral'}>
                      {u.isPublished ? 'Publié' : 'Interne'}
                    </Badge>
                  </td>
                  <td className="ds-num">{formatFcfa(u.priceHourXof)}</td>
                  <td className="ds-num font-extrabold">{formatFcfa(u.priceDayXof)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

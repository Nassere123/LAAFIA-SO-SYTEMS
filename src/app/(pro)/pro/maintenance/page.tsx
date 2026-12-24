import { Wrench } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SHOWCASE_PLANNING_BLOCKS } from '@/lib/data/showcase-data'

export default function ProMaintenancePage() {
  const maint = SHOWCASE_PLANNING_BLOCKS.filter((b) => b.type === 'maintenance')

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Blocages techniques</p>
        <h1 className="page-title flex items-center gap-2.5">
          <Wrench className="h-7 w-7 text-[var(--brand-navy)]" />
          Maintenance
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Un blocage de maintenance reste actif indépendamment des annulations ou expirations de réservations.
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Intervention</th>
              <th>Logement</th>
              <th>Période bloquée</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {maint.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className="font-bold">{m.label}</div>
                  <div className="text-xs text-[var(--text-muted)]">{m.reason}</div>
                </td>
                <td>Chambre 04 — Standard Cour (Cocody)</td>
                <td className="tabular">{m.startDate} → {m.endDate}</td>
                <td><Badge tone="danger">Bloqué</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

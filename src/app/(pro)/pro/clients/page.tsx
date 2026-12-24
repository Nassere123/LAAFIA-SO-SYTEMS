import { Users } from 'lucide-react'
import { SHOWCASE_RESERVATIONS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProClientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Cloisonnés par organisation</p>
        <h1 className="page-title flex items-center gap-2.5">
          <Users className="h-7 w-7 text-[var(--brand-navy)]" />
          Clients
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Les fiches clients ne sont jamais fusionnées entre deux établissements indépendants.
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>Téléphone</th>
              <th>Dernier établissement</th>
              <th>Canal</th>
              <th className="ds-num">Dernier séjour</th>
            </tr>
          </thead>
          <tbody>
            {SHOWCASE_RESERVATIONS.map((r) => (
              <tr key={r.id}>
                <td className="font-bold">{r.guestName}</td>
                <td className="tabular">{r.guestPhone}</td>
                <td>{r.establishmentName}</td>
                <td className="capitalize">{r.channel}</td>
                <td className="ds-num font-bold">{formatFcfa(r.quotedAmountXof)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

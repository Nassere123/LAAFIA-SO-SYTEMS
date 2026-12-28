import { Card } from '@/components/ds/card'
import { ValidationStatusPill } from '@/components/ds/status-pill'
import { SHOWCASE_MODERATION_EVENTS } from '@/lib/data/showcase-data'

export default function PlatformJournalPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Traçabilité YaPlace</p>
        <h1 className="page-title">Historique des décisions</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Chaque validation, refus motivé, suspension ou réactivation est journalisé.
        </p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="ds-table-wrap border-0 shadow-none">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Établissement</th>
                <th>Décision</th>
                <th>Motif</th>
                <th>Auteur</th>
              </tr>
            </thead>
            <tbody>
              {SHOWCASE_MODERATION_EVENTS.map((ev) => (
                <tr key={ev.id}>
                  <td className="tabular whitespace-nowrap text-xs font-semibold">{ev.dateLabel}</td>
                  <td className="font-bold">{ev.establishmentName}</td>
                  <td><ValidationStatusPill status={ev.decision === 'reactivated' ? 'approved' : ev.decision} /></td>
                  <td>{ev.reason}</td>
                  <td className="text-xs font-semibold text-[var(--text-muted)]">{ev.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

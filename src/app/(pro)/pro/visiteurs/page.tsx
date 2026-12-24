import { UserCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const visitors = [
  { name: 'Benoît Kouamé', phone: '+225 07 11 22 33 44', stay: 'Aminata Diabaté (Appartement 02)', site: 'Cocody', entry: '24 déc. · 14:15', exit: 'En cours' },
  { name: 'Aïcha Traoré', phone: '+225 05 22 44 66 88', stay: 'Jean-Baptiste Koné (Studio 01)', site: 'Marcory', entry: '23 déc. · 17:30', exit: '23 déc. · 20:05' },
]

export default function ProVisitorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Sécurité réception</p>
        <h1 className="page-title flex items-center gap-2.5">
          <UserCheck className="h-7 w-7 text-[var(--brand-navy)]" />
          Registre des visiteurs
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Suivi des entrées et sorties des visiteurs rattachés à un séjour actif.
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Visiteur</th>
              <th>Téléphone</th>
              <th>Séjour visité</th>
              <th>Site</th>
              <th>Entrée</th>
              <th>Sortie</th>
            </tr>
          </thead>
          <tbody>
            {visitors.map((v) => (
              <tr key={v.name}>
                <td className="font-bold">{v.name}</td>
                <td className="tabular">{v.phone}</td>
                <td>{v.stay}</td>
                <td>{v.site}</td>
                <td className="tabular text-xs">{v.entry}</td>
                <td>
                  {v.exit === 'En cours' ? (
                    <Badge tone="warning">Présent</Badge>
                  ) : (
                    <span className="tabular text-xs text-[var(--text-muted)]">{v.exit}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

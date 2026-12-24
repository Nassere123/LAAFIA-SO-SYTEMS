import { ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const members = [
  { name: 'Résidencière A', role: 'Propriétaire', sites: 'Cocody, Marcory, Assinie', perms: 'Complet (sans auto-validation ODACE)', status: 'Actif' },
  { name: 'Mariam Réception', role: 'Réception', sites: 'Cocody uniquement', perms: 'Séjours, caisse, petite caisse', status: 'Actif' },
  { name: 'Adama Gérant', role: 'Gérant', sites: 'Cocody, Marcory', perms: 'Lecture seule (tarifs refusés)', status: 'Actif' },
  { name: 'Awa Entretien', role: 'Entretien', sites: 'Cocody uniquement', perms: 'Ménage uniquement (sans finances)', status: 'Actif' },
  { name: 'Ancien Employé', role: 'Réception', sites: 'Cocody (révoqué)', perms: 'Accès coupé immédiatement', status: 'Désactivé' },
]

export default function ProTeamPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Habilitations strictes</p>
        <h1 className="page-title flex items-center gap-2.5">
          <ShieldCheck className="h-7 w-7 text-[var(--brand-navy)]" />
          Équipe & affectations
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Les employés rejoignent votre organisation uniquement sur invitation autorisée.
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Membre</th>
              <th>Rôle</th>
              <th>Sites affectés</th>
              <th>Habilitations</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.name}>
                <td className="font-bold">{m.name}</td>
                <td>{m.role}</td>
                <td>{m.sites}</td>
                <td className="text-xs text-[var(--text-muted)]">{m.perms}</td>
                <td>
                  <Badge tone={m.status === 'Actif' ? 'success' : 'danger'}>{m.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

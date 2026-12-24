import { Receipt } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatFcfa } from '@/lib/format'

const expenses = [
  { date: '24 déc. 2026', title: 'Produits d’entretien et lessive', category: 'Petite caisse', site: 'Cocody', amount: 18500, author: 'Mariam Réception' },
  { date: '22 déc. 2026', title: 'Réparation mitigeur Suite 03', category: 'Maintenance', site: 'Cocody', amount: 35000, author: 'Propriétaire A' },
  { date: '20 déc. 2026', title: 'Achats divers accueil', category: 'Petite caisse', site: 'Marcory', amount: 12000, author: 'Mariam Réception' },
]

export default function ProExpensesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Petite caisse & dépenses responsables</p>
        <h1 className="page-title flex items-center gap-2.5">
          <Receipt className="h-7 w-7 text-[var(--brand-navy)]" />
          Dépenses
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          La réception accède uniquement à la petite caisse (produits d’entretien et achats divers).
        </p>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Motif</th>
              <th>Catégorie</th>
              <th>Site</th>
              <th>Auteur</th>
              <th className="ds-num">Montant</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.title}>
                <td className="tabular text-xs">{e.date}</td>
                <td className="font-bold">{e.title}</td>
                <td>
                  <Badge tone={e.category === 'Petite caisse' ? 'info' : 'neutral'}>
                    {e.category}
                  </Badge>
                </td>
                <td>{e.site}</td>
                <td className="text-xs text-[var(--text-muted)]">{e.author}</td>
                <td className="ds-num font-extrabold">{formatFcfa(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

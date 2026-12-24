import { BarChart3, Download, TrendingUp, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { KpiCard } from '@/components/ui/kpi-card'
import { OccupancyBarChart } from '@/components/ui/charts'
import { SHOWCASE_OCCUPANCY_7D, SHOWCASE_PAYMENTS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProReportsPage() {
  const totalIn = SHOWCASE_PAYMENTS.reduce((sum, p) => sum + p.amountXof, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Consolidation multi-sites autorisés</p>
          <h1 className="page-title flex items-center gap-2.5">
            <BarChart3 className="h-7 w-7 text-[var(--brand-navy)]" />
            Rapports
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Occupation, encaissements, créances et dépenses selon vos habilitations.
          </p>
        </div>
        <Button variant="secondary" disabled>
          <Download className="h-4 w-4" />
          Export CSV / PDF (après raccordement DB)
        </Button>
      </div>

      <div className="ds-kpi-grid">
        <KpiCard primary label="Encaissements période" value={formatFcfa(totalIn)} meta="Reçus validés" icon={<Wallet className="h-5 w-5" />} />
        <KpiCard label="Occupation moyenne" value="55 %" meta="Sur 7 jours glissants" icon={<TrendingUp className="h-5 w-5" />} />
        <KpiCard label="Dépenses enregistrées" value={formatFcfa(65500)} meta="Petite caisse + maintenance" icon={<BarChart3 className="h-5 w-5" />} />
        <KpiCard label="Créances ouvertes" value={formatFcfa(470000)} meta="Dossiers actifs non soldés" icon={<Wallet className="h-5 w-5" />} />
      </div>

      <Card>
        <CardHeader title="Courbe d’occupation sur 7 jours" />
        <OccupancyBarChart data={SHOWCASE_OCCUPANCY_7D} />
      </Card>
    </div>
  )
}

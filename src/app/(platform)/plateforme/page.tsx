import Link from 'next/link'
import { ArrowRight, Building2, CheckCircle2, Clock, ShieldCheck } from 'lucide-react'
import { KpiCard } from '@/components/ui/kpi-card'
import { Card, CardHeader } from '@/components/ui/card'
import { ValidationStatusPill } from '@/components/ui/status-pill'
import {
  SHOWCASE_ESTABLISHMENTS,
  SHOWCASE_MODERATION_EVENTS,
} from '@/lib/data/showcase-data'

export default function PlatformDashboardPage() {
  const pending = SHOWCASE_ESTABLISHMENTS.filter((e) => e.validationStatus === 'pending_review')
  const approved = SHOWCASE_ESTABLISHMENTS.filter((e) => e.validationStatus === 'approved')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Supervision plateforme</p>
          <h1 className="page-title">Administration ODACE</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Modération des demandes d’établissements, suspensions et historique des décisions.
          </p>
        </div>
        <Link href="/plateforme/etablissements" className="ds-btn ds-btn-primary no-underline">
          Traiter la file ({pending.length})
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="ds-kpi-grid">
        <KpiCard
          primary
          label="En attente d’accord"
          value={String(pending.length)}
          meta="Dossiers soumis à modération"
          icon={<Clock className="h-5 w-5" />}
        />
        <KpiCard
          label="Établissements approuvés"
          value={String(approved.length)}
          meta="Visibles dans le catalogue"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <KpiCard
          label="Total organisations"
          value="2"
          meta="Strictement cloisonnées"
          icon={<Building2 className="h-5 w-5" />}
        />
        <KpiCard
          label="Décisions tracées"
          value={String(SHOWCASE_MODERATION_EVENTS.length)}
          meta="Journal d’audit plateforme"
          icon={<ShieldCheck className="h-5 w-5" />}
        />
      </div>

      <Card>
        <CardHeader
          title="Dernières demandes d’établissements"
          action={
            <Link href="/plateforme/etablissements" className="text-xs font-bold text-[var(--brand-navy)] underline">
              Tout voir
            </Link>
          }
        />
        <div className="ds-table-wrap border-0 shadow-none">
          <table className="ds-table">
            <thead>
              <tr>
                <th>Établissement</th>
                <th>Organisation</th>
                <th>Localisation</th>
                <th>Type</th>
                <th>Logements</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {SHOWCASE_ESTABLISHMENTS.map((est) => (
                <tr key={est.id}>
                  <td className="font-bold">{est.name}</td>
                  <td>{est.organizationName}</td>
                  <td>{est.neighborhood}, {est.city}</td>
                  <td>{est.establishmentType}</td>
                  <td className="tabular font-semibold">{est.unitsCount}</td>
                  <td><ValidationStatusPill status={est.validationStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

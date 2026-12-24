import { Settings } from 'lucide-react'
import { Card, CardHeader } from '@/components/ui/card'
import { brandConfig } from '@/config/brand'
import { formatFcfa } from '@/lib/format'

export default function ProSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Réglages d’exploitation</p>
        <h1 className="page-title flex items-center gap-2.5">
          <Settings className="h-7 w-7 text-[var(--brand-navy)]" />
          Paramètres
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Valeurs de départ configurables par établissement.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Règles de réservation" />
          <dl className="m-0 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2.5">
              <dt className="text-[var(--text-muted)]">Mode par défaut</dt>
              <dd className="m-0 font-bold">Validation manuelle</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2.5">
              <dt className="text-[var(--text-muted)]">Protection option (&lt; 48 h)</dt>
              <dd className="tabular m-0 font-bold">{brandConfig.defaultPendingHoldHoursShort} heures</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2.5">
              <dt className="text-[var(--text-muted)]">Protection option (≥ 48 h)</dt>
              <dd className="tabular m-0 font-bold">{brandConfig.defaultPendingHoldHoursLong} heures</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Annulation autonome sans acompte</dt>
              <dd className="tabular m-0 font-bold">Jusqu’à {brandConfig.defaultFreeCancellationHours} h avant</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <CardHeader title="Localisation & caisse" />
          <dl className="m-0 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2.5">
              <dt className="text-[var(--text-muted)]">Devise affichée</dt>
              <dd className="m-0 font-bold">{brandConfig.currency} ({brandConfig.currencyLabel})</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2.5">
              <dt className="text-[var(--text-muted)]">Fuseau horaire</dt>
              <dd className="m-0 font-bold">{brandConfig.timezone} (24 h)</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Seuil d’alerte petite caisse</dt>
              <dd className="tabular m-0 font-bold">{formatFcfa(brandConfig.pettyCashAlertThresholdXof)}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  )
}

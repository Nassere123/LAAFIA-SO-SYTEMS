import Link from 'next/link'
import { MapPin, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ValidationStatusPill } from '@/components/ui/status-pill'
import { SHOWCASE_ESTABLISHMENTS } from '@/lib/data/showcase-data'

export default function ProEstablishmentsPage() {
  const sites = SHOWCASE_ESTABLISHMENTS.filter(
    (e) => e.organizationName === 'Résidences Groupe A',
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Parc immobilier</p>
          <h1 className="page-title">Établissements</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Gérez vos résidences et hôtels. Seuls les sites approuvés et actifs sont visibles au public.
          </p>
        </div>
        <Link href="/pro/etablissements/nouveau" className="ds-btn ds-btn-primary no-underline">
          <Plus className="h-4 w-4" />
          Nouvel établissement
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {sites.map((site) => (
          <div
            key={site.id}
            className="flex flex-col overflow-hidden rounded-[18px] border border-[var(--border)] bg-white shadow-[var(--shadow-sm)]"
          >
            <img src={site.coverImage} alt={site.name} className="aspect-[16/10] w-full object-cover" />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone="neutral">{site.establishmentType}</Badge>
                <ValidationStatusPill status={site.validationStatus} />
              </div>
              <h2 className="m-0 mt-2.5 text-lg font-extrabold text-[var(--brand-navy)]">{site.name}</h2>
              <p className="m-0 mt-1 flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
                <MapPin className="h-3.5 w-3.5" />
                {site.neighborhood}, {site.city} · Code {site.code}
              </p>
              <p className="mt-2.5 text-sm text-[var(--text-muted)]">
                {site.unitsCount} logement{site.unitsCount > 1 ? 's' : ''} ·{' '}
                {site.bookingMode === 'instant_confirm' ? 'Confirmation instantanée' : 'Validation manuelle'}
              </p>
              <div className="mt-auto flex gap-2 pt-4">
                <Link href="/pro/hebergements" className="ds-btn ds-btn-secondary ds-btn-sm flex-1 no-underline">
                  Voir les logements
                </Link>
                <Link href="/pro/planning" className="ds-btn ds-btn-pastel ds-btn-sm no-underline">
                  Planning
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

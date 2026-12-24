import Link from 'next/link'
import { BedDouble, MapPin, Users, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatFcfa } from '@/lib/format'
import type { ShowcaseUnit } from '@/lib/data/showcase-data'

export interface ListingCardProps {
  unit: ShowcaseUnit
  nights?: number
  checkIn?: string
  checkOut?: string
  guests?: number
}

export function ListingCard({
  unit,
  nights,
  checkIn,
  checkOut,
  guests,
}: ListingCardProps) {
  const params = new URLSearchParams()
  if (checkIn) params.set('arrivee', checkIn)
  if (checkOut) params.set('depart', checkOut)
  if (guests) params.set('voyageurs', String(guests))
  const href = `/logements/${unit.id}${params.toString() ? `?${params.toString()}` : ''}`
  const stayTotal = nights && nights > 0 ? unit.priceDayXof * nights : null

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-[18px] border border-[var(--border)] bg-white no-underline shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-[var(--brand-pastel)] hover:shadow-[var(--shadow-md)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-subtle)]">
        <img
          src={unit.coverImage}
          alt={unit.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone="neutral" className="bg-white/95 text-[var(--brand-navy)]">
            {unit.unitType}
          </Badge>
          {unit.bookingMode === 'instant_confirm' && (
            <Badge tone="info" className="bg-white/95">
              <Zap className="h-3 w-3" />
              Instantané
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="m-0 flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {unit.neighborhood}, {unit.city}
          </span>
        </p>

        <h3 className="m-0 mt-1.5 text-base font-extrabold leading-snug text-[var(--brand-navy)]">
          {unit.name}
        </h3>
        <p className="m-0 mt-0.5 truncate text-xs text-[var(--text-muted)]">
          {unit.establishmentName} · {unit.establishmentType}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {unit.capacity} voyageur{unit.capacity > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5" />
            {unit.bedsSummary}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-[var(--border)] pt-3.5">
          <div>
            <span className="tabular text-lg font-extrabold text-[var(--brand-navy)]">
              {formatFcfa(unit.priceDayXof)}
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)]"> / nuit</span>
          </div>
          {stayTotal !== null && (
            <div className="text-right">
              <p className="m-0 text-[11px] text-[var(--text-muted)]">
                Total {nights} nuit{nights && nights > 1 ? 's' : ''}
              </p>
              <p className="tabular m-0 text-xs font-extrabold text-[var(--brand-navy)]">
                {formatFcfa(stayTotal)}
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

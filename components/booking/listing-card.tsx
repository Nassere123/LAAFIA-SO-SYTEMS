import Link from 'next/link'
import { formatFcfa } from '@/lib/format'
import type { ShowcaseUnit } from '@/lib/data/showcase-data'
import { cn } from '@/lib/utils'

export interface ListingCardProps {
  unit: ShowcaseUnit
  nights?: number
  checkIn?: string
  checkOut?: string
  guests?: number
  className?: string
}

export function ListingCard({
  unit,
  nights,
  checkIn,
  checkOut,
  guests,
  className,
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
      className={cn(
        'group flex flex-col overflow-hidden rounded-[12px] border border-[#e3e8ec] bg-white no-underline transition-all hover:border-[#b8c4cc] hover:shadow-[0_6px_20px_rgba(27,34,38,0.08)]',
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4f7f7]">
        <img
          src={unit.coverImage}
          alt={unit.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="m-0 text-[11px] font-semibold uppercase tracking-wide text-[#5c6870]">
          {unit.unitType} · {unit.establishmentType}
        </p>

        <h3 className="m-0 mt-1 truncate text-[14.5px] font-bold leading-snug text-[#1b2226]">
          {unit.name}
        </h3>

        <p className="m-0 mt-0.5 truncate text-[12px] text-[#5c6870]">
          {unit.neighborhood}, {unit.city} · {unit.capacity} voyageur{unit.capacity > 1 ? 's' : ''}
        </p>

        <div className="mt-4 flex items-end justify-between gap-2">
          <span className="inline-flex rounded-[6px] bg-[#e5f6f2] px-2 py-0.5 text-[11px] font-bold text-[#007f6b]">
            {unit.bookingMode === 'instant_confirm' ? 'Instantané' : 'Sur demande'}
          </span>

          <div className="text-right leading-tight">
            <p className="m-0 text-[11px] font-medium text-[#5c6870]">
              {stayTotal !== null ? `Total ${nights} nuit${nights && nights > 1 ? 's' : ''}` : 'Nuitée dès'}
            </p>
            <p className="tabular m-0 text-[18px] font-extrabold tracking-tight text-[#1b2226]">
              {formatFcfa(stayTotal !== null ? stayTotal : unit.priceDayXof)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  )
}

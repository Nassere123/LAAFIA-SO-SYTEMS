'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, MapPin, Plane, Search, X } from 'lucide-react'
import { SHOWCASE_ESTABLISHMENTS } from '@/lib/data/showcase-data'
import { cn } from '@/lib/utils'

interface LocationSuggestion {
  id: string
  kind: 'city' | 'area' | 'airport' | 'property'
  typeLabel: string
  title: string
  subtitle: string
  value: string
}

const APPROVED_ESTABLISHMENTS = SHOWCASE_ESTABLISHMENTS.filter(
  (e) => e.validationStatus === 'approved',
)

const ALL_SUGGESTIONS: LocationSuggestion[] = [
  {
    id: 'city-abidjan',
    kind: 'city',
    typeLabel: 'Ville',
    title: 'Abidjan',
    subtitle: 'Lagunes, Côte d’Ivoire',
    value: 'Abidjan',
  },
  {
    id: 'area-cocody',
    kind: 'area',
    typeLabel: 'Quartier',
    title: 'Cocody Danga',
    subtitle: 'Abidjan, Côte d’Ivoire',
    value: 'Cocody',
  },
  {
    id: 'airport-abj',
    kind: 'airport',
    typeLabel: 'Aéroport',
    title: 'Abidjan (ABJ — Félix Houphouët-Boigny)',
    subtitle: 'Port-Bouët, Abidjan, Côte d’Ivoire',
    value: 'Marcory',
  },
  {
    id: 'area-marcory',
    kind: 'area',
    typeLabel: 'Quartier',
    title: 'Marcory Résidentiel',
    subtitle: 'Abidjan, Côte d’Ivoire',
    value: 'Marcory',
  },
  {
    id: 'city-bassam',
    kind: 'city',
    typeLabel: 'Ville',
    title: 'Grand-Bassam',
    subtitle: 'Sud-Comoé, Côte d’Ivoire',
    value: 'Grand-Bassam',
  },
  ...APPROVED_ESTABLISHMENTS.map((est) => ({
    id: `prop-${est.id}`,
    kind: 'property' as const,
    typeLabel: 'Établissement',
    title: est.name,
    subtitle: `${est.neighborhood}, ${est.city}, Côte d’Ivoire`,
    value: est.neighborhood,
  })),
]

function SuggestionIcon({ kind }: { kind: LocationSuggestion['kind'] }) {
  if (kind === 'city') return <Building2 className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
  if (kind === 'airport') return <Plane className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
  if (kind === 'property') return <Building2 className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
  return <MapPin className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
}

export interface SearchBarProps {
  title?: string
  initialDestination?: string
  initialCheckIn?: string
  initialCheckOut?: string
  initialGuests?: number
  compact?: boolean
  establishmentType?: string
}

export function SearchBar({
  title = 'Réservez en direct au meilleur tarif',
  initialDestination = '',
  initialCheckIn = '2027-01-10',
  initialCheckOut = '2027-01-12',
  initialGuests = 2,
  compact = false,
  establishmentType,
}: SearchBarProps) {
  const router = useRouter()
  const locationWrapRef = useRef<HTMLDivElement>(null)
  const [destination, setDestination] = useState(initialDestination)
  const [checkIn, setCheckIn] = useState(initialCheckIn)
  const [checkOut, setCheckOut] = useState(initialCheckOut)
  const [guests, setGuests] = useState(initialGuests)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const filtered = useMemo(() => {
    const q = destination.trim().toLowerCase()
    if (!q) return ALL_SUGGESTIONS
    return ALL_SUGGESTIONS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.value.toLowerCase().includes(q),
    )
  }, [destination])

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (locationWrapRef.current && !locationWrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  function pickSuggestion(item: LocationSuggestion) {
    setDestination(item.title)
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true)
      return
    }
    if (!open) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1))
    } else if (e.key === 'Enter' && activeIndex >= 0 && filtered[activeIndex]) {
      e.preventDefault()
      pickSuggestion(filtered[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setOpen(false)
    const params = new URLSearchParams()
    if (destination.trim()) params.set('destination', destination.trim())
    if (checkIn) params.set('arrivee', checkIn)
    if (checkOut) params.set('depart', checkOut)
    if (establishmentType && establishmentType !== 'all') {
      params.set('type', establishmentType)
    }
    params.set('voyageurs', String(guests))
    router.push(`/recherche?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'relative z-20 rounded-[14px] bg-white shadow-[0_8px_28px_rgba(20,40,45,0.10)]',
        compact ? 'border border-[#e3e8ec] p-4 shadow-[var(--shadow-sm)]' : 'px-5 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5',
      )}
      aria-label="Rechercher un hébergement"
    >
      {!compact && title && (
        <p className="m-0 mb-3.5 text-[18px] font-bold tracking-[-0.015em] text-[#1b2226]">
          {title}
        </p>
      )}

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-[1.55fr_0.95fr_0.95fr_1fr_auto] md:items-stretch">
        {/* Destination avec dropdown plat style Kiwi.com */}
        <div ref={locationWrapRef} className="relative">
          <div
            className={cn(
              'flex h-[44px] items-center gap-2 rounded-[8px] bg-white px-3 transition-colors',
              open
                ? 'border-2 border-[#007f6b]'
                : 'border border-[#b8c4cc] hover:border-[#7f8e97]',
            )}
          >
            <label
              htmlFor="search-dest"
              className="shrink-0 text-[13px] font-medium text-[#5c6870]"
            >
              Lieu
            </label>
            <input
              id="search-dest"
              type="text"
              autoComplete="off"
              role="combobox"
              aria-expanded={open}
              aria-autocomplete="list"
              aria-controls="kiwi-location-listbox"
              value={destination}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setDestination(e.target.value)
                setOpen(true)
                setActiveIndex(-1)
              }}
              onKeyDown={handleKeyDown}
              placeholder="Abidjan, Cocody…"
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] font-semibold text-[#1b2226] placeholder:font-normal placeholder:text-[#8b98a1] focus:outline-none"
            />
            {destination && (
              <button
                type="button"
                onClick={() => {
                  setDestination('')
                  setActiveIndex(-1)
                  setOpen(true)
                }}
                className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#4a5a63] text-white transition-colors hover:bg-[#1b2226]"
                aria-label="Effacer le lieu"
              >
                <X className="h-3 w-3" strokeWidth={2.5} />
              </button>
            )}
          </div>

          {open && (
            <div
              id="kiwi-location-listbox"
              role="listbox"
              className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 max-h-[410px] w-full overflow-y-auto rounded-[12px] border border-[#e3e8ec] bg-white py-2 shadow-[0_14px_38px_rgba(20,40,45,0.16)] md:w-[360px]"
            >
              {filtered.length === 0 ? (
                <p className="m-0 px-4 py-6 text-center text-sm text-[#5c6870]">
                  Aucun lieu trouvé pour « <strong>{destination}</strong> ».
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => pickSuggestion(item)}
                      className={cn(
                        'flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors',
                        isActive ? 'bg-[#f0f7f6]' : 'hover:bg-[#f4f7f7]',
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5">
                          <SuggestionIcon kind={item.kind} />
                        </span>
                        <div className="min-w-0">
                          <p className="m-0 truncate text-[13.5px] font-bold leading-snug text-[#1b2226]">
                            {item.title}
                          </p>
                          <p className="m-0 mt-0.5 text-[12px] leading-snug text-[#5c6870]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 pt-0.5 text-[12px] font-medium text-[#5c6870]">
                        {item.typeLabel}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          )}
        </div>

        {/* Arrivée */}
        <div className="flex h-[44px] items-center gap-2 rounded-[8px] border border-[#b8c4cc] bg-white px-3 transition-colors hover:border-[#7f8e97] focus-within:border-2 focus-within:border-[#007f6b]">
          <label htmlFor="search-in" className="shrink-0 text-[13px] font-medium text-[#5c6870]">
            Arrivée
          </label>
          <input
            id="search-in"
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] font-semibold text-[#1b2226] focus:outline-none"
          />
        </div>

        {/* Départ */}
        <div className="flex h-[44px] items-center gap-2 rounded-[8px] border border-[#b8c4cc] bg-white px-3 transition-colors hover:border-[#7f8e97] focus-within:border-2 focus-within:border-[#007f6b]">
          <label htmlFor="search-out" className="shrink-0 text-[13px] font-medium text-[#5c6870]">
            Départ
          </label>
          <input
            id="search-out"
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] font-semibold text-[#1b2226] focus:outline-none"
          />
        </div>

        {/* Voyageurs */}
        <div className="flex h-[44px] items-center gap-2 rounded-[8px] border border-[#b8c4cc] bg-white px-3 transition-colors hover:border-[#7f8e97] focus-within:border-2 focus-within:border-[#007f6b]">
          <label htmlFor="search-guests" className="shrink-0 text-[13px] font-medium text-[#5c6870]">
            Voyageurs
          </label>
          <select
            id="search-guests"
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-[#1b2226] focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} voyageur{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border-0 bg-[#007f6b] px-5 text-[14px] font-bold text-white transition-colors hover:bg-[#006858] md:w-auto"
        >
          <Search className="h-4 w-4" strokeWidth={2.2} />
          Rechercher
        </button>
      </div>
    </form>
  )
}

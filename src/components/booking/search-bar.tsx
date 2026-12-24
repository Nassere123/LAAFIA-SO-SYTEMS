'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, MapPin, Search, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface SearchBarProps {
  initialDestination?: string
  initialCheckIn?: string
  initialCheckOut?: string
  initialGuests?: number
  compact?: boolean
}

export function SearchBar({
  initialDestination = '',
  initialCheckIn = '2027-01-10',
  initialCheckOut = '2027-01-12',
  initialGuests = 2,
  compact = false,
}: SearchBarProps) {
  const router = useRouter()
  const [destination, setDestination] = useState(initialDestination)
  const [checkIn, setCheckIn] = useState(initialCheckIn)
  const [checkOut, setCheckOut] = useState(initialCheckOut)
  const [guests, setGuests] = useState(initialGuests)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (destination.trim()) params.set('destination', destination.trim())
    if (checkIn) params.set('arrivee', checkIn)
    if (checkOut) params.set('depart', checkOut)
    params.set('voyageurs', String(guests))
    router.push(`/recherche?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        compact
          ? 'grid grid-cols-1 gap-3 rounded-[18px] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-sm)] md:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto] md:items-end'
          : 'grid grid-cols-1 gap-3 rounded-[20px] border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-lg)] md:grid-cols-[1.45fr_1fr_1fr_0.78fr_auto] md:items-end md:p-5'
      }
      aria-label="Rechercher un hébergement"
    >
      <div>
        <label htmlFor="search-dest" className="ds-field-label flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          Destination
        </label>
        <input
          id="search-dest"
          type="text"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Abidjan, Cocody, Grand-Bassam…"
          className="ds-input"
        />
      </div>

      <div>
        <label htmlFor="search-in" className="ds-field-label flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          Arrivée
        </label>
        <input
          id="search-in"
          type="date"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
          className="ds-input"
        />
      </div>

      <div>
        <label htmlFor="search-out" className="ds-field-label flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          Départ
        </label>
        <input
          id="search-out"
          type="date"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="ds-input"
        />
      </div>

      <div>
        <label htmlFor="search-guests" className="ds-field-label flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          Voyageurs
        </label>
        <select
          id="search-guests"
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="ds-select"
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n} voyageur{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" variant="primary" className="w-full md:w-auto">
        <Search className="h-4 w-4" />
        Rechercher
      </Button>
    </form>
  )
}

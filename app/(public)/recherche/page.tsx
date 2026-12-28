'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SearchX, SlidersHorizontal } from 'lucide-react'
import { SearchBar } from '@/components/booking/search-bar'
import { ListingCard } from '@/components/booking/listing-card'
import { EmptyState } from '@/components/ds/feedback'
import { Button } from '@/components/ds/button'
import { SHOWCASE_UNITS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

function computeNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`).getTime()
  const end = new Date(`${checkOut}T00:00:00Z`).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0
  return Math.round((end - start) / 86_400_000)
}

function SearchContent() {
  const searchParams = useSearchParams()
  const initialDest = searchParams.get('destination') ?? ''
  const initialIn = searchParams.get('arrivee') ?? '2027-01-10'
  const initialOut = searchParams.get('depart') ?? '2027-01-12'
  const initialGuests = Number(searchParams.get('voyageurs') ?? '2') || 2
  const initialEstType = searchParams.get('type') ?? 'all'

  const [estType, setEstType] = useState(initialEstType)
  const [unitType, setUnitType] = useState('all')
  const [maxPrice, setMaxPrice] = useState(120000)
  const [instantOnly, setInstantOnly] = useState(false)

  const nights = computeNights(initialIn, initialOut)

  const filteredUnits = useMemo(() => {
    const q = initialDest.trim().toLowerCase()
    return SHOWCASE_UNITS.filter((unit) => {
      if (!unit.isPublished) return false
      if (unit.capacity < initialGuests) return false
      if (unit.priceDayXof > maxPrice) return false
      if (estType !== 'all' && unit.establishmentType !== estType) return false
      if (unitType !== 'all' && unit.unitType !== unitType) return false
      if (instantOnly && unit.bookingMode !== 'instant_confirm') return false
      if (q) {
        const hay = `${unit.city} ${unit.neighborhood} ${unit.establishmentName} ${unit.name}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [initialDest, initialGuests, maxPrice, estType, unitType, instantOnly])

  const resetFilters = () => {
    setEstType('all')
    setUnitType('all')
    setMaxPrice(120000)
    setInstantOnly(false)
  }

  return (
    <div className="pub-container space-y-6">
      <div>
        <p className="eyebrow">Catalogue public</p>
        <h1 className="page-title">Rechercher un hébergement</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Filtrez par ville, quartier, capacité, type d’établissement, type de logement et budget.
        </p>
      </div>

      <SearchBar
        compact
        initialDestination={initialDest}
        initialCheckIn={initialIn}
        initialCheckOut={initialOut}
        initialGuests={initialGuests}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="ds-card h-fit space-y-5 p-5">
          <div className="flex items-center justify-between">
            <h2 className="m-0 flex items-center gap-2 text-base font-bold text-[var(--brand-navy)]">
              <SlidersHorizontal className="h-4 w-4" />
              Filtres
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[var(--text-muted)] underline hover:text-[var(--brand-navy)]"
            >
              Réinitialiser
            </button>
          </div>

          <div>
            <label htmlFor="f-est" className="ds-field-label">
              Type d’établissement
            </label>
            <select
              id="f-est"
              value={estType}
              onChange={(e) => setEstType(e.target.value)}
              className="ds-select"
            >
              <option value="all">Tous</option>
              <option value="Résidence meublée">Résidence meublée</option>
              <option value="Hôtel">Hôtel</option>
              <option value="Villa & Suites">Villa & Suites</option>
            </select>
          </div>

          <div>
            <label htmlFor="f-unit" className="ds-field-label">
              Type de logement
            </label>
            <select
              id="f-unit"
              value={unitType}
              onChange={(e) => setUnitType(e.target.value)}
              className="ds-select"
            >
              <option value="all">Tous</option>
              <option value="Chambre">Chambre</option>
              <option value="Studio">Studio</option>
              <option value="Appartement">Appartement</option>
              <option value="Suite">Suite</option>
              <option value="Villa">Villa</option>
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <label htmlFor="f-price" className="text-[var(--brand-navy)]">
                Budget max / nuit
              </label>
              <span className="tabular font-bold text-[var(--brand-navy)]">
                {formatFcfa(maxPrice)}
              </span>
            </div>
            <input
              id="f-price"
              type="range"
              min={25000}
              max={150000}
              step={5000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[var(--brand-navy)]"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[var(--brand-navy)]">
            <input
              type="checkbox"
              checked={instantOnly}
              onChange={(e) => setInstantOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--brand-navy)]"
            />
            Confirmation instantanée uniquement
          </label>
        </aside>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="m-0 text-sm font-semibold text-[var(--text-muted)]">
              <strong className="text-[var(--brand-navy)]">{filteredUnits.length}</strong>{' '}
              hébergement{filteredUnits.length > 1 ? 's' : ''} trouvé{filteredUnits.length > 1 ? 's' : ''}
              {initialDest ? ` pour « ${initialDest} »` : ''}
              {nights > 0 ? ` · ${nights} nuit${nights > 1 ? 's' : ''}` : ''}
            </p>
          </div>

          {filteredUnits.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title="Aucun hébergement ne correspond à ces critères"
              description="Élargissez le budget ou réinitialisez les filtres pour afficher l’ensemble des logements publiés."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Réinitialiser les filtres
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredUnits.map((unit) => (
                <ListingCard
                  key={unit.id}
                  unit={unit}
                  nights={nights > 0 ? nights : undefined}
                  checkIn={initialIn}
                  checkOut={initialOut}
                  guests={initialGuests}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="pub-container">
          <p className="text-sm text-[var(--text-muted)]">Chargement des résultats…</p>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  )
}

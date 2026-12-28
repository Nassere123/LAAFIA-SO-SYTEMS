'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  BedDouble,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Home,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  User,
  Users,
  X,
} from 'lucide-react'
import { Residence, Reservation, Stay, Studio, UserProfile } from '@/lib/types'
import { formatFCFA, generateReservationRef } from '@/lib/store'
import {
  CURRENCIES,
  formatConvertedPrice,
  LocaleCurrencySelectors,
  type CurrencyOption,
} from '@/components/layout/locale-currency-selectors'

interface PublicCatalogViewProps {
  residences: Residence[]
  studios: Studio[]
  stays: Stay[]
  reservations: Reservation[]
  traveler: UserProfile
  onSubmitWebReservation: (res: Reservation) => void
  onOpenTravelerSpace: () => void
  onOpenProSpace: () => void
}

interface LocationSuggestion {
  id: string
  kind: 'city' | 'area' | 'airport' | 'property'
  typeLabel: string
  title: string
  subtitle: string
  value: string
}

function toDayStart(dateStr: string): number {
  const d = new Date(dateStr)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

function getResEnd(res: Reservation): number {
  if (res.check_out_expected) return toDayStart(res.check_out_expected)
  const d = new Date(res.check_in_expected)
  d.setDate(d.getDate() + Math.max(1, res.duration_value))
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

function SuggestionIcon({ kind }: { kind: LocationSuggestion['kind'] }) {
  if (kind === 'airport') {
    return <Plane className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
  }
  if (kind === 'city' || kind === 'property') {
    return <Building2 className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
  }
  return <MapPin className="h-[18px] w-[18px] shrink-0 text-[#1b2226]" strokeWidth={1.6} />
}

const CITY_CHIPS = [
  { id: 'all', label: 'Tout' },
  { id: 'Cocody', label: 'Cocody' },
  { id: 'Marcory', label: 'Marcory' },
  { id: 'Grand-Bassam', label: 'Grand-Bassam' },
  { id: 'Abidjan', label: 'Abidjan' },
]

function EstablishmentLogo({
  id,
  name,
  type,
}: {
  id: string
  name: string
  type?: string
}) {
  if (id === 'res-01' || name.toLowerCase().includes('cocody')) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[16px] border border-[#cde5de] bg-[#e9f5f1] text-[#006b5a]">
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <path d="M12 46V26C12 18.268 18.268 12 26 12H38C45.732 12 52 18.268 52 26V46" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M22 46V28C22 23.582 25.582 20 30 20H34C38.418 20 42 23.582 42 28V46" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
          <path d="M10 49C16 45.5 22 52.5 28 49C34 45.5 40 52.5 46 49C49.5 47 52 48.2 54 49" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="30" r="4" fill="currentColor" />
        </svg>
      </div>
    )
  }

  if (id === 'res-02' || name.toLowerCase().includes('palmiers') || name.toLowerCase().includes('marcory')) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[16px] border border-[#cce3d5] bg-[#eef7f1] text-[#1d7347]">
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <path d="M32 52V24" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 25C24 22 18 17 14 11C22 11 28 15 32 23" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 25C40 22 46 17 50 11C42 11 36 15 32 23" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 28C23 27 16 30 12 35C18 36 26 34 32 28Z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 28C41 27 48 30 52 35C46 36 38 34 32 28Z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M20 52H44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    )
  }

  if (id === 'res-04' || name.toLowerCase().includes('océan') || name.toLowerCase().includes('bassam')) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[16px] border border-[#c7dfe6] bg-[#ebf4f7] text-[#0f4c5c]">
        <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
          <circle cx="32" cy="24" r="9" stroke="currentColor" strokeWidth="3" />
          <path d="M12 37C18 33 24 41 30 37C36 33 42 41 48 37C50 35.8 51.5 36.2 52 36.8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M12 45C18 41 24 49 30 45C36 41 42 49 48 45C50 43.8 51.5 44.2 52 44.8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          <path d="M18 52H46" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
        </svg>
      </div>
    )
  }

  const initials = name
    .replace(/^(Résidence|Hôtel|Villa)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('')

  return (
    <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-[16px] border border-[#cde5de] bg-[#e9f5f1] text-[#006b5a]">
      <span className="text-[20px] font-extrabold tracking-tight">{initials || 'YP'}</span>
      <span className="text-[9px] font-bold uppercase tracking-wider opacity-75">
        {type?.toLowerCase().includes('hôtel') ? 'Hôtel' : 'Résid.'}
      </span>
    </div>
  )
}

export function PublicCatalogView({
  residences,
  studios,
  stays,
  reservations,
  traveler,
  onSubmitWebReservation,
  onOpenTravelerSpace,
  onOpenProSpace,
}: PublicCatalogViewProps) {
  const [cityQuery, setCityQuery] = useState('')
  const [checkInDate, setCheckInDate] = useState('2027-01-10')
  const [checkOutDate, setCheckOutDate] = useState('2027-01-12')
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [unitsCount, setUnitsCount] = useState(1)
  const [guestsOpen, setGuestsOpen] = useState(false)
  const guests = adults + children
  const setGuests = (val: number) => {
    setAdults(Math.max(1, val))
    setChildren(0)
  }
  const [activeChip, setActiveChip] = useState('all')
  const [typeFilter, setTypeFilter] = useState('Tous')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1)
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyOption>(CURRENCIES[0])
  const [maxBudget, setMaxBudget] = useState(100000)
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default')

  const [selectedListing, setSelectedListing] = useState<{
    studio: Studio
    residence: Residence
  } | null>(null)
  const [guestName, setGuestName] = useState(traveler.name)
  const [guestPhone, setGuestPhone] = useState(traveler.phone)
  const [guestNotes, setGuestNotes] = useState('')
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [confirmedBooking, setConfirmedBooking] = useState<Reservation | null>(null)

  const locationWrapRef = useRef<HTMLDivElement>(null)
  const guestsWrapRef = useRef<HTMLDivElement>(null)
  const listingsSectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (locationWrapRef.current && !locationWrapRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
      if (guestsWrapRef.current && !guestsWrapRef.current.contains(e.target as Node)) {
        setGuestsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const approvedResidences = useMemo(
    () => residences.filter((r) => r.validation_status === 'approved'),
    [residences],
  )

  const suggestions = useMemo<LocationSuggestion[]>(() => {
    const citySet = Array.from(new Set(approvedResidences.map((r) => r.city)))
    const cityItems: LocationSuggestion[] = citySet.map((city) => ({
      id: `city-${city}`,
      kind: 'city',
      typeLabel: 'Ville',
      title: city,
      subtitle: 'Côte d’Ivoire',
      value: city,
    }))

    const areaItems: LocationSuggestion[] = Array.from(
      new Set(approvedResidences.map((r) => `${r.neighborhood}||${r.city}`)),
    ).map((entry) => {
      const [neighborhood, city] = entry.split('||')
      return {
        id: `area-${neighborhood}`,
        kind: 'area',
        typeLabel: 'Quartier',
        title: neighborhood,
        subtitle: `${city}, Côte d’Ivoire`,
        value: neighborhood,
      }
    })

    const airportItem: LocationSuggestion = {
      id: 'airport-abj',
      kind: 'airport',
      typeLabel: 'Aéroport',
      title: 'Abidjan (ABJ — Félix Houphouët-Boigny)',
      subtitle: 'Port-Bouët, Abidjan, Côte d’Ivoire',
      value: 'Marcory',
    }

    const propItems: LocationSuggestion[] = approvedResidences.map((res) => ({
      id: `prop-${res.id}`,
      kind: 'property',
      typeLabel: 'Établissement',
      title: res.name,
      subtitle: `${res.neighborhood}, ${res.city}, Côte d’Ivoire`,
      value: res.neighborhood,
    }))

    return [...cityItems, ...areaItems.slice(0, 2), airportItem, ...propItems]
  }, [approvedResidences])

  const filteredSuggestions = useMemo(() => {
    const q = cityQuery.trim().toLowerCase()
    if (!q) return suggestions
    return suggestions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.value.toLowerCase().includes(q),
    )
  }, [cityQuery, suggestions])

  const nights = Math.max(
    1,
    Math.round((toDayStart(checkOutDate) - toDayStart(checkInDate)) / (1000 * 60 * 60 * 24)),
  )

  const isStudioAvailableForDates = (studio: Studio): boolean => {
    if (studio.status === 'maintenance') return false
    const reqStart = toDayStart(checkInDate)
    const reqEnd = toDayStart(checkOutDate)
    if (reqEnd <= reqStart) return false

    const stayConflict = stays.some((s) => {
      if (s.status !== 'active') return false
      const sameStudio = s.studio_id
        ? s.studio_id === studio.id
        : s.residence_id === studio.residence_id && s.studio_number === studio.number
      if (!sameStudio) return false
      const sStart = toDayStart(s.check_in_time)
      const sEnd = toDayStart(s.check_out_expected)
      return reqStart < sEnd && sStart < reqEnd
    })
    if (stayConflict) return false

    const resConflict = reservations.some((r) => {
      if (r.status !== 'confirmed' && r.status !== 'pending') return false
      const sameStudio = r.studio_id
        ? r.studio_id === studio.id
        : r.residence_id === studio.residence_id && r.studio_number === studio.number
      if (!sameStudio) return false
      const rStart = toDayStart(r.check_in_expected)
      const rEnd = getResEnd(r)
      return reqStart < rEnd && rStart < reqEnd
    })
    return !resConflict
  }

  const publicListings = studios
    .filter((studio) => {
      if (!studio.is_published) return false
      const res = residences.find((r) => r.id === studio.residence_id)
      if (!res || res.validation_status !== 'approved') return false
      return true
    })
    .map((studio) => ({
      studio,
      residence: residences.find((r) => r.id === studio.residence_id)!,
      availableForDates: isStudioAvailableForDates(studio),
    }))

  const filteredListings = publicListings
    .filter(({ studio, residence, availableForDates }) => {
      const q = cityQuery.trim().toLowerCase()
      const chip = activeChip === 'all' ? '' : activeChip.toLowerCase()
      const hay = `${residence.city} ${residence.neighborhood} ${residence.name} ${studio.name}`.toLowerCase()
      const matchesCity = !q || hay.includes(q)
      const matchesChip = !chip || hay.includes(chip)
      const matchesCapacity = (studio.capacity || 2) >= guests
      const matchesType =
        typeFilter === 'Tous' || (residence.establishment_type || 'Résidence meublée') === typeFilter
      const matchesBudget = studio.price_day <= maxBudget
      const matchesAvail = !onlyAvailable || availableForDates

      return matchesCity && matchesChip && matchesCapacity && matchesType && matchesBudget && matchesAvail
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.studio.price_day - b.studio.price_day
      if (sortBy === 'price_desc') return b.studio.price_day - a.studio.price_day
      return 0
    })

  const residencesCount = publicListings.filter(
    (l) => (l.residence.establishment_type || 'Résidence meublée') === 'Résidence meublée',
  ).length
  const hotelsCount = publicListings.filter(
    (l) => l.residence.establishment_type === 'Hôtel',
  ).length

  function resetCatalogFilters() {
    setCityQuery('')
    setActiveChip('all')
    setTypeFilter('Tous')
    setMaxBudget(100000)
    setOnlyAvailable(false)
    setSortBy('default')
    setGuests(2)
  }

  function pickSuggestion(item: LocationSuggestion) {
    setCityQuery(item.value)
    setActiveChip('all')
    setDropdownOpen(false)
    setActiveSuggestionIdx(-1)
  }

  function handleLocationKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!dropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setDropdownOpen(true)
      return
    }
    if (!dropdownOpen) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveSuggestionIdx((prev) => (prev < filteredSuggestions.length - 1 ? prev + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveSuggestionIdx((prev) => (prev > 0 ? prev - 1 : filteredSuggestions.length - 1))
    } else if (e.key === 'Enter' && activeSuggestionIdx >= 0 && filteredSuggestions[activeSuggestionIdx]) {
      e.preventDefault()
      pickSuggestion(filteredSuggestions[activeSuggestionIdx])
    } else if (e.key === 'Escape') {
      setDropdownOpen(false)
    }
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault()
    setDropdownOpen(false)
    listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleConfirmWebBooking = (e: FormEvent) => {
    e.preventDefault()
    if (!selectedListing) return
    setBookingError(null)

    if (toDayStart(checkOutDate) <= toDayStart(checkInDate)) {
      setBookingError('La date de départ doit être postérieure à la date d’arrivée.')
      return
    }

    if (!isStudioAvailableForDates(selectedListing.studio)) {
      setBookingError(
        'Ce logement vient d’être réservé ou n’est plus disponible sur ces dates. Choisissez d’autres dates ou un autre hébergement.',
      )
      return
    }

    const { studio, residence } = selectedListing
    const isInstant = residence.booking_mode === 'instant_confirm'
    const total = studio.price_day * nights
    const holdHours = residence.pending_hold_hours || 24
    const expiresAt = new Date(Date.now() + holdHours * 3600 * 1000).toISOString()

    const newRes: Reservation = {
      id: 'res-web-' + Date.now(),
      reference_code: generateReservationRef(),
      organization_id: residence.organization_id,
      residence_id: residence.id,
      studio_id: studio.id,
      traveler_id: traveler.id,
      client_name: guestName.trim() || traveler.name,
      client_phone: guestPhone.trim() || traveler.phone,
      studio_number: studio.number,
      check_in_expected: `${checkInDate}T${residence.check_in_hour || '14:00'}:00Z`,
      check_out_expected: `${checkOutDate}T${residence.check_out_hour || '12:00'}:00Z`,
      duration_type: 'days',
      duration_value: nights,
      guests_count: guests,
      channel: 'web',
      estimated_amount: total,
      amount_paid: 0,
      expires_at: isInstant ? undefined : expiresAt,
      status: isInstant ? 'confirmed' : 'pending',
      notes:
        guestNotes.trim() ||
        `Réservation en ligne (${guests} pers., ${nights} nuit(s) × ${formatFCFA(studio.price_day)}). Paiement sur place.`,
    }

    onSubmitWebReservation(newRes)
    setConfirmedBooking(newRes)
    setSelectedListing(null)
    setGuestNotes('')
  }

  return (
    <div className="kiwi-public min-h-screen bg-white text-[#1b2226]">
      {/* Header ultra-épuré (YaPlace + devise + menu compte) */}
      <header className="sticky top-0 z-40 border-b border-[#e3e8ec] bg-white">
        <div className="mx-auto flex h-[64px] max-w-[1480px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={() => {
              resetCatalogFilters()
            }}
            className="flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0"
          >
            <span className="text-[22px] font-extrabold tracking-tight text-[#006b5a]">
              YaPlace
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <LocaleCurrencySelectors
              currency={selectedCurrency}
              onCurrencyChange={setSelectedCurrency}
            />

            <Link
              href="/connexion"
              className="rounded-[8px] border border-[#006b5a] bg-white px-3.5 py-2 text-[13px] font-bold text-[#006b5a] no-underline transition-colors hover:bg-[#e5f6f2] sm:px-4"
            >
              Se connecter
            </Link>

            <Link
              href="/inscription"
              className="rounded-[8px] bg-[#006b5a] px-3.5 py-2 text-[13px] font-bold text-white no-underline transition-colors hover:bg-[#005245] sm:px-4"
            >
              S’inscrire
            </Link>
          </div>
        </div>
      </header>

      {/* Hero plein écran photographique inspiré exactement de la capture (nouvelle photo lagune Ébrié & Plateau) */}
      <section className="relative overflow-visible bg-[#012845]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src="/images/hero-abidjan-lagoon.jpg"
            alt="Vue panoramique sur la lagune Ébrié et la skyline du Plateau à Abidjan au crépuscule"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(1, 40, 69, 0.56) 0%, rgba(0, 74, 65, 0.62) 100%)',
            }}
          />
        </div>

        <div className="relative mx-auto flex min-h-[400px] max-w-[1480px] flex-col justify-center px-5 py-16 sm:px-8 md:min-h-[460px] lg:px-10">
          <div className="max-w-none">
            <h1
              className="m-0 text-[28px] font-bold leading-[1.2] tracking-[-0.018em] text-white sm:text-[34px] md:text-[38px]"
              style={{ color: '#FFFFFF' }}
            >
              {activeChip !== 'all'
                ? `Recherchez des hébergements à ${activeChip}`
                : 'Recherchez des hébergements à Abidjan'}
            </h1>
            <p
              className="m-0 mt-2 text-[14.5px] font-normal leading-[1.45] text-white/95 sm:text-[16px]"
              style={{ color: 'rgba(255, 255, 255, 0.94)' }}
            >
              Indiquez vos dates afin de voir nos derniers tarifs et disponibilités en Côte d’Ivoire
            </p>
          </div>

          {/* Barre de recherche horizontale 4 blocs épurée (sans contour vert ni side-tab) */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative z-20 mt-8 rounded-[10px] bg-white p-2 shadow-[0_16px_42px_rgba(1,28,45,0.28)]"
            aria-label="Rechercher un hébergement"
          >
            <div className="grid grid-cols-1 gap-2 md:grid-cols-[1.4fr_1.35fr_1.1fr_auto] md:items-stretch">
              {/* Bloc 1 : Destination + Dropdown d'autocomplétion plat */}
              <div ref={locationWrapRef} className="relative">
                <div
                  className={`flex h-[64px] items-center gap-3 rounded-[6px] bg-white px-4 transition-shadow ${
                    dropdownOpen ? 'ring-2 ring-inset ring-[#012845]' : ''
                  }`}
                >
                  <BedDouble className="h-5 w-5 shrink-0 text-[#4a5a63]" strokeWidth={1.7} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="kiwi-pub-city"
                      className="block text-[12px] font-medium leading-tight text-[#5c6870]"
                    >
                      Indiquez la destination
                    </label>
                    <input
                      id="kiwi-pub-city"
                      type="text"
                      autoComplete="off"
                      role="combobox"
                      aria-expanded={dropdownOpen}
                      aria-autocomplete="list"
                      aria-controls="kiwi-pub-listbox"
                      value={cityQuery}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setCityQuery(e.target.value)
                        setActiveChip('all')
                        setDropdownOpen(true)
                        setActiveSuggestionIdx(-1)
                      }}
                      onKeyDown={handleLocationKeyDown}
                      placeholder="Abidjan"
                      className="mt-0.5 w-full border-0 bg-transparent p-0 text-[14px] font-bold leading-tight text-[#1b2226] placeholder:font-bold placeholder:text-[#1b2226] focus:outline-none"
                    />
                  </div>
                  {cityQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setCityQuery('')
                        setActiveSuggestionIdx(-1)
                        setDropdownOpen(true)
                      }}
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#4a5a63] hover:bg-[#f0f3f5] hover:text-[#1b2226]"
                      aria-label="Effacer le lieu"
                    >
                      <X className="h-4 w-4" strokeWidth={2} />
                    </button>
                  )}
                </div>

                {dropdownOpen && (
                  <div
                    id="kiwi-pub-listbox"
                    role="listbox"
                    className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[390px] w-full overflow-y-auto rounded-[10px] border border-[#e3e8ec] bg-white py-1.5 shadow-[0_14px_38px_rgba(1,28,45,0.22)] md:w-[370px]"
                  >
                    {filteredSuggestions.length === 0 ? (
                      <p className="m-0 px-4 py-6 text-center text-sm text-[#5c6870]">
                        Aucun lieu trouvé pour « <strong>{cityQuery}</strong> ».
                      </p>
                    ) : (
                      filteredSuggestions.map((item, idx) => {
                        const isActive = idx === activeSuggestionIdx
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseEnter={() => setActiveSuggestionIdx(idx)}
                            onClick={() => pickSuggestion(item)}
                            className={`flex w-full cursor-pointer items-start justify-between gap-3 border-0 px-4 py-2.5 text-left transition-colors ${
                              isActive ? 'bg-[#e5f6f2]' : 'bg-white hover:bg-[#f4f7f7]'
                            }`}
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

              {/* Bloc 2 : Dates */}
              <div className="flex h-[64px] items-center gap-3 rounded-[6px] bg-white px-4 focus-within:ring-2 focus-within:ring-inset focus-within:ring-[#012845]">
                <CalendarDays className="h-5 w-5 shrink-0 text-[#4a5a63]" strokeWidth={1.7} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[12px] font-medium leading-tight text-[#5c6870]">
                    Choisissez des dates
                  </span>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <label htmlFor="kiwi-pub-in" className="sr-only">
                      Date d’arrivée
                    </label>
                    <input
                      id="kiwi-pub-in"
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] font-bold leading-tight text-[#1b2226] focus:outline-none"
                    />
                    <span className="shrink-0 text-xs font-bold text-[#5c6870]">—</span>
                    <label htmlFor="kiwi-pub-out" className="sr-only">
                      Date de départ
                    </label>
                    <input
                      id="kiwi-pub-out"
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] font-bold leading-tight text-[#1b2226] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Bloc 3 : Hébergements & clients (popover interactif - / +) */}
              <div ref={guestsWrapRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setGuestsOpen((prev) => !prev)
                    setDropdownOpen(false)
                  }}
                  aria-expanded={guestsOpen}
                  className={`flex h-[64px] w-full cursor-pointer items-center gap-3 rounded-[6px] border-0 bg-white px-4 text-left transition-shadow ${
                    guestsOpen ? 'ring-2 ring-inset ring-[#012845]' : ''
                  }`}
                >
                  <User className="h-5 w-5 shrink-0 text-[#4a5a63]" strokeWidth={1.7} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium leading-tight text-[#5c6870]">
                      Sélectionnez le nombre d’hébergements et de clients
                    </span>
                    <span className="mt-0.5 block truncate text-[13.5px] font-bold leading-tight text-[#1b2226]">
                      {adults} adulte{adults > 1 ? 's' : ''} · {children} enfant{children > 1 ? 's' : ''} · {unitsCount} héberg.
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#4a5a63] transition-transform ${guestsOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {guestsOpen && (
                  <div
                    role="dialog"
                    aria-label="Sélectionnez le nombre d’hébergements et de clients"
                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-full min-w-[290px] rounded-[12px] border border-[#e3e8ec] bg-white p-4 shadow-[0_14px_38px_rgba(1,28,45,0.22)] md:w-[340px]"
                  >
                    <div className="space-y-3.5">
                      {[
                        { label: 'Adultes', value: adults, min: 1, max: 12, set: setAdults },
                        { label: 'Enfants', value: children, min: 0, max: 8, set: setChildren },
                        { label: 'Hébergements', value: unitsCount, min: 1, max: 6, set: setUnitsCount },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-4">
                          <span className="text-[14px] font-bold text-[#1b2226]">{row.label}</span>
                          <div className="flex items-center gap-3 rounded-[8px] border border-[#c8d1d6] px-2 py-1">
                            <button
                              type="button"
                              disabled={row.value <= row.min}
                              onClick={() => row.set((v) => Math.max(row.min, v - 1))}
                              aria-label={`Diminuer ${row.label}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent text-lg font-bold text-[#006b5a] hover:bg-[#e5f6f2] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              −
                            </button>
                            <span className="min-w-[22px] text-center text-[14px] font-extrabold text-[#1b2226] tabular-nums">
                              {row.value}
                            </span>
                            <button
                              type="button"
                              disabled={row.value >= row.max}
                              onClick={() => row.set((v) => Math.min(row.max, v + 1))}
                              aria-label={`Augmenter ${row.label}`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent text-lg font-bold text-[#006b5a] hover:bg-[#e5f6f2] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setGuestsOpen(false)}
                      className="mt-4 w-full cursor-pointer rounded-[8px] border border-[#006b5a] bg-white py-2 text-[13.5px] font-bold text-[#006b5a] transition-colors hover:bg-[#e5f6f2]"
                    >
                      Terminé
                    </button>
                  </div>
                )}
              </div>

              {/* Bloc 4 : CTA Rechercher */}
              <button
                type="submit"
                className="inline-flex h-[64px] w-full cursor-pointer items-center justify-center rounded-[6px] border-0 bg-[#006b5a] px-9 text-[16px] font-bold text-white transition-colors hover:bg-[#005245] md:w-auto"
              >
                Rechercher
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Section principale pleine largeur : Panneau de sélection à gauche + Grille ordonnée à droite */}
      <section ref={listingsSectionRef} className="mx-auto max-w-[1480px] px-5 pb-16 pt-12 sm:px-8 lg:px-10">
        {/* En-tête + Sélecteur principal Tous / Résidences meublées / Hôtels */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="m-0 text-[22px] font-bold leading-[1.25] tracking-[-0.015em] text-[#1a1a1a] sm:text-[24px]">
              Nos sélections en Côte d’Ivoire
            </h2>
            <p className="m-0 mt-1 text-[13.5px] font-normal text-[#595959]">
              {filteredListings.length} logement{filteredListings.length > 1 ? 's' : ''} affiché{filteredListings.length > 1 ? 's' : ''} · {nights} nuit{nights > 1 ? 's' : ''} · {guests} voyageur{guests > 1 ? 's' : ''}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Différencier hôtels et résidences meublées"
            className="inline-flex w-full flex-wrap gap-1.5 rounded-[12px] border border-[#e3e8ec] bg-[#f4f7f7] p-1.5 md:w-auto"
          >
            {[
              { id: 'Tous', label: 'Tous', count: publicListings.length, icon: null },
              { id: 'Résidence meublée', label: 'Résidences', count: residencesCount, icon: <Home className="h-4 w-4" /> },
              { id: 'Hôtel', label: 'Hôtels', count: hotelsCount, icon: <Building2 className="h-4 w-4" /> },
            ].map((tab) => {
              const active = typeFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[8px] border-0 px-4 py-2 text-[13.5px] font-bold transition-all md:flex-none ${
                    active
                      ? 'bg-[#006b5a] text-white shadow-[0_2px_8px_rgba(0,127,107,0.22)]'
                      : 'bg-transparent text-[#1b2226] hover:bg-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[12px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-[#e3e8ec] text-[#4a5a63]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Disposition 2 colonnes : panneau de sélection latéral + grille bien ordonnée */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
          {/* Panneau de sélection à côté des maisons */}
          <aside
            aria-label="Affiner ma sélection"
            className="space-y-5 rounded-[14px] border border-[#e3e8ec] bg-white p-5 shadow-[0_2px_12px_rgba(27,34,38,0.04)] lg:sticky lg:top-[84px]"
          >
            <div className="flex items-center justify-between border-b border-[#e3e8ec] pb-3.5">
              <h3 className="m-0 flex items-center gap-2 text-[15px] font-extrabold text-[#1b2226]">
                <SlidersHorizontal className="h-4 w-4 text-[#006b5a]" />
                Affiner ma sélection
              </h3>
              <button
                type="button"
                onClick={resetCatalogFilters}
                className="cursor-pointer border-0 bg-transparent p-0 text-[12px] font-bold text-[#006b5a] hover:underline"
              >
                Réinitialiser
              </button>
            </div>

            {/* Sélecteur Type (Hôtel vs Résidence) */}
            <div className="space-y-2">
              <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#5c6870]">
                Type d’hébergement
              </p>
              <div className="flex flex-col gap-1.5">
                {[
                  { id: 'Tous', label: 'Tous les types', count: publicListings.length, icon: null },
                  { id: 'Résidence meublée', label: 'Résidences meublées', count: residencesCount, icon: <Home className="h-4 w-4" /> },
                  { id: 'Hôtel', label: 'Hôtels', count: hotelsCount, icon: <Building2 className="h-4 w-4" /> },
                ].map((opt) => {
                  const active = typeFilter === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTypeFilter(opt.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-[9px] border px-3 py-2.5 text-left text-[13px] font-semibold transition-colors ${
                        active
                          ? 'border-[#006b5a] bg-[#e5f6f2] text-[#004f42]'
                          : 'border-[#e3e8ec] bg-white text-[#1b2226] hover:bg-[#f4f7f7]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        {opt.icon}
                        {opt.label}
                      </span>
                      <span className="text-[12px] font-bold tabular-nums opacity-75">
                        {opt.count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Ville / Quartier */}
            <div className="space-y-2 border-t border-[#e3e8ec] pt-4">
              <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#5c6870]">
                Quartier / Ville
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CITY_CHIPS.map((chip) => {
                  const active = activeChip === chip.id
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setActiveChip(chip.id)
                        if (chip.id !== 'all') setCityQuery('')
                      }}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                        active
                          ? 'border border-[#006b5a] bg-[#006b5a] text-white'
                          : 'border border-[#c8d1d6] bg-white text-[#1b2226] hover:border-[#006b5a]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Budget max / nuit */}
            <div className="space-y-2 border-t border-[#e3e8ec] pt-4">
              <div className="flex items-center justify-between text-[12.5px]">
                <label htmlFor="side-budget" className="font-bold uppercase tracking-wide text-[#5c6870]">
                  Budget max / nuit
                </label>
                <span className="font-extrabold text-[#1b2226] tabular-nums">
                  {formatFCFA(maxBudget)}
                </span>
              </div>
              <input
                id="side-budget"
                type="range"
                min={25000}
                max={100000}
                step={5000}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full cursor-pointer accent-[#006b5a]"
              />
              <div className="flex justify-between text-[12px] font-medium text-[#5c6870] tabular-nums">
                <span>25 000 FCFA</span>
                <span>100 000 FCFA</span>
              </div>
            </div>

            {/* Capacité minimale */}
            <div className="space-y-2 border-t border-[#e3e8ec] pt-4">
              <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#5c6870]">
                Capacité minimale
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setGuests(n)}
                    className={`cursor-pointer rounded-[8px] border py-1.5 text-[12.5px] font-bold transition-colors ${
                      guests === n
                        ? 'border-[#006b5a] bg-[#006b5a] text-white'
                        : 'border-[#c8d1d6] bg-white text-[#1b2226] hover:border-[#006b5a]'
                    }`}
                  >
                    {n}+
                  </button>
                ))}
              </div>
            </div>

            {/* Disponibilité */}
            <label className="flex cursor-pointer items-center gap-2.5 border-t border-[#e3e8ec] pt-4 text-[13px] font-semibold text-[#1b2226]">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-4 w-4 rounded accent-[#006b5a]"
              />
              Uniquement disponibles sur mes dates
            </label>
          </aside>

          {/* Colonne droite : barre de tri + grille propre de cartes */}
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#e3e8ec] bg-[#f7f9fa] px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-[#1b2226]">
                <span>
                  <strong className="tabular-nums">{filteredListings.length}</strong> résultat{filteredListings.length > 1 ? 's' : ''}
                </span>
                {typeFilter !== 'Tous' && (
                  <span className="rounded-full bg-[#e5f6f2] px-2.5 py-0.5 text-[12px] font-bold text-[#006b5a]">
                    {typeFilter}
                  </span>
                )}
                {activeChip !== 'all' && (
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-bold text-[#1b2226] ring-1 ring-[#c8d1d6]">
                    {activeChip}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-[13px]">
                <label htmlFor="catalog-sort" className="font-medium text-[#5c6870]">
                  Trier par :
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
                  className="cursor-pointer rounded-[8px] border border-[#c8d1d6] bg-white px-3 py-1.5 text-[13px] font-bold text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                >
                  <option value="default">Recommandés</option>
                  <option value="price_asc">Prix croissant</option>
                  <option value="price_desc">Prix décroissant</option>
                </select>
              </div>
            </div>

            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredListings.map(({ studio, residence, availableForDates }) => {
                  const coverSrc =
                    studio.photo_url || residence.cover_image || '/images/cocody-studio-01.jpg'
                  const isHotel = residence.establishment_type === 'Hôtel'
                  const detailHref = `/logements/${studio.id}?arrivee=${encodeURIComponent(checkInDate)}&depart=${encodeURIComponent(checkOutDate)}&adultes=${adults}&enfants=${children}&hebergements=${unitsCount}`
                  const previewAmenities = (studio.amenities ?? []).slice(0, 3)

                  return (
                    <article
                      key={studio.id}
                      className={`group flex h-full flex-col overflow-hidden rounded-[12px] border transition-all ${
                        availableForDates
                          ? 'border-[#e3e8ec] bg-white hover:border-[#006b5a] hover:shadow-[0_12px_30px_rgba(27,34,38,0.10)]'
                          : 'border-[#d4d9dd] bg-[#f5f6f7] opacity-85 hover:opacity-100'
                      }`}
                    >
                      <Link href={detailHref} className="relative block aspect-[4/3] w-full overflow-hidden bg-[#e8ecef] no-underline">
                        <img
                          src={coverSrc}
                          alt={studio.name}
                          className={`h-full w-full object-cover transition-transform duration-300 ${
                            availableForDates
                              ? 'group-hover:scale-[1.04]'
                              : 'grayscale opacity-55'
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[12px] font-bold shadow-sm ${
                              !availableForDates
                                ? 'bg-[#4f5961] text-white'
                                : isHotel
                                  ? 'bg-[#1b2226] text-white'
                                  : 'bg-white text-[#006b5a]'
                            }`}
                          >
                            {isHotel ? <Building2 className="h-3 w-3" /> : <Home className="h-3 w-3" />}
                            {isHotel ? 'Hôtel' : 'Résidence'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-[12px] font-bold shadow-sm ${
                              availableForDates
                                ? 'bg-[#e5f6f2] text-[#004f42]'
                                : 'bg-[#2f373d] text-white'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-none ${
                                availableForDates ? 'bg-[#006b5a]' : 'bg-[#d0d6db]'
                              }`}
                            />
                            {availableForDates ? 'Disponible' : 'Indisponible'}
                          </span>
                        </div>
                      </Link>

                      <div className="flex flex-1 flex-col p-4">
                        <p className="m-0 truncate text-[12px] font-medium text-[#595959]">
                          {residence.name}
                        </p>
                        <Link href={detailHref} className="no-underline">
                          <h3
                            className={`m-0 mt-0.5 truncate text-[16px] font-bold leading-[1.3] transition-colors group-hover:underline ${
                              availableForDates ? 'text-[#006b5a]' : 'text-[#5c6870]'
                            }`}
                          >
                            {studio.name}
                          </h3>
                        </Link>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#5c6870]">
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <MapPin
                              className={`h-3.5 w-3.5 shrink-0 ${
                                availableForDates ? 'text-[#006b5a]' : 'text-[#6c757d]'
                              }`}
                            />
                            <span className="truncate">{residence.neighborhood}, {residence.city}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#5c6870]" />
                            {studio.capacity || 2} pers.
                          </span>
                        </div>

                        {previewAmenities.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {previewAmenities.map((item) => (
                              <span
                                key={item}
                                className={`rounded-[4px] px-2 py-0.5 text-[12px] font-semibold ${
                                  availableForDates
                                    ? 'bg-[#f4f7f7] text-[#4a5a63]'
                                    : 'bg-[#e8ecef] text-[#6c757d]'
                                }`}
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#e3e7ea] pt-4">
                          <div className="leading-tight">
                            <div className="flex items-baseline gap-1">
                              <span
                                className={`text-[19px] font-bold tracking-[-0.01em] tabular-nums ${
                                  availableForDates ? 'text-[#1a1a1a]' : 'text-[#6c757d]'
                                }`}
                              >
                                {formatConvertedPrice(studio.price_day, selectedCurrency)}
                              </span>
                              <span className="text-[12px] font-normal text-[#595959]">/ nuit</span>
                            </div>
                            <p className="m-0 mt-0.5 text-[12px] font-medium text-[#5c6870] tabular-nums">
                              Total {nights} nuit{nights > 1 ? 's' : ''} : {formatConvertedPrice(studio.price_day * nights, selectedCurrency)}
                            </p>
                          </div>

                          <Link
                            href={detailHref}
                            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] px-4 py-2.5 text-[13px] font-bold no-underline transition-colors ${
                              availableForDates
                                ? 'bg-[#006b5a] text-white hover:bg-[#005245]'
                                : 'border border-[#bfc7cd] bg-[#e9edf0] text-[#4f5961] hover:bg-[#dde3e7]'
                            }`}
                          >
                            {availableForDates ? 'Réserver' : 'Indisponible'}
                          </Link>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-[14px] border border-[#e3e8ec] bg-[#f7f9fa] px-6 py-16 text-center">
                <Search size={28} className="mx-auto mb-2 text-[#5c6870]" />
                <p className="m-0 text-sm font-semibold text-[#1b2226]">
                  Aucun hébergement ne correspond à votre sélection actuelle.
                </p>
                <button
                  type="button"
                  onClick={resetCatalogFilters}
                  className="mt-3 cursor-pointer rounded-[8px] border border-[#1b2226] bg-white px-4 py-2 text-xs font-bold text-[#1b2226] hover:bg-[#f4f7f7]"
                >
                  Réinitialiser tous les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Établissements approuvés */}
      <section className="border-t border-[#e3e8ec] bg-[#f7f9fa] py-14">
        <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-10">
          <div className="mb-6">
            <h2 className="m-0 text-[24px] font-extrabold tracking-tight text-[#1b2226] sm:text-[26px]">
              Établissements approuvés
            </h2>
            <p className="m-0 mt-1 text-[14.5px] text-[#5c6870]">
              Résidences meublées et hôtels vérifiés avant ouverture à la réservation en ligne.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {approvedResidences.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  setCityQuery(res.neighborhood)
                  setActiveChip('all')
                  setTypeFilter('Tous')
                  listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="group flex cursor-pointer items-center gap-4 rounded-[14px] border border-[#e3e8ec] bg-white p-6 text-left transition-all hover:border-[#006b5a]/45 hover:shadow-[0_10px_28px_rgba(27,34,38,0.08)]"
              >
                <EstablishmentLogo
                  id={res.id}
                  name={res.name}
                  type={res.establishment_type}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[#5c6870]">
                      {res.establishment_type || 'Résidence meublée'}
                    </p>
                    <span className="shrink-0 rounded-[4px] border border-[#b8dfd3] bg-[#e5f6f2] px-2 py-0.5 text-[10.5px] font-bold text-[#004f42]">
                      Vérifié
                    </span>
                  </div>
                  <h3 className="m-0 mt-1.5 text-[16.5px] font-bold leading-snug text-[#1b2226] group-hover:text-[#006b5a]">
                    {res.name}
                  </h3>
                  <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[13px] text-[#5c6870]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#006b5a]" />
                    <span className="truncate">
                      {res.neighborhood}, {res.city}
                    </span>
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Garanties & CTA Pro (icônes intégrées en ligne avec les titres) */}
      <section className="mx-auto max-w-[1480px] px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[14px] border border-[#e3e8ec] bg-white p-7">
            <h3 className="m-0 flex items-center gap-2.5 text-[17px] font-bold text-[#1b2226]">
              <CalendarCheck className="h-5 w-5 shrink-0 text-[#006b5a]" />
              Calendrier unique
            </h3>
            <p className="m-0 mt-2.5 text-[14px] text-[#4a5a63]">
              Les réservations du site et du comptoir utilisent exactement les mêmes disponibilités.
            </p>
          </div>

          <div className="rounded-[14px] border border-[#e3e8ec] bg-white p-7">
            <h3 className="m-0 flex items-center gap-2.5 text-[17px] font-bold text-[#1b2226]">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#006b5a]" />
              Établissements contrôlés
            </h3>
            <p className="m-0 mt-2.5 text-[14px] text-[#4a5a63]">
              Chaque résidence ou hôtel est vérifié par YaPlace avant publication de ses logements.
            </p>
          </div>

          <div className="rounded-[14px] border border-[#a9dfd4] bg-[#e5f6f2] p-7">
            <h3 className="m-0 flex items-center gap-2.5 text-[17px] font-bold text-[#1b2226]">
              <Building2 className="h-5 w-5 shrink-0 text-[#004f42]" />
              Vous gérez un établissement ?
            </h3>
            <p className="m-0 mt-2.5 text-[14px] text-[#1b2226]">
              Pilotez vos logements, arrivées, caisse et ménage depuis un espace indépendant.
            </p>
            <button
              type="button"
              onClick={onOpenProSpace}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-[#006b5a] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#005245]"
            >
              Ouvrir l’espace pro
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer sobre pleine largeur */}
      <footer className="border-t border-[#e3e8ec] bg-[#f7f9fa]">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-5 py-7 text-[13px] text-[#5c6870] sm:px-8 lg:px-10">
          <div>
            <strong className="text-[15px] text-[#1b2226]">YaPlace</strong> — Plateforme
            ivoirienne d’hôtels et de résidences meublées.
          </div>
          <div>Côte d’Ivoire · Devise XOF (FCFA) · Fuseau Africa/Abidjan</div>
        </div>
      </footer>

      {/* Modal Fiche Hébergement & Réservation (100% logique V1 préservée) */}
      {selectedListing && (
        <div className="modal-backdrop" onClick={() => setSelectedListing(null)}>
          <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">
                  {selectedListing.residence.name} • {selectedListing.residence.neighborhood},{' '}
                  {selectedListing.residence.city}
                </p>
                <h3>{selectedListing.studio.name}</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedListing(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleConfirmWebBooking}>
              <div className="modal-body">
                {bookingError && <div className="form-error">{bookingError}</div>}

                <div className="modal-gallery">
                  <div className="modal-gallery-main">
                    <img
                      src={
                        selectedListing.studio.gallery?.[0] ||
                        selectedListing.studio.photo_url ||
                        '/images/cocody-studio-01.jpg'
                      }
                      alt={selectedListing.studio.name}
                    />
                  </div>
                  <div className="modal-gallery-side">
                    <div>
                      <img
                        src={selectedListing.studio.gallery?.[1] || '/images/suite-bathroom.jpg'}
                        alt="Salle d'eau et finitions"
                      />
                    </div>
                    <div>
                      <img
                        src={
                          selectedListing.studio.gallery?.[2] ||
                          selectedListing.residence.cover_image ||
                          '/images/hero-residence.jpg'
                        }
                        alt={selectedListing.residence.name}
                      />
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 10,
                    background: 'var(--surface-subtle)',
                    padding: 14,
                    borderRadius: 12,
                    marginBottom: 16,
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block' }}>Capacité & Literie</span>
                    <strong>
                      {selectedListing.studio.capacity || 2} pers. •{' '}
                      {selectedListing.studio.beds_summary || '1 lit double'}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block' }}>Horaires</span>
                    <strong>
                      Arrivée {selectedListing.residence.check_in_hour || '14:00'} • Départ{' '}
                      {selectedListing.residence.check_out_hour || '12:00'}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block' }}>Confirmation</span>
                    <strong>
                      {selectedListing.residence.booking_mode === 'instant_confirm'
                        ? 'Instantanée'
                        : `Validation réception (${selectedListing.residence.pending_hold_hours || 24}h)`}
                    </strong>
                  </div>
                </div>

                <div style={{ marginBottom: 14, fontSize: 13, color: '#1b2226' }}>
                  <strong>Conditions d’annulation :</strong>{' '}
                  {selectedListing.residence.cancellation_policy ||
                    'Annulation gratuite jusqu’à 24h avant l’arrivée.'}
                </div>

                <div
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 16,
                  }}
                >
                  <div className="receipt-line">
                    <span>
                      Séjour du {new Date(checkInDate).toLocaleDateString('fr-FR')} au{' '}
                      {new Date(checkOutDate).toLocaleDateString('fr-FR')} ({nights} nuit(s) ×{' '}
                      {formatFCFA(selectedListing.studio.price_day)})
                    </span>
                    <strong>{formatFCFA(selectedListing.studio.price_day * nights)}</strong>
                  </div>
                  <div className="receipt-line" style={{ color: 'var(--muted)', fontSize: 12 }}>
                    <span>Règlement V1</span>
                    <span>Sur place (Espèces, Wave, Orange Money, MTN, Carte)</span>
                  </div>
                </div>

                <div className="form-two">
                  <label>
                    Nom complet du voyageur *
                    <input
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Téléphone de contact *
                    <input
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      required
                    />
                  </label>
                </div>

                <label style={{ marginBottom: 0 }}>
                  Message ou heure d’arrivée estimée (optionnel)
                  <input
                    value={guestNotes}
                    onChange={(e) => setGuestNotes(e.target.value)}
                    placeholder="Ex. Arrivée vers 15h30..."
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedListing(null)}
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={!isStudioAvailableForDates(selectedListing.studio)}
                >
                  <CheckCircle2 />
                  {selectedListing.residence.booking_mode === 'instant_confirm'
                    ? 'Confirmer la réservation'
                    : 'Envoyer la demande'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmation */}
      {confirmedBooking && (
        <div className="modal-backdrop" onClick={() => setConfirmedBooking(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow" style={{ color: '#006b5a' }}>
                  Dossier {confirmedBooking.reference_code}
                </p>
                <h3>
                  {confirmedBooking.status === 'confirmed'
                    ? 'Réservation confirmée'
                    : 'Demande envoyée à la réception'}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setConfirmedBooking(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="context-callout">
                <span>
                  {confirmedBooking.status === 'confirmed'
                    ? 'Votre logement est bloqué et confirmé dans le planning de l’établissement.'
                    : 'Votre créneau est protégé en attente de validation par la réception de l’établissement.'}
                </span>
              </div>
              <div className="receipt-line">
                <span style={{ color: 'var(--muted)' }}>Logement</span>
                <strong>Studio / Chambre {confirmedBooking.studio_number}</strong>
              </div>
              <div className="receipt-line">
                <span style={{ color: 'var(--muted)' }}>Durée</span>
                <strong>{confirmedBooking.duration_value} nuit(s)</strong>
              </div>
              <div className="receipt-line">
                <span style={{ color: 'var(--muted)' }}>Montant total estimé</span>
                <strong>{formatFCFA(confirmedBooking.estimated_amount)}</strong>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmedBooking(null)}
              >
                Continuer la recherche
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setConfirmedBooking(null)
                  onOpenTravelerSpace()
                }}
              >
                Voir dans Mes réservations
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

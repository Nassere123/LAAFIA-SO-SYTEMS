'use client'

import { useState } from 'react'
import {
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
  X,
} from 'lucide-react'
import { Residence, Reservation, Stay, Studio, UserProfile } from '@/lib/types'
import { formatFCFA, generateReservationRef } from '@/lib/store'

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

const DESTINATIONS = [
  {
    name: 'Cocody',
    subtitle: 'Quartier résidentiel & lagune',
    image: '/images/res-cocody.jpg',
    query: 'Cocody',
  },
  {
    name: 'Marcory',
    subtitle: 'Calme & séjours d’affaires',
    image: '/images/res-marcory.jpg',
    query: 'Marcory',
  },
  {
    name: 'Grand-Bassam',
    subtitle: 'Océan Atlantique & charme colonial',
    image: '/images/bassam-ocean.jpg',
    query: 'Grand-Bassam',
  },
  {
    name: 'Assinie',
    subtitle: 'Villas privées & lagon turquoise',
    image: '/images/assinie-villa.jpg',
    query: 'Assinie',
  },
]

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
  const [guests, setGuests] = useState(2)
  const [maxBudget, setMaxBudget] = useState<number>(200000)
  const [typeFilter, setTypeFilter] = useState('Tous')
  const [amenityFilter, setAmenityFilter] = useState<string>('Tous')
  const [favorites, setFavorites] = useState<string[]>(['s-01', 's-301'])

  const [selectedListing, setSelectedListing] = useState<{
    studio: Studio
    residence: Residence
  } | null>(null)
  const [guestName, setGuestName] = useState(traveler.name)
  const [guestPhone, setGuestPhone] = useState(traveler.phone)
  const [guestNotes, setGuestNotes] = useState('')
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [confirmedBooking, setConfirmedBooking] = useState<Reservation | null>(null)

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const nights = Math.max(
    1,
    Math.round((toDayStart(checkOutDate) - toDayStart(checkInDate)) / (1000 * 60 * 60 * 24))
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

  const filteredListings = publicListings.filter(({ studio, residence }) => {
    const q = cityQuery.trim().toLowerCase()
    const matchesCity =
      !q ||
      residence.city.toLowerCase().includes(q) ||
      residence.neighborhood.toLowerCase().includes(q) ||
      residence.name.toLowerCase().includes(q) ||
      studio.name.toLowerCase().includes(q)

    const matchesCapacity = (studio.capacity || 2) >= guests
    const matchesBudget = studio.price_day <= maxBudget
    const matchesType =
      typeFilter === 'Tous' ||
      (residence.establishment_type || 'Résidence meublée') === typeFilter
    const allAmenities = [...(studio.amenities || []), ...(residence.amenities || [])]
    const matchesAmenity =
      amenityFilter === 'Tous' ||
      allAmenities.some((a) => a.toLowerCase().includes(amenityFilter.toLowerCase()))

    return matchesCity && matchesCapacity && matchesBudget && matchesType && matchesAmenity
  })

  const handleConfirmWebBooking = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedListing) return
    setBookingError(null)

    if (toDayStart(checkOutDate) <= toDayStart(checkInDate)) {
      setBookingError('La date de départ doit être postérieure à la date d’arrivée.')
      return
    }

    if (!isStudioAvailableForDates(selectedListing.studio)) {
      setBookingError(
        'Ce logement vient d’être réservé ou n’est plus disponible sur ces dates. Choisissez d’autres dates ou un autre hébergement.'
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

  const quickAmenities = ['Tous', 'Wifi Fibre', 'Piscine', 'Vue Mer', 'Kitchenette', 'Petit-déjeuner']

  return (
    <div className="public-shell">
      {/* Header épuré type plateforme hôtelière */}
      <header className="public-header">
        <div className="public-header-inner">
          <div className="brand-lockup">
            <img src="/logo.png" alt="Laafia So" className="sidebar-main-logo" />
            <div className="brand-text">
              <strong>Laafia So</strong>
              <span>Collection d’hôtels & résidences vérifiés</span>
            </div>
          </div>

          <div className="header-actions">
            <button type="button" className="btn-secondary" onClick={onOpenProSpace}>
              <Building2 /> Espace Établissement
            </button>
            <button type="button" className="primary-button" onClick={onOpenTravelerSpace}>
              <UsersRound /> Mes réservations
            </button>
          </div>
        </div>
      </header>

      {/* Hero plein écran avec photographie architecturale */}
      <section
        className="public-hero"
        style={{ backgroundImage: "url('/images/hero-residence.jpg')" }}
      >
        <div className="public-hero-scrim" aria-hidden="true" />
        <div className="public-hero-inner">
          <div className="public-hero-badge">
            <Sparkles size={13} color="#BDE7FF" />
            <span>Réservation directe en Côte d’Ivoire • Tarifs transparents en FCFA</span>
          </div>

          <h1>L’art de séjourner dans des adresses choisies.</h1>
          <p>
            Studios contemporains à Abidjan, villas au bord de la lagune et hôtels boutique face à
            l’océan — disponibilités synchronisées en direct avec la réception.
          </p>

          <div className="public-search-bar" role="search">
            <div className="public-search-field">
              <label htmlFor="pub-city">Destination ou résidence</label>
              <input
                id="pub-city"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Cocody, Marcory, Grand-Bassam..."
              />
            </div>

            <div className="public-search-field">
              <label htmlFor="pub-in">Arrivée</label>
              <input
                id="pub-in"
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
              />
            </div>

            <div className="public-search-field">
              <label htmlFor="pub-out">Départ</label>
              <input
                id="pub-out"
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
              />
            </div>

            <div className="public-search-field">
              <label htmlFor="pub-guests">Voyageurs</label>
              <select
                id="pub-guests"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                <option value={1}>1 pers.</option>
                <option value={2}>2 pers.</option>
                <option value={3}>3 pers.</option>
                <option value={4}>4 pers.</option>
              </select>
            </div>

            <div className="public-search-field">
              <label htmlFor="pub-budget">Budget / nuit</label>
              <select
                id="pub-budget"
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
              >
                <option value={35000}>≤ 35 000 FCFA</option>
                <option value={50000}>≤ 50 000 FCFA</option>
                <option value={80000}>≤ 80 000 FCFA</option>
                <option value={200000}>Tous budgets</option>
              </select>
            </div>

            <div className="public-search-field">
              <label htmlFor="pub-type">Type</label>
              <select
                id="pub-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="Tous">Tous types</option>
                <option value="Résidence meublée">Résidences</option>
                <option value="Hôtel">Hôtels</option>
                <option value="Villa & Suites">Villas & Suites</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <main className="public-main">
        {/* Bande Destinations phares */}
        <section className="destinations-strip">
          <div className="section-heading" style={{ marginBottom: 16 }}>
            <div>
              <p className="eyebrow">Explorer par quartier</p>
              <h2>Nos destinations phares</h2>
            </div>
            {cityQuery && (
              <button type="button" className="text-button" onClick={() => setCityQuery('')}>
                Afficher toutes les destinations
              </button>
            )}
          </div>

          <div className="destinations-grid">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.name}
                type="button"
                className="destination-card"
                onClick={() => setCityQuery(dest.query)}
              >
                <img src={dest.image} alt={dest.name} />
                <div className="destination-overlay">
                  <strong>{dest.name}</strong>
                  <small>{dest.subtitle}</small>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* En-tête résultats & filtres */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 16,
            marginBottom: 22,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <p className="eyebrow">Offres vérifiées & publiées</p>
            <h2
              className="font-display"
              style={{ margin: 0, fontSize: 26, fontWeight: 600, color: 'var(--brand-navy)' }}
            >
              {filteredListings.length} hébergement(s) sélectionné(s)
            </h2>
            <small style={{ color: 'var(--muted)', fontSize: 13 }}>
              {nights} nuit(s) • Du {new Date(checkInDate).toLocaleDateString('fr-FR')} au{' '}
              {new Date(checkOutDate).toLocaleDateString('fr-FR')} • {guests} voyageur(s)
            </small>
          </div>

          <div className="amenity-chips">
            {quickAmenities.map((am) => (
              <button
                key={am}
                type="button"
                className={`amenity-chip ${amenityFilter === am ? 'active' : ''}`}
                onClick={() => setAmenityFilter(am)}
              >
                {am}
              </button>
            ))}
          </div>
        </div>

        {/* Cartes d'hébergements photographiques */}
        {filteredListings.length > 0 ? (
          <div className="listings-grid">
            {filteredListings.map(({ studio, residence, availableForDates }) => {
              const isFav = favorites.includes(studio.id)
              const coverSrc = studio.photo_url || residence.cover_image || '/images/cocody-studio-01.jpg'
              return (
                <article key={studio.id} className="listing-card">
                  <div className="listing-cover">
                    <img src={coverSrc} alt={studio.name} />
                    <div className="listing-cover-badges">
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {studio.is_featured && (
                          <span className="gold-badge" style={{ background: 'rgba(255,255,255,0.95)' }}>
                            <Sparkles size={11} /> Coup de cœur
                          </span>
                        )}
                        <span
                          className={`status-pill ${availableForDates ? 'available' : 'cleaning'}`}
                          style={{ backdropFilter: 'blur(8px)' }}
                        >
                          {availableForDates ? 'Disponible' : 'Indisponible'}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="listing-heart-btn"
                        aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                        onClick={() => toggleFavorite(studio.id)}
                      >
                        <Heart
                          size={16}
                          fill={isFav ? '#e0244a' : 'none'}
                          color={isFav ? '#e0244a' : '#041e33'}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="listing-body">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <small style={{ color: 'var(--muted)', fontWeight: 600, fontSize: 12 }}>
                        {residence.name}
                      </small>
                      {studio.rating && (
                        <span className="listing-rating">
                          <Star /> {studio.rating.toFixed(1)}{' '}
                          <span style={{ color: 'var(--muted)', fontWeight: 400 }}>
                            ({studio.reviews_count || 12})
                          </span>
                        </span>
                      )}
                    </div>

                    <h3>{studio.name}</h3>

                    <div className="listing-meta-row">
                      <span>
                        <MapPin size={13} /> {residence.neighborhood}, {residence.city}
                      </span>
                      <span>
                        <UsersRound size={13} /> {studio.capacity || 2} pers.
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {(studio.amenities || []).slice(0, 3).map((a) => (
                        <span key={a} className="type-chip">
                          {a}
                        </span>
                      ))}
                    </div>

                    <div className="listing-footer">
                      <div className="listing-price">
                        <strong>
                          {formatFCFA(studio.price_day)}{' '}
                          <span style={{ fontSize: 12.5, fontWeight: 400, color: 'var(--muted)' }}>
                            / nuit
                          </span>
                        </strong>
                        <small>
                          Total {nights} nuit(s) : {formatFCFA(studio.price_day * nights)}
                        </small>
                      </div>
                      <button
                        type="button"
                        className={availableForDates ? 'primary-button btn-sm' : 'btn-secondary btn-sm'}
                        onClick={() => {
                          setBookingError(null)
                          setSelectedListing({ studio, residence })
                        }}
                      >
                        {availableForDates ? 'Réserver' : 'Détails'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="section-block empty-list">
            <Search size={28} style={{ margin: '0 auto 10px', color: 'var(--muted)' }} />
            <div>Aucun hébergement publié ne correspond à vos critères actuels.</div>
          </div>
        )}

        {/* Bandeau de confiance hôtelier */}
        <section className="public-trust-strip" aria-label="Garanties Laafia So">
          <div className="trust-item">
            <span className="trust-icon">
              <ShieldCheck size={20} />
            </span>
            <div>
              <strong>Établissements vérifiés</strong>
              <p>
                Chaque résidence et hôtel est contrôlé et validé avant sa première mise en ligne.
              </p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <Clock size={20} />
            </span>
            <div>
              <strong>Disponibilité partagée en direct</strong>
              <p>
                Les réservations en ligne et au comptoir utilisent exactement le même calendrier.
              </p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <BedDouble size={20} />
            </span>
            <div>
              <strong>Règlement flexible en FCFA</strong>
              <p>
                Réservez en toute transparence et réglez sur place par Wave, Orange Money, MTN ou
                espèces.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="public-footer-inner">
          <div>
            <strong style={{ color: '#ffffff', fontFamily: 'var(--font-display)', fontSize: 17 }}>
              Laafia So
            </strong>{' '}
            — Plateforme ivoirienne d’hôtels et de résidences meublées.
          </div>
          <div>Côte d’Ivoire • Devise XOF (FCFA) • Fuseau Africa/Abidjan</div>
        </div>
      </footer>

      {/* Modal Fiche Hébergement avec galerie photo 3 vues */}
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

                {/* Galerie photo multi-vues */}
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

                <div style={{ marginBottom: 14, fontSize: 13, color: 'var(--ink-secondary)' }}>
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
                <p className="eyebrow" style={{ color: 'var(--status-available-fg)' }}>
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

'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { notFound, useSearchParams } from 'next/navigation'
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Clock,
  MapPin,
  Maximize2,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/feedback'
import { SHOWCASE_UNITS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

function computeNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`).getTime()
  const end = new Date(`${checkOut}T00:00:00Z`).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1
  return Math.round((end - start) / 86_400_000)
}

export default function UnitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const unit = SHOWCASE_UNITS.find((u) => u.id === id && u.isPublished)
  if (!unit) notFound()

  const [activeImg, setActiveImg] = useState(unit.coverImage)
  const [checkIn, setCheckIn] = useState(searchParams.get('arrivee') ?? '2027-01-10')
  const [checkOut, setCheckOut] = useState(searchParams.get('depart') ?? '2027-01-12')
  const [guests, setGuests] = useState(
    Math.min(unit.capacity, Number(searchParams.get('voyageurs') ?? '2') || 2),
  )
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const nights = computeNights(checkIn, checkOut)
  const totalAmount = nights * unit.priceDayXof
  const isInstant = unit.bookingMode === 'instant_confirm'

  function handleBookingSubmit() {
    setFormError(null)
    if (checkOut <= checkIn) {
      setFormError('La date de départ doit être postérieure à la date d’arrivée.')
      return
    }
    if (!guestName.trim() || !guestPhone.trim()) {
      setFormError('Veuillez renseigner votre nom complet et votre numéro de téléphone.')
      return
    }
    const randomCode = Math.floor(100000 + Math.random() * 900000)
    setSubmittedRef(`LFS-2027-${randomCode}`)
  }

  return (
    <div className="pub-container pb-28 lg:pb-16">
      <Link
        href="/recherche"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour aux résultats
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
        {/* Colonne gauche : galerie + infos */}
        <div className="space-y-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{unit.establishmentType}</Badge>
              <Badge tone="info">{unit.unitType}</Badge>
              {isInstant ? (
                <Badge tone="success">
                  <Zap className="h-3 w-3" />
                  Confirmation instantanée
                </Badge>
              ) : (
                <Badge tone="warning">Validation manuelle par la réception</Badge>
              )}
            </div>
            <h1 className="page-title">{unit.name}</h1>
            <p className="m-0 mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)]">
              <MapPin className="h-4 w-4" />
              {unit.establishmentName} · {unit.neighborhood}, {unit.city}
            </p>
          </div>

          {/* Galerie */}
          <div className="space-y-3">
            <div className="overflow-hidden rounded-[20px] border border-[var(--border)] bg-white">
              <img
                src={activeImg}
                alt={unit.name}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            {unit.gallery.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {unit.gallery.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImg(img)}
                    className={`overflow-hidden rounded-xl border-2 p-0 transition-all ${
                      activeImg === img
                        ? 'border-[var(--brand-navy)]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Vue de ${unit.name}`}
                      className="h-16 w-24 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Caractéristiques */}
          <div className="ds-card grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--info-bg)] text-[var(--brand-navy)]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Capacité</p>
                <p className="m-0 text-sm font-bold text-[var(--brand-navy)]">
                  {unit.capacity} voyageurs max
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--info-bg)] text-[var(--brand-navy)]">
                <BedDouble className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Couchages</p>
                <p className="m-0 text-sm font-bold text-[var(--brand-navy)]">
                  {unit.bedsSummary}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--info-bg)] text-[var(--brand-navy)]">
                <Maximize2 className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-xs text-[var(--text-muted)]">Surface</p>
                <p className="m-0 text-sm font-bold text-[var(--brand-navy)]">
                  {unit.surfaceSqm} m²
                </p>
              </div>
            </div>
          </div>

          <div className="ds-card space-y-4">
            <h2 className="section-title">À propos du logement</h2>
            <p className="m-0 text-sm leading-relaxed text-[var(--text-muted)]">
              {unit.description}
            </p>

            <div className="border-t border-[var(--border)] pt-4">
              <h3 className="m-0 mb-3 text-sm font-bold text-[var(--brand-navy)]">
                Équipements inclus
              </h3>
              <div className="flex flex-wrap gap-2">
                {unit.amenities.map((amenity) => (
                  <Badge key={amenity} tone="neutral">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="ds-card space-y-3">
            <h2 className="section-title">Horaires & conditions</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5">
                <p className="m-0 flex items-center gap-1.5 text-xs font-bold text-[var(--brand-navy)]">
                  <Clock className="h-4 w-4" />
                  Arrivée / Départ (heure locale)
                </p>
                <p className="m-0 mt-1 text-sm text-[var(--text-muted)]">
                  Arrivée à partir de <strong>{unit.checkInTime}</strong> · Départ avant{' '}
                  <strong>{unit.checkOutTime}</strong>
                </p>
              </div>
              <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5">
                <p className="m-0 flex items-center gap-1.5 text-xs font-bold text-[var(--brand-navy)]">
                  <ShieldCheck className="h-4 w-4" />
                  Annulation
                </p>
                <p className="m-0 mt-1 text-sm text-[var(--text-muted)]">
                  {unit.cancellationPolicy}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Colonne droite : récapitulatif réservation sticky */}
        <aside className="lg:sticky lg:top-[84px] lg:self-start">
          <div className="ds-card space-y-4">
            <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-4">
              <div>
                <span className="tabular text-2xl font-extrabold text-[var(--brand-navy)]">
                  {formatFcfa(unit.priceDayXof)}
                </span>
                <span className="text-sm text-[var(--text-muted)]"> / nuit</span>
              </div>
              <Badge tone={isInstant ? 'success' : 'warning'}>
                {isInstant ? 'Instantané' : 'Sur demande'}
              </Badge>
            </div>

            {submittedRef ? (
              <div className="space-y-4">
                <Alert
                  tone="success"
                  title={
                    isInstant
                      ? 'Réservation confirmée (aperçu)'
                      : 'Demande transmise à la réception (aperçu)'
                  }
                >
                  Référence : <strong className="tabular">{submittedRef}</strong>
                  <br />
                  {isInstant
                    ? 'Votre créneau est bloqué dans le planning de l’établissement.'
                    : 'La réception dispose de 24 h (ou 2 h si arrivée < 48 h) pour confirmer.'}
                </Alert>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5 text-sm">
                  <p className="m-0 font-bold text-[var(--brand-navy)]">{unit.name}</p>
                  <p className="m-0 mt-1 text-[var(--text-muted)]">
                    Du {checkIn} au {checkOut} · {guests} voyageur{guests > 1 ? 's' : ''}
                  </p>
                  <p className="tabular m-0 mt-1 font-extrabold text-[var(--brand-navy)]">
                    {nights} nuit{nights > 1 ? 's' : ''} × {formatFcfa(unit.priceDayXof)} ={' '}
                    {formatFcfa(totalAmount)}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Link href="/mes-reservations" className="ds-btn ds-btn-primary w-full no-underline">
                    Voir mes réservations
                  </Link>
                  <Button variant="secondary" onClick={() => setSubmittedRef(null)}>
                    Modifier les dates
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-in" className="ds-field-label">
                      Arrivée
                    </label>
                    <input
                      id="bk-in"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-out" className="ds-field-label">
                      Départ
                    </label>
                    <input
                      id="bk-out"
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-guests" className="ds-field-label">
                    Nombre de voyageurs
                  </label>
                  <select
                    id="bk-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="ds-select"
                  >
                    {Array.from({ length: unit.capacity }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} voyageur{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3 border-t border-[var(--border)] pt-3">
                  <div>
                    <label htmlFor="bk-name" className="ds-field-label">
                      Nom complet
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Ex. Koffi Yao"
                      className="ds-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-phone" className="ds-field-label">
                      Téléphone (WhatsApp ou appel)
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+225 07 07 00 00 00"
                      className="ds-input"
                    />
                  </div>
                </div>

                {formError && <Alert tone="danger">{formError}</Alert>}

                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-muted)]">
                      {nights} nuit{nights > 1 ? 's' : ''} × {formatFcfa(unit.priceDayXof)}
                    </span>
                    <span className="tabular font-bold text-[var(--brand-navy)]">
                      {formatFcfa(totalAmount)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2.5">
                    <span className="text-sm font-bold text-[var(--brand-navy)]">Total séjour</span>
                    <span className="tabular text-lg font-extrabold text-[var(--brand-navy)]">
                      {formatFcfa(totalAmount)}
                    </span>
                  </div>
                  <p className="m-0 mt-1.5 text-[11.5px] text-[var(--text-muted)]">
                    Paiement possible sur place (Espèces, Carte, Wave, Orange Money, MTN, Moov).
                  </p>
                </div>

                <Button variant="primary" className="w-full" onClick={handleBookingSubmit}>
                  {isInstant ? 'Confirmer ma réservation' : 'Envoyer ma demande'}
                </Button>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Barre basse mobile */}
      {!submittedRef && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[var(--border)] bg-white px-4 py-3 shadow-[var(--shadow-lg)] lg:hidden">
          <div>
            <p className="tabular m-0 text-base font-extrabold text-[var(--brand-navy)]">
              {formatFcfa(totalAmount)}
            </p>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              {nights} nuit{nights > 1 ? 's' : ''} · {guests} pers.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={handleBookingSubmit}>
            {isInstant ? 'Confirmer' : 'Envoyer ma demande'}
          </Button>
        </div>
      )}
    </div>
  )
}

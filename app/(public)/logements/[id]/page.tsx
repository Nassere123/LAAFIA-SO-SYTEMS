'use client'

import { Suspense, use, useState } from 'react'
import Link from 'next/link'
import { notFound, useSearchParams } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Home,
  MapPin,
  ShieldCheck,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { computeStayNights, resolvePropertyById } from '@/lib/data/property-lookup'
import { formatFCFA } from '@/lib/store'

function PropertyDetailContent({ id }: { id: string }) {
  const searchParams = useSearchParams()
  const property = resolvePropertyById(id)
  if (!property) notFound()

  const [checkIn, setCheckIn] = useState(searchParams.get('arrivee') ?? '2027-01-10')
  const [checkOut, setCheckOut] = useState(searchParams.get('depart') ?? '2027-01-12')
  const [adults, setAdults] = useState(Number(searchParams.get('adultes') ?? '2') || 2)
  const [children, setChildren] = useState(Number(searchParams.get('enfants') ?? '0') || 0)
  const [unitsCount, setUnitsCount] = useState(Number(searchParams.get('hebergements') ?? '1') || 1)
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)

  const nights = computeStayNights(checkIn, checkOut)
  const totalAmount = nights * property.priceDay * unitsCount
  const isInstant = property.bookingMode === 'instant_confirm'

  const continueHref = `/logements/${property.id}/reserver?arrivee=${encodeURIComponent(checkIn)}&depart=${encodeURIComponent(checkOut)}&adultes=${adults}&enfants=${children}&hebergements=${unitsCount}`

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-28 pt-7 sm:px-8 lg:px-10 lg:pb-16">
      {/* Fil d'Ariane + Retour */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#5c6870]">
          <Link href="/" className="font-semibold text-[#006b5a] no-underline hover:underline">
            Accueil
          </Link>
          <span>›</span>
          <span>{property.city}</span>
          <span>›</span>
          <span>{property.neighborhood}</span>
          <span>›</span>
          <span className="font-bold text-[#1b2226]">{property.name}</span>
        </nav>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#1b2226] no-underline hover:bg-[#f4f7f7]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour au catalogue
        </Link>
      </div>

      {/* Stepper discret (style Booking.com) */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-[12px] border border-[#e3e8ec] bg-[#f7f9fa] px-4 py-3 text-[13px]">
        <span className="inline-flex items-center gap-2 font-extrabold text-[#006b5a]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#006b5a] text-xs text-white">1</span>
          Informations sur le local
        </span>
        <span className="text-[#8b98a1]">›</span>
        <span className="inline-flex items-center gap-2 font-semibold text-[#5c6870]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e3e8ec] text-xs text-[#4a5a63]">2</span>
          Vos préférences & demandes
        </span>
        <span className="text-[#8b98a1]">›</span>
        <span className="inline-flex items-center gap-2 font-semibold text-[#5c6870]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e3e8ec] text-xs text-[#4a5a63]">3</span>
          Validation
        </span>
      </div>

      {/* En-tête du local */}
      <div className="mb-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${
              property.isHotel ? 'bg-[#1b2226] text-white' : 'bg-[#e5f6f2] text-[#004f42]'
            }`}
          >
            {property.isHotel ? <Building2 className="h-3.5 w-3.5" /> : <Home className="h-3.5 w-3.5" />}
            {property.establishmentType}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-bold ${
              isInstant ? 'bg-[#e5f6f2] text-[#004f42]' : 'bg-[#fef7e2] text-[#8c5308]'
            }`}
          >
            {isInstant ? <Zap className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
            {isInstant ? 'Confirmation instantanée' : `Validation réception (${property.pendingHoldHours} h)`}
          </span>
        </div>

        <h1 className="m-0 text-[28px] font-extrabold tracking-tight text-[#1b2226] sm:text-[36px]">
          {property.name}
        </h1>
        <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[14.5px] font-medium text-[#5c6870]">
          <MapPin className="h-4 w-4 text-[#006b5a]" />
          {property.establishmentName} · {property.neighborhood}, {property.city}
        </p>
      </div>

      {/* Galerie bento multi-photos (style Airbnb / Booking) */}
      <div className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-[1.5fr_1fr]">
        <button
          type="button"
          onClick={() => setLightboxImg(property.gallery[0] || property.coverImage)}
          className="cursor-pointer overflow-hidden rounded-[16px] border border-[#e3e8ec] bg-[#f4f7f7] p-0"
        >
          <img
            src={property.gallery[0] || property.coverImage}
            alt={property.name}
            className="h-[320px] w-full object-cover transition-transform duration-300 hover:scale-[1.02] md:h-[430px]"
          />
        </button>

        <div className="grid grid-cols-2 gap-3 md:h-[430px]">
          {(property.gallery.slice(1, 5).length > 0
            ? property.gallery.slice(1, 5)
            : ['/images/suite-bathroom.jpg', '/images/res-cocody.jpg']
          ).map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setLightboxImg(img)}
              className="cursor-pointer overflow-hidden rounded-[14px] border border-[#e3e8ec] bg-[#f4f7f7] p-0"
            >
              <img
                src={img}
                alt={`Vue ${i + 2} — ${property.name}`}
                className="h-[155px] w-full object-cover transition-transform duration-300 hover:scale-[1.04] md:h-full"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Contenu principal + Carte de réservation sticky à droite */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          {/* Points clés */}
          <div className="grid grid-cols-2 gap-4 rounded-[16px] border border-[#e3e8ec] bg-white p-5 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#e5f6f2] text-[#004f42]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-[12px] text-[#5c6870]">Capacité</p>
                <p className="m-0 text-[14px] font-bold text-[#1b2226]">{property.capacity} pers. max</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#e5f6f2] text-[#004f42]">
                <BedDouble className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-[12px] text-[#5c6870]">Couchages</p>
                <p className="m-0 text-[14px] font-bold text-[#1b2226]">{property.bedsSummary}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#e5f6f2] text-[#004f42]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="m-0 text-[12px] text-[#5c6870]">Horaires</p>
                <p className="m-0 text-[14px] font-bold text-[#1b2226]">
                  {property.checkInHour} – {property.checkOutHour}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-[16px] border border-[#e3e8ec] bg-white p-6">
            <h2 className="m-0 text-[20px] font-extrabold text-[#1b2226]">À propos de ce local</h2>
            <p className="m-0 mt-3 text-[15px] leading-relaxed text-[#4a5a63]">
              {property.description}
            </p>
          </div>

          {/* Équipements inclus */}
          <div className="rounded-[16px] border border-[#e3e8ec] bg-white p-6">
            <h2 className="m-0 text-[20px] font-extrabold text-[#1b2226]">Équipements & services inclus</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2.5 rounded-[10px] border border-[#eef2f4] bg-[#f7f9fa] px-3.5 py-2.5 text-[14px] font-semibold text-[#1b2226]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#006b5a]" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Règlement & conditions */}
          <div className="rounded-[16px] border border-[#e3e8ec] bg-white p-6">
            <h2 className="m-0 text-[20px] font-extrabold text-[#1b2226]">Règlement & conditions</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[12px] bg-[#f7f9fa] p-4">
                <p className="m-0 flex items-center gap-1.5 text-[13px] font-bold text-[#1b2226]">
                  <CalendarDays className="h-4 w-4 text-[#006b5a]" />
                  Arrivée & départ
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] text-[#5c6870]">
                  Arrivée à partir de <strong>{property.checkInHour}</strong> · Départ avant{' '}
                  <strong>{property.checkOutHour}</strong> (heure d’Abidjan).
                </p>
              </div>
              <div className="rounded-[12px] bg-[#f7f9fa] p-4">
                <p className="m-0 flex items-center gap-1.5 text-[13px] font-bold text-[#1b2226]">
                  <ShieldCheck className="h-4 w-4 text-[#006b5a]" />
                  Annulation & paiement
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] text-[#5c6870]">
                  {property.cancellationPolicy} Paiement possible sur place en FCFA.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Colonne droite sticky : récapitulatif & bouton Continuer la réservation */}
        <aside className="lg:sticky lg:top-[84px] lg:self-start">
          <div className="space-y-4 rounded-[16px] border border-[#c8d1d6] bg-white p-6 shadow-[0_10px_28px_rgba(27,34,38,0.08)]">
            <div className="flex items-baseline justify-between border-b border-[#e3e8ec] pb-4">
              <div>
                <span className="text-[26px] font-extrabold tracking-tight text-[#1b2226] tabular-nums">
                  {formatFCFA(property.priceDay)}
                </span>
                <span className="text-[13.5px] font-medium text-[#5c6870]"> / nuit</span>
              </div>
              <span className="rounded-[6px] bg-[#e5f6f2] px-2.5 py-1 text-[12px] font-bold text-[#006b5a]">
                {property.isHotel ? 'Hôtel' : 'Résidence'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="dt-in" className="mb-1 block text-[12px] font-bold text-[#4a5a63]">
                  Arrivée
                </label>
                <input
                  id="dt-in"
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3 py-2 text-[13.5px] font-bold text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="dt-out" className="mb-1 block text-[12px] font-bold text-[#4a5a63]">
                  Départ
                </label>
                <input
                  id="dt-out"
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3 py-2 text-[13.5px] font-bold text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="dt-ad" className="mb-1 block text-[12px] font-bold text-[#4a5a63]">
                  Adultes
                </label>
                <select
                  id="dt-ad"
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-2 py-2 text-[13px] font-bold text-[#1b2226]"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dt-ch" className="mb-1 block text-[12px] font-bold text-[#4a5a63]">
                  Enfants
                </label>
                <select
                  id="dt-ch"
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-2 py-2 text-[13px] font-bold text-[#1b2226]"
                >
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dt-un" className="mb-1 block text-[12px] font-bold text-[#4a5a63]">
                  Héberg.
                </label>
                <select
                  id="dt-un"
                  value={unitsCount}
                  onChange={(e) => setUnitsCount(Number(e.target.value))}
                  className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-2 py-2 text-[13px] font-bold text-[#1b2226]"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Détail du calcul */}
            <div className="rounded-[12px] border border-[#e3e8ec] bg-[#f7f9fa] p-4 text-[13.5px]">
              <div className="flex justify-between gap-2 text-[#4a5a63]">
                <span>
                  {nights} nuit{nights > 1 ? 's' : ''} × {formatFCFA(property.priceDay)}
                  {unitsCount > 1 ? ` × ${unitsCount}` : ''}
                </span>
                <strong className="text-[#1b2226] tabular-nums">{formatFCFA(totalAmount)}</strong>
              </div>
              <div className="mt-2.5 flex justify-between border-t border-[#dce3e8] pt-2.5 text-[15px]">
                <strong className="text-[#1b2226]">Total estimé</strong>
                <strong className="text-[#006b5a] tabular-nums">{formatFCFA(totalAmount)}</strong>
              </div>
              <p className="m-0 mt-1.5 text-[12px] text-[#5c6870]">
                Aucun paiement en ligne requis maintenant. Règlement possible sur place.
              </p>
            </div>

            <Link
              href={continueHref}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#006b5a] px-5 py-3.5 text-[15px] font-extrabold text-white no-underline transition-colors hover:bg-[#005245]"
            >
              Continuer la réservation
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="m-0 text-center text-[12px] text-[#5c6870]">
              À l’étape suivante, vous pourrez préciser vos souhaits pour le local avant validation.
            </p>
          </div>
        </aside>
      </div>

      {/* Barre basse mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#e3e8ec] bg-white px-4 py-3 shadow-[0_-6px_24px_rgba(27,34,38,0.10)] lg:hidden">
        <div>
          <p className="m-0 text-[17px] font-extrabold text-[#1b2226] tabular-nums">
            {formatFCFA(totalAmount)}
          </p>
          <p className="m-0 text-[12px] text-[#5c6870]">
            {nights} nuit{nights > 1 ? 's' : ''} · {adults + children} pers.
          </p>
        </div>
        <Link
          href={continueHref}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#006b5a] px-4 py-2.5 text-[13.5px] font-bold text-white no-underline"
        >
          Continuer
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Lightbox galerie */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#012845]/85 p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            aria-label="Fermer la photo"
            className="absolute right-5 top-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-[#1b2226]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImg}
            alt={property.name}
            className="max-h-[88vh] max-w-[92vw] rounded-[14px] object-contain"
          />
        </div>
      )}
    </div>
  )
}

export default function UnitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-5 py-12 text-sm text-[#5c6870]">
          Chargement de la fiche du local…
        </div>
      }
    >
      <PropertyDetailContent id={id} />
    </Suspense>
  )
}

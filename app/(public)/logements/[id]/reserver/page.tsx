'use client'

import { Suspense, use, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { notFound, useSearchParams } from 'next/navigation'
import {
  ArrowLeft,
  BedDouble,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Home,
  MapPin,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react'
import { computeStayNights, resolvePropertyById } from '@/lib/data/property-lookup'
import { formatFCFA, generateReservationRef } from '@/lib/store'

const COUNTRIES = [
  'Côte d’Ivoire',
  'Sénégal',
  'Mali',
  'Burkina Faso',
  'Bénin',
  'Togo',
  'Guinée',
  'Niger',
  'Ghana',
  'Cameroun',
  'Gabon',
  'République démocratique du Congo',
  'République du Congo',
  'Maroc',
  'Tunisie',
  'Algérie',
  'Nigeria',
  'France',
  'Belgique',
  'Suisse',
  'Canada',
  'États-Unis',
  'Royaume-Uni',
  'Allemagne',
  'Espagne',
  'Italie',
  'Autre pays',
]

const DIAL_CODES = [
  { code: '+225', label: 'CI +225' },
  { code: '+221', label: 'SN +221' },
  { code: '+223', label: 'ML +223' },
  { code: '+226', label: 'BF +226' },
  { code: '+229', label: 'BJ +229' },
  { code: '+228', label: 'TG +228' },
  { code: '+233', label: 'GH +233' },
  { code: '+237', label: 'CM +237' },
  { code: '+33', label: 'FR +33' },
  { code: '+32', label: 'BE +32' },
  { code: '+41', label: 'CH +41' },
  { code: '+1', label: 'US/CA +1' },
]

const EXTRA_PREFERENCES = [
  'Arrivée anticipée',
  'Départ tardif',
  'Lit bébé / couchage d’appoint',
  'Place de parking réservée',
  'Accueil tardif ou navette',
  'Ménage supplémentaire',
]

const PAYMENT_METHODS = [
  'Espèces',
  'Wave',
  'Orange Money',
  'MTN Money',
  'Moov Money',
  'Carte bancaire',
]

function formatShortFrDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return isoDate
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(d)
}

function BookingPreferencesContent({ id }: { id: string }) {
  const searchParams = useSearchParams()
  const property = resolvePropertyById(id)
  if (!property) notFound()

  const checkIn = searchParams.get('arrivee') ?? '2027-01-10'
  const checkOut = searchParams.get('depart') ?? '2027-01-12'
  const adults = Number(searchParams.get('adultes') ?? '2') || 2
  const children = Number(searchParams.get('enfants') ?? '0') || 0
  const unitsCount = Number(searchParams.get('hebergements') ?? '1') || 1

  const nights = computeStayNights(checkIn, checkOut)
  const totalAmount = nights * property.priceDay * unitsCount
  const isInstant = property.bookingMode === 'instant_confirm'

  // Hôte principal (structure inspirée de la fiche Agoda)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [country, setCountry] = useState('Côte d’Ivoire')
  const [dialCode, setDialCode] = useState('+225')
  const [phone, setPhone] = useState('')

  // Demandes spéciales
  const [smokingPref, setSmokingPref] = useState<'non_smoker' | 'smoker'>('non_smoker')
  const [bedPref, setBedPref] = useState<'large_bed' | 'twin_beds'>('large_bed')
  const [arrivalSlot, setArrivalSlot] = useState('14:00 – 16:00')
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([])
  const [otherRequests, setOtherRequests] = useState('')
  const [showOtherTextarea, setShowOtherTextarea] = useState(false)

  // Règlement & conditions
  const [paymentMethod, setPaymentMethod] = useState('Wave')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null)

  const backHref = `/logements/${property.id}?arrivee=${encodeURIComponent(checkIn)}&depart=${encodeURIComponent(checkOut)}&adultes=${adults}&enfants=${children}&hebergements=${unitsCount}`

  function togglePreference(label: string) {
    setSelectedPrefs((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    )
  }

  function handleValidate(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!firstName.trim() || !lastName.trim()) {
      setError('Veuillez renseigner le prénom et le nom de famille de l’hôte principal.')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Veuillez renseigner une adresse e-mail valide pour recevoir la confirmation.')
      return
    }
    if (!phone.trim()) {
      setError('Veuillez renseigner votre numéro de portable.')
      return
    }
    if (!acceptedTerms) {
      setError('Veuillez accepter les conditions d’utilisation et d’annulation pour finaliser.')
      return
    }
    setConfirmedRef(generateReservationRef())
  }

  const includedPerks = [
    { label: 'Annulation selon les conditions de l’établissement', detail: property.cancellationPolicy },
    { label: 'Payez à l’établissement', detail: 'Aucun paiement par carte requis maintenant' },
    ...property.amenities.slice(0, 2).map((a) => ({ label: a, detail: 'Disponible pour ce logement' })),
  ]

  return (
    <div className="mx-auto max-w-[1380px] px-5 pb-16 pt-7 sm:px-8 lg:px-10">
      {/* Stepper 3 étapes */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-[12px] border border-[#e3e8ec] bg-[#f7f9fa] px-4 py-3 text-[13px]">
        <Link href={backHref} className="inline-flex items-center gap-2 font-semibold text-[#006b5a] no-underline hover:underline">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e5f6f2] text-xs font-extrabold text-[#006b5a]">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          Informations sur le local
        </Link>
        <span className="text-[#8b98a1]">›</span>
        <span className="inline-flex items-center gap-2 font-extrabold text-[#006b5a]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#006b5a] text-xs text-white">
            {confirmedRef ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : '2'}
          </span>
          Hôte & demandes spéciales
        </span>
        <span className="text-[#8b98a1]">›</span>
        <span className={`inline-flex items-center gap-2 ${confirmedRef ? 'font-extrabold text-[#006b5a]' : 'font-semibold text-[#5c6870]'}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${confirmedRef ? 'bg-[#006b5a] text-white' : 'bg-[#e3e8ec] text-[#4a5a63]'}`}>
            3
          </span>
          Confirmation
        </span>
      </div>

      {confirmedRef ? (
        /* ÉTAPE 3 : CONFIRMATION */
        <div className="mx-auto max-w-2xl rounded-[18px] border border-[#a9dfd4] bg-white p-8 text-center shadow-[0_12px_32px_rgba(27,34,38,0.08)]">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#e5f6f2] text-[#004f42]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-[#006b5a]">
            Référence : {confirmedRef}
          </p>
          <h1 className="m-0 mt-2 text-[28px] font-extrabold text-[#1b2226]">
            {isInstant ? 'Votre réservation est confirmée !' : 'Votre demande a bien été transmise !'}
          </h1>
          <p className="m-0 mt-2 text-[14.5px] text-[#5c6870]">
            La confirmation sera envoyée à <strong>{email}</strong>. Aucun montant n’a été débité en ligne.
          </p>

          <div className="mt-6 space-y-2.5 rounded-[14px] border border-[#e3e8ec] bg-[#f7f9fa] p-5 text-left text-[13.5px]">
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Hôte principal</span>
              <strong className="text-right text-[#1b2226]">{firstName} {lastName}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Contact</span>
              <strong className="text-right text-[#1b2226]">{dialCode} {phone} · {country}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Local</span>
              <strong className="text-right text-[#1b2226]">{property.name}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Séjour</span>
              <strong className="text-right text-[#1b2226]">
                {formatShortFrDate(checkIn)} → {formatShortFrDate(checkOut)} ({nights} nuit{nights > 1 ? 's' : ''})
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Préférences chambre</span>
              <strong className="text-right text-[#1b2226]">
                {smokingPref === 'non_smoker' ? 'Non-fumeur' : 'Fumeur'} · {bedPref === 'large_bed' ? 'Grand lit' : 'Lits jumeaux'}
              </strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Arrivée estimée</span>
              <strong className="text-right text-[#1b2226]">{arrivalSlot}</strong>
            </div>
            {selectedPrefs.length > 0 && (
              <div className="flex justify-between gap-3">
                <span className="text-[#5c6870]">Demandes spéciales</span>
                <strong className="text-right text-[#006b5a]">{selectedPrefs.join(', ')}</strong>
              </div>
            )}
            {otherRequests.trim() && (
              <div className="flex justify-between gap-3">
                <span className="text-[#5c6870]">Autres précisions</span>
                <strong className="text-right text-[#1b2226]">{otherRequests.trim()}</strong>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <span className="text-[#5c6870]">Paiement sur place</span>
              <strong className="text-right text-[#1b2226]">{paymentMethod}</strong>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#dce3e8] pt-3 text-[16px]">
              <strong className="text-[#1b2226]">Prix final à régler sur place</strong>
              <strong className="text-[#006b5a] tabular-nums">{formatFCFA(totalAmount)}</strong>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/mes-reservations"
              className="inline-flex items-center justify-center rounded-[10px] bg-[#006b5a] px-6 py-3 text-[14px] font-bold text-white no-underline hover:bg-[#005245]"
            >
              Voir mes réservations
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-[10px] border border-[#1b2226] bg-white px-6 py-3 text-[14px] font-bold text-[#1b2226] no-underline hover:bg-[#f4f7f7]"
            >
              Retour à l’accueil
            </Link>
          </div>
        </div>
      ) : (
        /* ÉTAPE 2 : FORMULAIRE COMPLET FAÇON AGODA (SANS FAUSSES ALERTES) */
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_410px] lg:items-start">
          <form onSubmit={handleValidate} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#006b5a] no-underline hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour à la fiche du local
              </Link>
              <span className="text-[12.5px] font-medium text-[#5c6870]">* Champ obligatoire</span>
            </div>

            {error && (
              <div className="rounded-[12px] border border-[#f5bdc5] bg-[#fdebed] px-4 py-3 text-[13.5px] font-semibold text-[#a32632]">
                {error}
              </div>
            )}

            {/* 1. Qui est l'hôte principal ? */}
            <section className="rounded-[14px] border border-[#e3e8ec] bg-white p-6 shadow-[0_2px_10px_rgba(27,34,38,0.03)]">
              <h1 className="m-0 text-[22px] font-extrabold text-[#1b2226]">
                Qui est l’hôte principal ?
              </h1>
              <p className="m-0 mt-1 text-[13px] text-[#5c6870]">
                Le nom doit correspondre à celui figurant sur le passeport ou la pièce d’identité
                avec photo présentée lors de l’enregistrement.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="guest-fn" className="mb-1.5 block text-[13px] font-bold text-[#1b2226]">
                    Prénom <span className="text-[#a32632]">*</span>
                  </label>
                  <input
                    id="guest-fn"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ex. Koffi"
                    className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="guest-ln" className="mb-1.5 block text-[13px] font-bold text-[#1b2226]">
                    Nom de famille <span className="text-[#a32632]">*</span>
                  </label>
                  <input
                    id="guest-ln"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Ex. Yao"
                    className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="guest-em" className="mb-1.5 block text-[13px] font-bold text-[#1b2226]">
                    E-mail <span className="text-[#a32632]">*</span>
                  </label>
                  <input
                    id="guest-em"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="koffi.yao@exemple.ci"
                    className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="guest-country" className="mb-1.5 block text-[13px] font-bold text-[#1b2226]">
                    Pays de résidence <span className="text-[#a32632]">*</span>
                  </label>
                  <select
                    id="guest-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] font-medium text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="guest-phone" className="mb-1.5 block text-[13px] font-bold text-[#1b2226]">
                    Numéro de portable <span className="text-[#a32632]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Indicatif téléphonique"
                      value={dialCode}
                      onChange={(e) => setDialCode(e.target.value)}
                      className="w-[110px] shrink-0 rounded-[8px] border border-[#c8d1d6] bg-[#f7f9fa] px-2.5 py-2.5 text-[13.5px] font-bold text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                    >
                      {DIAL_CODES.map((d) => (
                        <option key={d.code} value={d.code}>{d.label}</option>
                      ))}
                    </select>
                    <input
                      id="guest-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07 00 00 00 00"
                      className="min-w-0 flex-1 rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                    />
                  </div>
                  <p className="m-0 mt-2 text-[12px] text-[#5c6870]">
                    Veuillez vous assurer que vos coordonnées sont correctes. Nous utiliserons
                    celles-ci pour vous envoyer la confirmation de votre réservation ainsi que tout
                    rappel utile à votre arrivée.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Demandes spéciales */}
            <section className="rounded-[14px] border border-[#e3e8ec] bg-white p-6 shadow-[0_2px_10px_rgba(27,34,38,0.03)]">
              <h2 className="m-0 text-[20px] font-extrabold text-[#1b2226]">
                Demandes spéciales
              </h2>
              <p className="m-0 mt-1 text-[13px] text-[#5c6870]">
                Sous réserve de disponibilité. Nous transmettrons vos préférences à l’établissement
                après votre réservation.
              </p>

              {/* Type de chambre fumeur / non-fumeur */}
              <div className="mt-5">
                <p className="m-0 mb-2 text-[13.5px] font-bold text-[#1b2226]">
                  Quel type de {property.isHotel ? 'chambre' : 'logement'} préférez-vous ?
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    { id: 'non_smoker' as const, label: 'Chambre non-fumeur' },
                    { id: 'smoker' as const, label: 'Chambre fumeur' },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-[10px] border px-4 py-3 text-[13.5px] font-semibold transition-colors ${
                        smokingPref === opt.id
                          ? 'border-[#006b5a] bg-[#e5f6f2] text-[#004f42]'
                          : 'border-[#e3e8ec] bg-white text-[#1b2226] hover:bg-[#f7f9fa]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="smokingPref"
                        checked={smokingPref === opt.id}
                        onChange={() => setSmokingPref(opt.id)}
                        className="h-4 w-4 accent-[#006b5a]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Type de lit */}
              <div className="mt-5">
                <p className="m-0 mb-2 text-[13.5px] font-bold text-[#1b2226]">
                  Quel type de lit préférez-vous ?
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    { id: 'large_bed' as const, label: 'Je voudrais un grand lit' },
                    { id: 'twin_beds' as const, label: 'Je voudrais des lits jumeaux' },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-[10px] border px-4 py-3 text-[13.5px] font-semibold transition-colors ${
                        bedPref === opt.id
                          ? 'border-[#006b5a] bg-[#e5f6f2] text-[#004f42]'
                          : 'border-[#e3e8ec] bg-white text-[#1b2226] hover:bg-[#f7f9fa]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="bedPref"
                        checked={bedPref === opt.id}
                        onChange={() => setBedPref(opt.id)}
                        className="h-4 w-4 accent-[#006b5a]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Heure d'arrivée */}
              <div className="mt-5">
                <label htmlFor="bk-slot" className="mb-1.5 block text-[13.5px] font-bold text-[#1b2226]">
                  Heure d’arrivée estimée
                </label>
                <select
                  id="bk-slot"
                  value={arrivalSlot}
                  onChange={(e) => setArrivalSlot(e.target.value)}
                  className="w-full max-w-xs rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] font-medium text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                >
                  <option>Je ne sais pas encore</option>
                  <option>12:00 – 14:00</option>
                  <option>14:00 – 16:00</option>
                  <option>16:00 – 18:00</option>
                  <option>18:00 – 20:00</option>
                  <option>Après 20:00</option>
                </select>
              </div>

              {/* Options pratiques */}
              <div className="mt-5">
                <p className="m-0 mb-2 text-[13.5px] font-bold text-[#1b2226]">
                  Services ou besoins complémentaires
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXTRA_PREFERENCES.map((pref) => {
                    const active = selectedPrefs.includes(pref)
                    return (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => togglePreference(pref)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                          active
                            ? 'border-[#006b5a] bg-[#006b5a] text-white'
                            : 'border-[#c8d1d6] bg-white text-[#1b2226] hover:border-[#006b5a]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {pref}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Ajouter d'autres demandes spéciales */}
              <div className="mt-5 border-t border-[#eef2f4] pt-4">
                {!showOtherTextarea ? (
                  <button
                    type="button"
                    onClick={() => setShowOtherTextarea(true)}
                    className="cursor-pointer border-0 bg-transparent p-0 text-[13.5px] font-bold text-[#006b5a] hover:underline"
                  >
                    + Ajouter d’autres demandes spéciales
                  </button>
                ) : (
                  <div>
                    <label htmlFor="other-req" className="mb-1.5 block text-[13px] font-bold text-[#1b2226]">
                      Autres demandes spéciales
                    </label>
                    <textarea
                      id="other-req"
                      rows={3}
                      value={otherRequests}
                      onChange={(e) => setOtherRequests(e.target.value)}
                      placeholder="Précisez toute attente particulière pour votre local…"
                      className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1b2226] focus:border-[#006b5a] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* 3. Avantages gratuits inclus */}
            <section className="rounded-[14px] border border-[#e3e8ec] bg-white p-6 shadow-[0_2px_10px_rgba(27,34,38,0.03)]">
              <h2 className="m-0 mb-3 text-[20px] font-extrabold text-[#1b2226]">
                Avantages gratuits de {property.isHotel ? 'la chambre' : 'l’hébergement'}
              </h2>
              <ul className="m-0 list-none space-y-3 p-0">
                {includedPerks.map((perk) => (
                  <li key={perk.label} className="flex items-start justify-between gap-4 border-b border-[#eef2f4] pb-3 last:border-b-0 last:pb-0">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006b5a]" />
                      <div>
                        <p className="m-0 text-[14px] font-bold text-[#1b2226]">{perk.label}</p>
                        <p className="m-0 text-[12px] text-[#5c6870]">{perk.detail}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[6px] bg-[#e5f6f2] px-2.5 py-0.5 text-[12px] font-extrabold text-[#005245]">
                      INCLUS
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 4. Mode de règlement sur place + Bouton final */}
            <section className="rounded-[14px] border border-[#c8d1d6] bg-white p-6 shadow-[0_4px_16px_rgba(27,34,38,0.05)]">
              <h2 className="m-0 mb-1 flex items-center gap-2 text-[18px] font-extrabold text-[#1b2226]">
                <Wallet className="h-5 w-5 text-[#006b5a]" />
                Paiement à l’établissement (mode souhaité)
              </h2>
              <p className="m-0 mb-3.5 text-[13px] text-[#5c6870]">
                Pas besoin de carte de crédit ou de paiement en ligne pour réserver.
              </p>
              <div className="mb-5 flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`cursor-pointer rounded-[8px] border px-3.5 py-2 text-[13px] font-bold transition-colors ${
                      paymentMethod === m
                        ? 'border-[#006b5a] bg-[#006b5a] text-white'
                        : 'border-[#c8d1d6] bg-white text-[#1b2226] hover:border-[#006b5a]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <label className="mb-5 flex cursor-pointer items-start gap-2.5 rounded-[10px] bg-[#f7f9fa] p-3.5 text-[12.5px] text-[#4a5a63]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#006b5a]"
                />
                <span>
                  En poursuivant, j’accepte les conditions d’utilisation de <strong>YaPlace</strong>{' '}
                  et les conditions d’annulation de l’établissement :{' '}
                  <strong className="text-[#1b2226]">{property.cancellationPolicy}</strong>
                </span>
              </label>

              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 bg-[#006b5a] px-6 py-4 text-[16px] font-extrabold uppercase tracking-wide text-white transition-colors hover:bg-[#005245]"
              >
                {isInstant ? 'RÉSERVER MAINTENANT' : 'ENVOYER MA DEMANDE'}
              </button>
              <p className="m-0 mt-2.5 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#006b5a]">
                <CreditCard className="h-4 w-4" />
                Pas besoin de carte bancaire ou de paiement pour réserver
              </p>
            </section>
          </form>

          {/* COLONNE DROITE STICKY — RÉCAPITULATIF COMPLET FAÇON AGODA */}
          <aside className="space-y-4 lg:sticky lg:top-[84px]">
            {/* Dates */}
            <div className="rounded-[14px] border border-[#e3e8ec] bg-white p-4 shadow-[0_2px_10px_rgba(27,34,38,0.03)]">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div>
                  <p className="m-0 text-[12px] font-semibold uppercase text-[#5c6870]">Arrivée</p>
                  <p className="m-0 mt-0.5 text-[14.5px] font-extrabold text-[#1b2226]">
                    {formatShortFrDate(checkIn)}
                  </p>
                  <p className="m-0 text-[12px] text-[#5c6870]">À partir de {property.checkInHour}</p>
                </div>
                <div className="flex flex-col items-center rounded-[10px] bg-[#e5f6f2] px-3 py-1.5 text-[#005245]">
                  <span className="text-[16px] font-extrabold leading-none tabular-nums">{nights}</span>
                  <span className="text-[12px] font-bold">nuit{nights > 1 ? 's' : ''}</span>
                </div>
                <div className="text-right">
                  <p className="m-0 text-[12px] font-semibold uppercase text-[#5c6870]">Départ</p>
                  <p className="m-0 mt-0.5 text-[14.5px] font-extrabold text-[#1b2226]">
                    {formatShortFrDate(checkOut)}
                  </p>
                  <p className="m-0 text-[12px] text-[#5c6870]">Avant {property.checkOutHour}</p>
                </div>
              </div>
            </div>

            {/* Détails du local */}
            <div className="overflow-hidden rounded-[14px] border border-[#e3e8ec] bg-white shadow-[0_2px_10px_rgba(27,34,38,0.03)]">
              <div className="flex gap-3.5 p-4">
                <img
                  src={property.coverImage}
                  alt={property.name}
                  className="h-24 w-24 shrink-0 rounded-[10px] object-cover"
                />
                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-bold ${
                      property.isHotel ? 'bg-[#1b2226] text-white' : 'bg-[#e5f6f2] text-[#004f42]'
                    }`}
                  >
                    {property.isHotel ? <Building2 className="h-3 w-3" /> : <Home className="h-3 w-3" />}
                    {property.establishmentType}
                  </span>
                  <h3 className="m-0 mt-1.5 text-[15px] font-extrabold leading-snug text-[#1b2226]">
                    {property.establishmentName}
                  </h3>
                  <p className="m-0 mt-0.5 flex items-center gap-1 text-[12px] text-[#5c6870]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#006b5a]" />
                    <span className="truncate">{property.neighborhood}, {property.city}</span>
                  </p>
                </div>
              </div>

              <div className="border-t border-[#eef2f4] bg-[#f7f9fa] px-4 py-3 text-[13px]">
                <p className="m-0 font-extrabold text-[#1b2226]">
                  {unitsCount} × {property.name}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[#5c6870]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    Max : {property.capacity} pers. ({adults} ad. · {children} enf.)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5" />
                    {property.bedsSummary}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#eef2f4] px-4 py-3">
                <p className="m-0 mb-2 text-[12px] font-bold uppercase tracking-wide text-[#5c6870]">
                  Équipements inclus
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {property.amenities.slice(0, 6).map((a) => (
                    <span key={a} className="rounded-[6px] bg-[#f4f7f7] px-2 py-0.5 text-[12px] font-semibold text-[#4a5a63]">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Frise d'annulation sobre */}
            <div className="rounded-[14px] border border-[#e3e8ec] bg-white p-4">
              <p className="m-0 flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#1b2226]">
                <ShieldCheck className="h-4 w-4 text-[#006b5a]" />
                Conditions d’annulation
              </p>
              <p className="m-0 mt-1.5 text-[12.5px] text-[#5c6870]">
                {property.cancellationPolicy}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[12px] font-bold">
                <span className="flex-1 rounded-full bg-[#006b5a] px-2.5 py-1 text-center text-white">
                  Aujourd’hui
                </span>
                <span className="flex-1 rounded-full bg-[#e5f6f2] px-2.5 py-1 text-center text-[#005245]">
                  24 h avant
                </span>
                <span className="flex-1 rounded-full bg-[#e3e8ec] px-2.5 py-1 text-center text-[#4a5a63]">
                  Arrivée
                </span>
              </div>
            </div>

            {/* Détail du prix */}
            <div className="rounded-[14px] border border-[#e3e8ec] bg-white p-5 shadow-[0_2px_10px_rgba(27,34,38,0.03)]">
              <div className="space-y-2.5 text-[13.5px]">
                <div className="flex justify-between gap-2 text-[#4a5a63]">
                  <span>
                    Prix du local ({unitsCount} × {nights} nuit{nights > 1 ? 's' : ''})
                  </span>
                  <strong className="text-[#1b2226] tabular-nums">{formatFCFA(totalAmount)}</strong>
                </div>
                <div className="flex justify-between gap-2 text-[#4a5a63]">
                  <span>Frais de réservation YaPlace</span>
                  <strong className="text-[#006b5a]">GRATUIT</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-t border-[#e3e8ec] pt-3">
                  <span className="text-[16px] font-extrabold text-[#1b2226]">Prix final</span>
                  <span className="text-[22px] font-extrabold text-[#006b5a] tabular-nums">
                    {formatFCFA(totalAmount)}
                  </span>
                </div>
              </div>
              <p className="m-0 mt-2.5 text-[12px] text-[#5c6870]">
                Payez directement l’établissement <strong>{property.establishmentName}</strong> en
                FCFA sur place.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

export default function BookingPreferencesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1380px] px-5 py-12 text-sm text-[#5c6870]">
          Chargement du formulaire de réservation…
        </div>
      }
    >
      <BookingPreferencesContent id={id} />
    </Suspense>
  )
}

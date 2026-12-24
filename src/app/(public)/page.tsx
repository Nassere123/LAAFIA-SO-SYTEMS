import Link from 'next/link'
import { ArrowRight, Building2, CalendarCheck, MapPin, ShieldCheck } from 'lucide-react'
import { SearchBar } from '@/components/booking/search-bar'
import { ListingCard } from '@/components/booking/listing-card'
import { Badge } from '@/components/ui/badge'
import {
  SHOWCASE_ESTABLISHMENTS,
  SHOWCASE_UNITS,
} from '@/lib/data/showcase-data'

export default function HomePage() {
  const publishedUnits = SHOWCASE_UNITS.filter((u) => u.isPublished)
  const approvedEstablishments = SHOWCASE_ESTABLISHMENTS.filter(
    (e) => e.validationStatus === 'approved',
  )

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[var(--brand-navy)]">
        <div className="absolute inset-0">
          <img
            src="/images/hero-abidjan.jpg"
            alt="Résidence hôtelière moderne à Abidjan"
            className="h-full w-full object-cover opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(1,40,69,0.58) 0%, rgba(1,40,69,0.84) 100%)',
            }}
          />
        </div>

        <div className="relative mx-auto max-w-[1360px] px-4 pb-16 pt-14 sm:px-6 md:pb-24 md:pt-20">
          <div className="max-w-2xl">
            <Badge tone="info" className="mb-4 border-white/25 bg-white/15 text-white">
              Côte d’Ivoire · Réservation directe sans intermédiaire
            </Badge>
            <h1 className="m-0 text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-white sm:text-5xl">
              Où souhaitez-vous séjourner ?
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
              Réservez des résidences meublées, studios et hôtels vérifiés à Abidjan et
              Grand-Bassam. Disponibilités partagées en direct avec chaque réception.
            </p>
          </div>

          <div className="mt-8 md:mt-10">
            <SearchBar />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {['Cocody', 'Marcory', 'Grand-Bassam'].map((zone) => (
              <Link
                key={zone}
                href={`/recherche?destination=${encodeURIComponent(zone)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white no-underline backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <MapPin className="h-3.5 w-3.5" />
                {zone}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HÉBERGEMENTS DISPONIBLES */}
      <section className="pub-container">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Sélection vérifiée</p>
            <h2 className="page-title">Hébergements publiés</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Uniquement des logements publiés dans des établissements approuvés et actifs.
            </p>
          </div>
          <Link href="/recherche" className="ds-btn ds-btn-secondary ds-btn-sm no-underline">
            Voir tout le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {publishedUnits.map((unit) => (
            <ListingCard
              key={unit.id}
              unit={unit}
              checkIn="2027-01-10"
              checkOut="2027-01-12"
              guests={2}
            />
          ))}
        </div>
      </section>

      {/* ÉTABLISSEMENTS */}
      <section className="border-y border-[var(--border)] bg-white py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <div className="mb-6">
            <p className="eyebrow">Adresses partenaires</p>
            <h2 className="page-title">Établissements approuvés</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {approvedEstablishments.map((est) => (
              <Link
                key={est.id}
                href={`/recherche?destination=${encodeURIComponent(est.neighborhood)}`}
                className="group overflow-hidden rounded-[18px] border border-[var(--border)] bg-white no-underline shadow-[var(--shadow-sm)] transition-all hover:border-[var(--brand-pastel)] hover:shadow-[var(--shadow-md)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-subtle)]">
                  <img
                    src={est.coverImage}
                    alt={est.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <Badge tone="neutral">{est.establishmentType}</Badge>
                  <h3 className="m-0 mt-2.5 text-lg font-extrabold text-[var(--brand-navy)]">
                    {est.name}
                  </h3>
                  <p className="m-0 mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                    <MapPin className="h-3.5 w-3.5" />
                    {est.neighborhood}, {est.city}
                  </p>
                  <p className="mt-2.5 line-clamp-2 text-sm text-[var(--text-muted)]">
                    {est.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* GARANTIES & ESPACE PRO */}
      <section className="pub-container">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="ds-card">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--info-bg)] text-[var(--brand-navy)]">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h3 className="section-title">Calendrier unique</h3>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Chaque réservation web arrive immédiatement dans le planning de la réception,
              sans ressaisie ni risque de double attribution.
            </p>
          </div>
          <div className="ds-card">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--success-bg)] text-[var(--success)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="section-title">Établissements contrôlés</h3>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Chaque résidence ou hôtel est vérifié par l’équipe ODACE avant la publication de
              ses logements en ligne.
            </p>
          </div>
          <div className="ds-card" style={{ background: 'var(--gradient-kpi)', borderColor: '#93b8fd' }}>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[var(--brand-navy)]">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="section-title">Vous gérez un établissement ?</h3>
            <p className="mt-1.5 text-sm text-[#012845]/85">
              Pilotez vos logements, arrivées, caisse, ménage et réservations directes depuis un
              espace indépendant.
            </p>
            <Link
              href="/pro/tableau-de-bord"
              className="ds-btn ds-btn-primary ds-btn-sm mt-4 no-underline"
            >
              Découvrir l’espace pro
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

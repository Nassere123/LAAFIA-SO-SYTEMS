'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { brandConfig } from '@/config/brand'
import { cn } from '@/lib/utils'

export function PublicHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { href: '/recherche', label: 'Explorer' },
    { href: '/mes-reservations', label: 'Mes réservations' },
    { href: '/pro/tableau-de-bord', label: 'Espace pro' },
  ]

  return (
    <header className="pub-header">
      <div className="pub-header-inner">
        <Link href="/" className="flex items-center gap-3 text-decoration-none no-underline">
          <img
            src={brandConfig.logoPath}
            alt={brandConfig.name}
            className="h-10 w-10 rounded-xl border border-[var(--border)] bg-white object-contain p-1"
          />
          <div>
            <span className="block text-base font-extrabold leading-none tracking-tight text-[var(--brand-navy)]">
              {brandConfig.name}
            </span>
            <span className="mt-0.5 block text-[11px] font-medium text-[var(--text-muted)]">
              {brandConfig.country}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Navigation principale">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + '/')
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-xl px-3.5 py-2 text-sm font-semibold no-underline transition-colors',
                  active
                    ? 'bg-[var(--info-bg)] text-[var(--brand-navy)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--brand-navy)]',
                )}
              >
                {link.label}
              </Link>
            )
          })}
          <Link href="/connexion" className="ds-btn ds-btn-secondary ds-btn-sm ml-1 no-underline">
            Se connecter
          </Link>
          <Link
            href="/pro/etablissements/nouveau"
            className="ds-btn ds-btn-primary ds-btn-sm no-underline"
          >
            Inscrire mon établissement
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--brand-navy)] md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-[var(--border)] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[var(--brand-navy)] no-underline hover:bg-[var(--surface-subtle)]"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[var(--border)] pt-3">
              <Link
                href="/connexion"
                onClick={() => setMenuOpen(false)}
                className="ds-btn ds-btn-secondary w-full no-underline"
              >
                Se connecter
              </Link>
              <Link
                href="/pro/etablissements/nouveau"
                onClick={() => setMenuOpen(false)}
                className="ds-btn ds-btn-primary w-full no-underline"
              >
                Inscrire mon établissement
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-white">
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-6 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={brandConfig.logoPath}
              alt={brandConfig.name}
              className="h-10 w-10 rounded-xl border border-[var(--border)] object-contain p-1"
            />
            <div>
              <p className="m-0 text-base font-extrabold text-[var(--brand-navy)]">
                {brandConfig.name}
              </p>
              <p className="m-0 text-xs text-[var(--text-muted)]">
                {brandConfig.tagline} — {brandConfig.country}
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm text-[var(--text-muted)]">
            Plateforme de réservation directe et de gestion hôtelière pour les résidences
            meublées, hôtels indépendants et villas en Côte d’Ivoire. Tarifs affichés en FCFA,
            fuseau Africa/Abidjan.
          </p>
        </div>

        <div>
          <h3 className="m-0 mb-3 text-sm font-bold text-[var(--brand-navy)]">Voyageurs</h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            <li>
              <Link href="/recherche" className="text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
                Rechercher un hébergement
              </Link>
            </li>
            <li>
              <Link href="/mes-reservations" className="text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
                Mes réservations
              </Link>
            </li>
            <li>
              <Link href="/connexion" className="text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
                Se connecter
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="m-0 mb-3 text-sm font-bold text-[var(--brand-navy)]">Établissements</h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            <li>
              <Link href="/pro/tableau-de-bord" className="text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
                Espace professionnel
              </Link>
            </li>
            <li>
              <Link href="/pro/etablissements/nouveau" className="text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
                Inscrire mon établissement
              </Link>
            </li>
            <li>
              <Link href="/plateforme" className="text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
                Administration ODACE
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--surface-subtle)]/60">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-6 py-4 text-xs text-[var(--text-muted)]">
          <span>© 2026 {brandConfig.name} · Tous droits réservés.</span>
          <div className="flex items-center gap-4">
            <Link href="/dev/design-system" className="font-semibold text-[var(--brand-navy)] no-underline hover:underline">
              Galerie Design System (dev)
            </Link>
            <span>Devise : FCFA · Heure locale 24 h</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

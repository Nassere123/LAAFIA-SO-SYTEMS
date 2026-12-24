'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  BedDouble,
  Bell,
  Building2,
  CalendarCheck,
  CalendarRange,
  DoorOpen,
  KeyRound,
  LayoutDashboard,
  Menu,
  Receipt,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react'
import { brandConfig } from '@/config/brand'
import { navGroupLabels, proNavigationItems, type NavItemConfig } from '@/config/navigation'
import { SHOWCASE_ESTABLISHMENTS } from '@/lib/data/showcase-data'
import { cn } from '@/lib/utils'

const iconMap: Record<NavItemConfig['icon'], ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-[18px] w-[18px] shrink-0" />,
  CalendarRange: <CalendarRange className="h-[18px] w-[18px] shrink-0" />,
  Building2: <Building2 className="h-[18px] w-[18px] shrink-0" />,
  BedDouble: <BedDouble className="h-[18px] w-[18px] shrink-0" />,
  CalendarCheck: <CalendarCheck className="h-[18px] w-[18px] shrink-0" />,
  DoorOpen: <DoorOpen className="h-[18px] w-[18px] shrink-0" />,
  KeyRound: <KeyRound className="h-[18px] w-[18px] shrink-0" />,
  Users: <Users className="h-[18px] w-[18px] shrink-0" />,
  UserCheck: <UserCheck className="h-[18px] w-[18px] shrink-0" />,
  Sparkles: <Sparkles className="h-[18px] w-[18px] shrink-0" />,
  Wrench: <Wrench className="h-[18px] w-[18px] shrink-0" />,
  Wallet: <Wallet className="h-[18px] w-[18px] shrink-0" />,
  Receipt: <Receipt className="h-[18px] w-[18px] shrink-0" />,
  BarChart3: <BarChart3 className="h-[18px] w-[18px] shrink-0" />,
  ShieldCheck: <ShieldCheck className="h-[18px] w-[18px] shrink-0" />,
  Settings: <Settings className="h-[18px] w-[18px] shrink-0" />,
}

const groups: Array<NavItemConfig['group']> = [
  'exploitation',
  'operations',
  'finance',
  'administration',
]

export function ProShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedSite, setSelectedSite] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const authorizedSites = SHOWCASE_ESTABLISHMENTS.filter(
    (e) => e.organizationName === 'Résidences Groupe A' && e.validationStatus === 'approved',
  )

  return (
    <div className="pro-shell">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#012845]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={cn('pro-sidebar', sidebarOpen && 'open')} aria-label="Menu professionnel">
        <div className="pro-sidebar-brand justify-between">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <img
              src={brandConfig.logoPath}
              alt={brandConfig.name}
              className="pro-sidebar-logo"
            />
            <div>
              <span className="block text-base font-extrabold leading-none text-[var(--brand-navy)]">
                {brandConfig.name}
              </span>
              <span className="mt-1 block text-[11px] font-semibold text-[#012845]/70">
                Espace professionnel
              </span>
            </div>
          </Link>
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/60 text-[var(--brand-navy)] lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer la navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1">
          {groups.map((group) => {
            const items = proNavigationItems.filter((item) => item.group === group)
            return (
              <div key={group} className="pro-nav-group">
                <p className="pro-nav-label">{navGroupLabels[group]}</p>
                {items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/pro/tableau-de-bord' && pathname.startsWith(item.href + '/'))
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn('pro-nav-link', isActive && 'active')}
                    >
                      {iconMap[item.icon]}
                      <span className="truncate">{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            )
          })}
        </nav>

        <div className="mt-4 rounded-2xl bg-white/65 p-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--brand-navy)]">
            <Shield className="h-4 w-4 shrink-0" />
            <span>Mode aperçu local</span>
          </div>
          <p className="mt-1 text-[11.5px] leading-snug text-[#012845]/75">
            Données de présentation fictives. Les migrations SQL restent prêtes pour le raccordement Supabase.
          </p>
          <Link
            href="/plateforme"
            className="mt-2 inline-flex text-xs font-bold text-[var(--brand-navy)] underline"
          >
            Ouvrir l’admin ODACE
          </Link>
        </div>
      </aside>

      <div className="pro-main">
        <header className="pro-topbar">
          <div className="pro-topbar-inner">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--brand-navy)] lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex min-w-0 items-center gap-2">
                <label htmlFor="pro-site-selector" className="sr-only">
                  Établissement actif
                </label>
                <select
                  id="pro-site-selector"
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  className="ds-select h-10 min-h-[40px] max-w-[270px] bg-[var(--surface-subtle)] font-semibold"
                >
                  <option value="all">Tous les sites autorisés ({authorizedSites.length})</option>
                  {authorizedSites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative hidden max-w-xs flex-1 md:block">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un dossier, client..."
                  className="ds-input h-10 min-h-[40px] pl-9"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Link
                href="/"
                className="hidden rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs font-bold text-[var(--brand-navy)] no-underline hover:bg-[var(--surface-subtle)] sm:inline-flex"
              >
                Voir le site public
              </Link>
              <Link
                href="/pro/reservations"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--brand-navy)] hover:bg-[var(--surface-subtle)]"
                aria-label="Notifications de réservations"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--danger)]" />
              </Link>
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 py-1 pl-1 pr-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--brand-navy)] text-xs font-extrabold text-white">
                  RA
                </div>
                <div className="hidden leading-tight sm:block">
                  <p className="m-0 text-xs font-bold text-[var(--brand-navy)]">Résidences Groupe A</p>
                  <p className="m-0 text-[11px] text-[var(--text-muted)]">Propriétaire</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="pro-container">{children}</main>
      </div>
    </div>
  )
}

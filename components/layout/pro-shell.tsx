'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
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
  Moon,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react'
import { brandConfig } from '@/config/brand'
import { navGroupLabels, proNavigationItems, type NavItemConfig } from '@/config/navigation'
import { SHOWCASE_ESTABLISHMENTS } from '@/lib/data/showcase-data'
import { FernlyAvatar } from '@/components/ui/fernly-primitives'
import { cn } from '@/lib/utils'

const iconMap: Record<NavItemConfig['icon'], ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  CalendarRange: <CalendarRange className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Building2: <Building2 className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  BedDouble: <BedDouble className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  CalendarCheck: <CalendarCheck className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  DoorOpen: <DoorOpen className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  KeyRound: <KeyRound className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Users: <Users className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  UserCheck: <UserCheck className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Sparkles: <Sparkles className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Wrench: <Wrench className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Wallet: <Wallet className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Receipt: <Receipt className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  BarChart3: <BarChart3 className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  ShieldCheck: <ShieldCheck className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
  Settings: <Settings className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} />,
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
  const [dark, setDark] = useState(false)

  const authorizedSites = SHOWCASE_ESTABLISHMENTS.filter(
    (e) => e.organizationName === 'Résidences Groupe A' && e.validationStatus === 'approved',
  )

  return (
    <div
      className={cn('fy-shell min-h-dvh w-full', dark && 'fy-dark')}
      style={{ '--fy-a': '#1d7347' } as CSSProperties}
    >
      <div className="flex min-h-dvh w-full gap-3 p-2.5 sm:gap-[14px] sm:p-[14px] lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/45 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar flottante verte Fernly (21st) */}
        <aside
          className={cn(
            'fy-scroll fixed inset-y-2.5 left-2.5 z-50 flex w-[256px] flex-none flex-col overflow-y-auto rounded-[24px] bg-[var(--fy-muted)] py-5 transition-transform duration-200 lg:static lg:inset-auto lg:h-full lg:translate-x-0 lg:rounded-[26px]',
            sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-[120%]',
          )}
          aria-label="Menu professionnel"
        >
          <div className="flex items-center justify-between gap-2 px-5 pb-4">
            <Link href="/" className="min-w-0 no-underline">
              <strong className="block truncate text-[21px] font-bold leading-tight tracking-[-0.03em] text-[var(--fy-700)]">
                {brandConfig.name}
              </strong>
              <span className="block truncate text-[12px] font-medium text-[var(--fy-muted-fg)]">
                Espace professionnel
              </span>
            </Link>
            <button
              type="button"
              className="fy-focus grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Fermer la navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mx-4 mb-4">
            <label htmlFor="pro-site-selector" className="sr-only">
              Établissement actif
            </label>
            <select
              id="pro-site-selector"
              value={selectedSite}
              onChange={(e) => setSelectedSite(e.target.value)}
              className="fy-focus w-full cursor-pointer rounded-[14px] border border-[var(--fy-border)] bg-[var(--fy-card)] px-3 py-2.5 text-[13px] font-semibold text-[var(--fy-fg)] shadow-[var(--fy-shadow)] outline-none"
            >
              <option value="all">Tous les sites ({authorizedSites.length})</option>
              {authorizedSites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          <nav className="flex-1 space-y-4">
            {groups.map((group) => {
              const items = proNavigationItems.filter((item) => item.group === group)
              return (
                <div key={group}>
                  <p className="m-0 mb-1.5 px-6 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fy-faint)]">
                    {navGroupLabels[group]}
                  </p>
                  <ul className="m-0 list-none p-0">
                    {items.map((item) => {
                      const isActive =
                        pathname === item.href ||
                        (item.href !== '/pro/tableau-de-bord' &&
                          pathname.startsWith(item.href + '/'))
                      return (
                        <li key={item.id} className="relative">
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-0 top-1/2 h-8 w-[5px] -translate-y-1/2 rounded-r-md bg-[var(--fy-700)]"
                            />
                          )}
                          <Link
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                              'fy-focus-in flex w-full items-center gap-3 px-6 py-2.5 text-[14px] no-underline transition-colors',
                              isActive
                                ? 'font-semibold text-[var(--fy-fg)]'
                                : 'font-medium text-[var(--fy-muted-fg)] hover:text-[var(--fy-fg)]',
                            )}
                          >
                            <span className={cn(isActive && 'text-[var(--fy-mark)]')}>
                              {iconMap[item.icon]}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </nav>

          <div className="mx-4 mt-4 rounded-[18px] bg-[var(--fy-soft)] p-3.5">
            <p className="m-0 text-[12.5px] font-bold text-[var(--fy-text)]">
              Administration YaPlace
            </p>
            <p className="m-0 mt-1 text-[12px] leading-snug text-[var(--fy-muted-fg)]">
              Validation des établissements et supervision.
            </p>
            <Link
              href="/plateforme"
              className="mt-2 inline-flex text-[12px] font-bold text-[var(--fy-700)] no-underline hover:underline"
            >
              Ouvrir l’admin YaPlace →
            </Link>
          </div>
        </aside>

        {/* Colonne principale */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-[14px] lg:h-full lg:overflow-hidden">
          {/* Topbar pilule Fernly */}
          <header className="relative z-30 flex items-center gap-2 rounded-[22px] bg-[var(--fy-muted)] p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3">
            <button
              type="button"
              className="fy-focus grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative min-w-0 flex-1 sm:max-w-[400px]">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[var(--fy-muted-fg)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un dossier, client, logement…"
                className="fy-focus h-11 w-full rounded-full border-0 bg-[var(--fy-card)] pl-11 pr-4 text-[14px] text-[var(--fy-fg)] outline-none placeholder:text-[var(--fy-faint)] sm:h-12"
              />
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
              <Link
                href="/"
                className="fy-focus hidden h-11 items-center rounded-full bg-[var(--fy-card)] px-4 text-[13px] font-semibold text-[var(--fy-fg)] no-underline transition-colors hover:bg-[var(--fy-soft)] sm:inline-flex"
              >
                Voir le site public
              </Link>

              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
                className="fy-focus grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[var(--fy-card)] text-[var(--fy-fg)] sm:h-12 sm:w-12"
              >
                {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
              </button>

              <Link
                href="/pro/reservations"
                className="fy-focus relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] no-underline sm:h-12 sm:w-12"
                aria-label="Notifications de réservations"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-[10px] top-[10px] h-2 w-2 rounded-full bg-[var(--fy-rose)]" />
              </Link>

              <div className="flex items-center gap-2.5 rounded-full bg-[var(--fy-card)] py-1 pl-1 pr-3">
                <FernlyAvatar name="Résidences Groupe A" size={38} />
                <div className="hidden leading-tight sm:block">
                  <p className="m-0 text-[13px] font-semibold text-[var(--fy-fg)]">
                    Résidences Groupe A
                  </p>
                  <p className="m-0 text-[11.5px] text-[var(--fy-muted-fg)]">Propriétaire</p>
                </div>
              </div>
            </div>
          </header>

          {/* Zone de contenu scrollable plein écran */}
          <main className="fy-scroll flex-1 rounded-[22px] bg-[var(--fy-muted)] p-4 sm:rounded-[26px] sm:p-6 lg:overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

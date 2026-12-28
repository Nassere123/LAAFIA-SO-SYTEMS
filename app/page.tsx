'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  ArrowRight,
  BedDouble,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  DoorOpen,
  Flag,
  Globe,
  House,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Palette,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'
import {
  E_OUT,
  FERNLY_ACCENTS,
  FernlyAvatar,
  FernlyMagneticButton,
  FernlyRiseTitle,
  type FernlyTheme,
} from '@/components/ui/fernly-primitives'

// Modèles et Magasin
import {
  Studio,
  Client,
  Stay,
  Reservation,
  Payment,
  Expense,
  Visitor,
  Residence,
  AuditLog,
  ModerationEvent,
  UserProfile,
} from '@/lib/types'
import {
  initialOrganizations,
  initialStudios,
  initialClients,
  initialStays,
  initialReservations,
  initialPayments,
  initialExpenses,
  initialVisitors,
  initialResidences,
  demoUsers,
  demoTraveler,
  initialAuditLogs,
  initialModerationEvents,
  formatFCFA,
  canPerformAction,
} from '@/lib/store'

// Composants Modulaires (4 Espaces)
import { PublicCatalogView } from '@/components/public/public-catalog-view'
import { TravelerSpaceView } from '@/components/traveler/traveler-space-view'
import { OdaceAdminView } from '@/components/platform/odace-admin-view'
import { DashboardView } from '@/components/dashboard/dashboard-view'
import { StudiosView } from '@/components/studios/studios-view'
import { CheckinWizard } from '@/components/checkin/checkin-wizard'
import { CheckoutModal } from '@/components/checkout/checkout-modal'
import { ReservationsView } from '@/components/reservations/reservations-view'
import { ClientsView } from '@/components/clients/clients-view'
import { PaymentsView } from '@/components/payments/payments-view'
import { ExpensesView } from '@/components/expenses/expenses-view'
import { VisitorsView } from '@/components/visitors/visitors-view'
import { ReceiptModal } from '@/components/receipts/receipt-modal'
import { AdminView } from '@/components/admin/admin-view'

type AppSpace = 'public' | 'traveler' | 'pro' | 'platform'

interface NotificationItem {
  id: string
  title: string
  detail: string
  kind: 'pending' | 'cleaning' | 'balance'
  onClick: () => void
}

function TopBar({
  onMenu,
  currentUser,
  onSwitchUser,
  onLogout,
  residenceName,
  globalSearch,
  onGlobalSearchChange,
  onGlobalSearchSubmit,
  onNewReservation,
  notifications,
  theme,
  onToggleTheme,
  accent,
  onSelectAccent,
}: {
  onMenu: () => void
  currentUser: UserProfile
  onSwitchUser: (user: UserProfile) => void
  onLogout: () => void
  residenceName: string
  globalSearch: string
  onGlobalSearchChange: (val: string) => void
  onGlobalSearchSubmit: (e: React.FormEvent) => void
  onNewReservation: () => void
  notifications: NotificationItem[]
  theme: FernlyTheme
  onToggleTheme: () => void
  accent: string
  onSelectAccent: (hex: string) => void
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const dark = theme === 'dark'

  const todayFormatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Africa/Abidjan',
  }).format(new Date())
  const todayLabel = todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1)
  const canCreateRes = canPerformAction(currentUser, 'add_reservation')

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: E_OUT }}
      className="relative z-30 flex items-center gap-2 rounded-[22px] bg-[var(--fy-muted)] p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3"
    >
      <button
        type="button"
        onClick={onMenu}
        aria-label="Ouvrir le menu"
        className="fy-focus grid h-11 w-11 flex-none place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <form
        className="relative min-w-0 flex-1 sm:max-w-[390px]"
        onSubmit={onGlobalSearchSubmit}
        role="search"
      >
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[var(--fy-fg)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={globalSearch}
          onChange={(e) => onGlobalSearchChange(e.target.value)}
          placeholder="Rechercher un client, logement, réservation…"
          aria-label="Recherche globale"
          className="h-11 w-full rounded-full border-0 bg-[var(--fy-card)] pl-11 pr-4 text-[14px] text-[var(--fy-fg)] outline-none placeholder:text-[var(--fy-faint)] focus-visible:shadow-[0_0_0_3px_var(--fy-muted),0_0_0_5px_var(--fy-600)] sm:h-12 sm:pl-12"
        />
      </form>

      <div className="hidden min-w-0 flex-col xl:flex">
        <span className="max-w-[230px] truncate text-[13px] font-semibold text-[var(--fy-fg)]">
          {residenceName}
        </span>
        <span className="text-[11.5px] text-[var(--fy-muted-fg)]">{todayLabel} · Abidjan</span>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        {canCreateRes && (
          <button
            type="button"
            onClick={onNewReservation}
            title="Créer une nouvelle réservation"
            className="fy-primary fy-focus hidden h-11 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium md:inline-flex"
          >
            <Plus className="h-4 w-4" />
            <span>Réservation</span>
          </button>
        )}

        {/* Sélecteur d'accent Fernly */}
        <div className="relative">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            onClick={() => {
              setPaletteOpen((o) => !o)
              setNotifOpen(false)
              setProfileDropdownOpen(false)
            }}
            aria-label="Changer la couleur d'accent"
            aria-expanded={paletteOpen}
            className="fy-focus grid h-11 w-11 place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] sm:h-12 sm:w-12"
          >
            <Palette className="h-[19px] w-[19px]" strokeWidth={1.8} />
          </motion.button>
          <AnimatePresence>
            {paletteOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.14 } }}
                transition={{ duration: 0.22, ease: E_OUT }}
                className="absolute right-0 top-[calc(100%+10px)] z-50 w-[210px] rounded-[20px] bg-[var(--fy-card)] p-3.5 shadow-[var(--fy-pop)]"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fy-faint)]">
                  Accent du thème
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {FERNLY_ACCENTS.map((a) => {
                    const active = a.hex.toLowerCase() === accent.toLowerCase()
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          onSelectAccent(a.hex)
                          setPaletteOpen(false)
                        }}
                        className={`fy-focus flex items-center gap-2 rounded-full px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                          active
                            ? 'bg-[var(--fy-soft)] text-[var(--fy-fg)] shadow-[inset_0_0_0_1.5px_var(--fy-600)]'
                            : 'bg-[var(--fy-muted)] text-[var(--fy-muted-fg)] hover:text-[var(--fy-fg)]'
                        }`}
                      >
                        <span
                          className="grid h-4 w-4 flex-none place-items-center rounded-full text-white"
                          style={{ background: a.hex }}
                        >
                          {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                        <span>{a.label}</span>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Toggle clair / sombre */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          onClick={onToggleTheme}
          aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          className="fy-focus relative grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] sm:h-12 sm:w-12"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.25, ease: E_OUT }}
            >
              {dark ? (
                <Sun className="h-[19px] w-[19px]" strokeWidth={1.8} />
              ) : (
                <Moon className="h-[19px] w-[19px]" strokeWidth={1.8} />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        {/* Notifications */}
        <div className="relative">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            aria-label={`Notifications (${notifications.length})`}
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen(!notifOpen)
              setProfileDropdownOpen(false)
              setPaletteOpen(false)
            }}
            className="fy-focus relative grid h-11 w-11 place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] sm:h-12 sm:w-12"
          >
            <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} />
            {notifications.length > 0 && (
              <span className="absolute right-[10px] top-[10px] grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--fy-rose)] px-1 text-[10px] font-bold text-white shadow-[0_0_0_2px_var(--fy-card)]">
                {notifications.length}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.14 } }}
                transition={{ duration: 0.22, ease: E_OUT }}
                className="fixed inset-x-3 top-[116px] z-50 rounded-[20px] bg-[var(--fy-card)] p-4 shadow-[var(--fy-pop)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[360px]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-[var(--fy-fg)]">Notifications</p>
                  <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--fy-text)]">
                    {notifications.length} actif(s)
                  </span>
                </div>
                <div className="fy-scroll grid max-h-[340px] gap-1.5 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false)
                          item.onClick()
                        }}
                        className="fy-focus flex w-full items-start gap-3 rounded-[14px] bg-[var(--fy-soft)]/70 p-2.5 text-left transition-colors hover:bg-[var(--fy-muted)]"
                      >
                        <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-text)] shadow-xs">
                          {item.kind === 'pending' ? (
                            <CalendarDays className="h-4 w-4" />
                          ) : item.kind === 'cleaning' ? (
                            <Sparkles className="h-4 w-4" />
                          ) : (
                            <WalletCards className="h-4 w-4" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <strong className="block truncate text-[13px] font-semibold text-[var(--fy-fg)]">
                            {item.title}
                          </strong>
                          <small className="block text-[12px] text-[var(--fy-muted-fg)]">
                            {item.detail}
                          </small>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="py-6 text-center text-[13px] text-[var(--fy-faint)]">
                      Aucune alerte en attente.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profil & bascule RBAC multi-exploitants */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={profileDropdownOpen}
            onClick={() => {
              setProfileDropdownOpen(!profileDropdownOpen)
              setNotifOpen(false)
              setPaletteOpen(false)
            }}
            title="Changer de compte démo (Multi-exploitants & RBAC)"
            className="fy-focus flex items-center gap-2.5 rounded-full bg-[var(--fy-card)] py-1 pl-1 pr-2.5 text-left transition-colors hover:bg-[var(--fy-soft)]"
          >
            <FernlyAvatar name={currentUser.name} size={38} />
            <span className="hidden min-w-0 sm:grid">
              <span className="max-w-[140px] truncate text-[13.5px] font-semibold leading-tight text-[var(--fy-fg)]">
                {currentUser.name}
              </span>
              <span className="max-w-[140px] truncate text-[11.5px] text-[var(--fy-muted-fg)]">
                {currentUser.roleLabel}
              </span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-[var(--fy-muted-fg)] sm:block" />
          </button>

          <AnimatePresence>
            {profileDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.14 } }}
                transition={{ duration: 0.22, ease: E_OUT }}
                className="absolute right-0 top-[calc(100%+10px)] z-50 w-[310px] rounded-[20px] bg-[var(--fy-card)] p-3 shadow-[var(--fy-pop)]"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fy-faint)]">
                  Comptes démo (Multi-organisations)
                </p>
                <div className="grid gap-1">
                  {demoUsers
                    .filter((u) => u.role !== 'platform_admin')
                    .map((user) => {
                      const active = currentUser.id === user.id
                      return (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => {
                            onSwitchUser(user)
                            setProfileDropdownOpen(false)
                          }}
                          className={`fy-focus flex w-full items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-left transition-colors ${
                            active
                              ? 'bg-[var(--fy-soft)] shadow-[inset_0_0_0_1.5px_var(--fy-600)]'
                              : 'hover:bg-[var(--fy-muted)]'
                          }`}
                        >
                          <FernlyAvatar name={user.name} size={32} />
                          <span className="min-w-0 flex-1">
                            <strong className="block truncate text-[13px] font-semibold text-[var(--fy-fg)]">
                              {user.name}
                            </strong>
                            <small className="block truncate text-[11px] text-[var(--fy-muted-fg)]">
                              {user.roleLabel} · {user.roleBadge}
                            </small>
                          </span>
                          {active && <Check className="h-4 w-4 text-[var(--fy-text)]" />}
                        </button>
                      )
                    })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileDropdownOpen(false)
                    onLogout()
                  }}
                  className="fy-focus mt-2 flex w-full items-center gap-2 border-t border-[var(--fy-border)] px-2.5 pb-1 pt-2.5 text-[13px] font-semibold text-[var(--fy-rose)]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Se déconnecter</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  )
}

function PageHeader({
  view,
  currentUser,
  residenceName,
  onNewReservation,
  onQuickCheckin,
}: {
  view: string
  currentUser: UserProfile
  residenceName: string
  onNewReservation?: () => void
  onQuickCheckin?: () => void
}) {
  const titles: Record<string, string> = {
    dashboard: `Tableau de bord`,
    studios: 'Hébergements & Ménage',
    checkin: 'Check-in comptoir',
    reservations: 'Réservations & Planning',
    clients: 'Répertoire des clients',
    payments: 'Caisse & Encaissements',
    expenses:
      currentUser.role === 'receptionist' ? 'Achats & Fournitures' : 'Dépenses & Exploitation',
    visitors: 'Registre des visiteurs',
    admin: 'Établissements & Audit',
  }

  const subtitles: Record<string, string> = {
    dashboard: `Bonjour ${currentUser.name.split(' ')[0]} — vue opérationnelle du jour pour ${residenceName}.`,
    studios: 'Statuts temps réel, validation ménage, maintenance, tarifs et publication en ligne.',
    checkin: 'Enregistrez le client, attribuez un logement prêt et émettez le reçu interne.',
    reservations: 'Demandes web et comptoir réunies sur un seul calendrier.',
    clients: 'Fiches cloisonnées à votre organisation et historique des séjours.',
    payments: 'Encaissements Wave, Orange Money, MTN, Moov, espèces et reçus dynamiques.',
    expenses:
      currentUser.role === 'receptionist'
        ? 'Déclaration des petits achats de fournitures et produits d’entretien.'
        : 'Suivi des charges d’exploitation et comparaison avec les encaissements.',
    visitors: 'Traçabilité des entrées et sorties des visiteurs externes par établissement.',
    admin: 'Gestion de votre parc immobilier, tarifs, équipe et journal d’audit.',
  }

  const canCreateRes = canPerformAction(currentUser, 'add_reservation')
  const canCheckin = canPerformAction(currentUser, 'checkin')

  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 sm:mb-6 sm:px-0">
      <div>
        <FernlyRiseTitle text={titles[view] ?? 'Tableau de bord'} id={`fy-h-${view}`} />
        <p className="mt-1.5 text-[14.5px] text-[var(--fy-muted-fg)]">
          {subtitles[view] ?? subtitles.dashboard}
        </p>
      </div>
      {view === 'dashboard' && (canCreateRes || canCheckin) && (
        <div className="flex w-full flex-wrap gap-2.5 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          {canCreateRes && onNewReservation && (
            <FernlyMagneticButton variant="primary" onClick={onNewReservation}>
              <Plus className="h-[18px] w-[18px]" />
              Nouvelle réservation
            </FernlyMagneticButton>
          )}
          {canCheckin && onQuickCheckin && (
            <FernlyMagneticButton variant="ghost" onClick={onQuickCheckin}>
              <DoorOpen className="h-[18px] w-[18px]" />
              Check-in comptoir
            </FernlyMagneticButton>
          )}
        </div>
      )}
    </div>
  )
}

function Sidebar({
  view,
  setView,
  open,
  onClose,
  residences,
  selectedResidenceId,
  onSelectResidence,
  studiosCount,
  occupiedCount,
  pendingCount,
  currentUser,
  onOpenPublicCatalog,
  onLogout,
}: {
  view: string
  setView: (view: string) => void
  open: boolean
  onClose: () => void
  residences: Residence[]
  selectedResidenceId: string
  onSelectResidence: (id: string) => void
  studiosCount: number
  occupiedCount: number
  pendingCount: number
  currentUser: UserProfile
  onOpenPublicCatalog: () => void
  onLogout: () => void
}) {
  const [propertyDropdownOpen, setPropertyDropdownOpen] = useState(false)

  const activeRes = residences.find((r) => r.id === selectedResidenceId)
  const isGlobal = selectedResidenceId === 'all'
  const canSwitchSite =
    (currentUser.role === 'manager' || currentUser.role === 'admin') && residences.length > 1
  const isHousekeeping = currentUser.role === 'housekeeping'
  const occupancyPct = studiosCount > 0 ? Math.round((occupiedCount / studiosCount) * 100) : 0

  const operationItems = isHousekeeping
    ? [
        { label: 'Tableau de bord', icon: House, view: 'dashboard' },
        { label: 'Chambres & Ménage', icon: BedDouble, view: 'studios', badge: studiosCount },
      ]
    : [
        { label: 'Tableau de bord', icon: House, view: 'dashboard' },
        { label: 'Hébergements', icon: BedDouble, view: 'studios', badge: studiosCount },
        {
          label: 'Réservations',
          icon: CalendarDays,
          view: 'reservations',
          badge: pendingCount > 0 ? pendingCount : undefined,
        },
        ...(canPerformAction(currentUser, 'checkin')
          ? [{ label: 'Check-in', icon: DoorOpen, view: 'checkin' }]
          : []),
        { label: 'Clients', icon: UsersRound, view: 'clients' },
      ]

  const financeItems = isHousekeeping
    ? []
    : [
        { label: 'Paiements & Reçus', icon: WalletCards, view: 'payments' },
        {
          label:
            currentUser.role === 'receptionist' ? 'Achats & Fournitures' : 'Dépenses & Caisse',
          icon: ReceiptText,
          view: 'expenses',
        },
        { label: 'Visiteurs', icon: UserRound, view: 'visitors' },
      ]

  const renderNavItem = ({
    label,
    icon: Icon,
    view: itemView,
    badge,
  }: {
    label: string
    icon: typeof House
    view: string
    badge?: number
  }) => {
    const active = view === itemView
    return (
      <li key={itemView} className="relative">
        {active && (
          <motion.span
            layoutId="fy-pro-nav-rail"
            aria-hidden="true"
            transition={{ type: 'spring', bounce: 0, duration: 0.42 }}
            className="pointer-events-none absolute left-0 top-1/2 z-[1] h-8 w-[5px] -translate-y-1/2 rounded-r-md bg-[var(--fy-700)]"
          />
        )}
        <button
          type="button"
          aria-current={active ? 'page' : undefined}
          onClick={() => {
            setView(itemView)
            onClose()
          }}
          className={`fy-focus-in relative flex w-full items-center gap-3 px-6 py-2.5 text-left text-[14.5px] transition-colors duration-200 ${
            active
              ? 'font-semibold text-[var(--fy-fg)]'
              : 'font-medium text-[var(--fy-muted-fg)] hover:text-[var(--fy-fg)]'
          }`}
        >
          <Icon
            className={`h-[20px] w-[20px] flex-none transition-colors ${
              active ? 'text-[var(--fy-mark)]' : ''
            }`}
            strokeWidth={1.8}
          />
          <span className="truncate">{label}</span>
          {typeof badge === 'number' && (
            <span className="ml-auto rounded-md bg-[var(--fy-950)] px-[7px] py-0.5 text-[10.5px] font-semibold text-[#f0f7f2] tabular-nums">
              {badge}
            </span>
          )}
        </button>
      </li>
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2.5 px-5 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <strong className="block truncate text-[19px] font-semibold leading-tight tracking-[-0.03em] text-[var(--fy-fg)]">
              YaPlace
            </strong>
            <span className="block truncate text-[11px] font-medium text-[var(--fy-muted-fg)]">
              {currentUser.organization_name || 'Gestion hôtelière'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le menu"
          className="fy-focus grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Sélecteur d'établissement */}
      <div className="relative mx-4 mb-5">
        <button
          type="button"
          onClick={() => canSwitchSite && setPropertyDropdownOpen(!propertyDropdownOpen)}
          title={
            canSwitchSite
              ? 'Changer d’établissement dans votre organisation'
              : 'Établissement assigné'
          }
          className="fy-focus flex w-full items-center gap-2.5 rounded-[16px] bg-[var(--fy-card)] p-2.5 text-left shadow-[var(--fy-shadow)] transition-colors hover:bg-[var(--fy-soft)]"
        >
          <span className="grid h-9 w-9 flex-none place-items-center rounded-[11px] bg-[var(--fy-soft)] text-[var(--fy-text)]">
            {isGlobal ? <Building2 className="h-4 w-4" /> : <House className="h-4 w-4" />}
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block truncate text-[12.5px] font-semibold text-[var(--fy-fg)]">
              {isGlobal
                ? `Tous mes sites (${residences.length})`
                : activeRes?.name || 'Établissement'}
            </strong>
            <small className="block truncate text-[11px] text-[var(--fy-muted-fg)]">
              {isGlobal
                ? currentUser.organization_name
                : `${activeRes?.neighborhood ? `${activeRes.neighborhood}, ` : ''}${activeRes?.city}`}
            </small>
          </span>
          {canSwitchSite && <ChevronDown className="h-4 w-4 flex-none text-[var(--fy-muted-fg)]" />}
        </button>

        {propertyDropdownOpen && canSwitchSite && (
          <div
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 grid gap-1 rounded-[16px] bg-[var(--fy-card)] p-1.5 shadow-[var(--fy-pop)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                onSelectResidence('all')
                setPropertyDropdownOpen(false)
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-[11px] px-2.5 py-2 text-left text-[12.5px] font-medium ${
                selectedResidenceId === 'all'
                  ? 'fy-primary'
                  : 'text-[var(--fy-fg)] hover:bg-[var(--fy-muted)]'
              }`}
            >
              <span className="inline-flex min-w-0 items-center gap-2 truncate">
                <Building2 className="h-3.5 w-3.5 flex-none" />
                Tous mes sites
              </span>
              <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-semibold">
                Org
              </span>
            </button>
            {residences.map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  onSelectResidence(res.id)
                  setPropertyDropdownOpen(false)
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-[11px] px-2.5 py-2 text-left text-[12.5px] font-medium ${
                  selectedResidenceId === res.id
                    ? 'fy-primary'
                    : 'text-[var(--fy-fg)] hover:bg-[var(--fy-muted)]'
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-2 truncate">
                  <MapPin className="h-3.5 w-3.5 flex-none" />
                  <span className="truncate">{res.name}</span>
                </span>
                <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-semibold">
                  {res.code}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation principale */}
      <nav aria-label="Navigation principale" className="flex-1 space-y-5">
        <div>
          <p className="px-6 pb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fy-faint)]">
            Exploitation
          </p>
          <ul className="space-y-0.5">{operationItems.map(renderNavItem)}</ul>
        </div>

        {financeItems.length > 0 && (
          <div>
            <p className="px-6 pb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fy-faint)]">
              Caisse & Sécurité
            </p>
            <ul className="space-y-0.5">{financeItems.map(renderNavItem)}</ul>
          </div>
        )}

        {currentUser.role === 'admin' && (
          <div>
            <p className="px-6 pb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--fy-faint)]">
              Général
            </p>
            <ul className="space-y-0.5">
              {renderNavItem({
                label: 'Établissements & Audit',
                icon: Settings,
                view: 'admin',
              })}
            </ul>
          </div>
        )}
      </nav>

      {/* Carte Swirl Fernly en bas de sidebar */}
      <div className="mt-5 space-y-2.5 px-4">
        <div className="fy-swirl rounded-[20px] px-4 pb-4 pt-4">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#eef6f1] text-[#071a10]">
            <Flag className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <p className="mt-3 text-[16.5px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#eef6f1]">
            {currentUser.roleBadge}
          </p>
          <p className="mt-1 text-[12px] text-[#b9d4c3]">
            {occupiedCount}/{studiosCount} occupé(s) · {occupancyPct}% du parc
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eef6f1]/20">
            <motion.div
              className="h-full origin-left rounded-full bg-[#eef6f1]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: Math.max(0.04, occupancyPct / 100) }}
              transition={{ duration: 0.9, ease: E_OUT, delay: 0.2 }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setView(isHousekeeping ? 'studios' : 'reservations')
              onClose()
            }}
            className="mt-4 block w-full rounded-full bg-[var(--fy-800)] py-2 text-center text-[13px] font-semibold text-[#f1f8f3] transition-colors hover:bg-[var(--fy-700)]"
          >
            {isHousekeeping ? 'Voir les chambres' : 'Ouvrir le planning'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenPublicCatalog()
            onClose()
          }}
          className="fy-focus flex w-full items-center justify-center gap-2 rounded-full bg-[var(--fy-card)] py-2 text-[13px] font-medium text-[var(--fy-fg)] transition-colors hover:bg-[var(--fy-soft)]"
        >
          <Globe className="h-4 w-4" />
          <span>Voir le site public</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="fy-focus flex w-full items-center justify-center gap-2 rounded-full py-2 text-[13px] font-medium text-[var(--fy-muted-fg)] transition-colors hover:bg-[var(--fy-rose-bg)] hover:text-[var(--fy-rose)]"
        >
          <LogOut className="h-4 w-4" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar flottante Fernly */}
      <motion.aside
        aria-label="Menu principal"
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, ease: E_OUT }}
        className="fy-scroll hidden h-full w-[244px] flex-none flex-col overflow-y-auto overscroll-contain rounded-[26px] bg-[var(--fy-muted)] pb-4 pt-5 lg:flex xl:w-[264px]"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label="Fermer le menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-[rgb(13_24_17/0.42)] backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: E_OUT }}
              className="fy-scroll relative h-full w-[280px] max-w-[85vw] overflow-y-auto bg-[var(--fy-muted)] pb-5 pt-5 shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export default function Page() {
  // Espace actif : 'public' pour ouvrir directement sur le catalogue de réservation hôtelier
  const [activeSpace, setActiveSpace] = useState<AppSpace>('public')
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [currentUser, setCurrentUser] = useState<UserProfile>(demoUsers[0]) // Propriétaire Groupe YaPlace
  const [view, setView] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [fyTheme, setFyTheme] = useState<FernlyTheme>('light')
  const [fyAccent, setFyAccent] = useState<string>('#1d7347')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedSpace = params.get('space')
    if (
      requestedSpace === 'pro' ||
      requestedSpace === 'platform' ||
      requestedSpace === 'traveler' ||
      requestedSpace === 'public'
    ) {
      setActiveSpace(requestedSpace)
    }
  }, [])

  // Filtres synchronisés depuis les KPI
  const [studioInitialFilter, setStudioInitialFilter] = useState('Tous les statuts')
  const [reservationInitialFilter, setReservationInitialFilter] = useState(
    'Toutes les réservations'
  )
  const [openNewReservationToken, setOpenNewReservationToken] = useState(0)

  // Données unifiées partagées entre les 4 espaces (en mémoire pour le prototype)
  const [organizations] = useState(initialOrganizations)
  const [residences, setResidences] = useState<Residence[]>(initialResidences)
  const [selectedResidenceId, setSelectedResidenceId] = useState<string>('all')
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs)
  const [moderationEvents, setModerationEvents] =
    useState<ModerationEvent[]>(initialModerationEvents)

  const [studios, setStudios] = useState<Studio[]>(initialStudios)
  const [clients, setClients] = useState<Client[]>(initialClients)
  const [stays, setStays] = useState<Stay[]>(initialStays)
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations)
  const [payments, setPayments] = useState<Payment[]>(initialPayments)
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
  const [visitors, setVisitors] = useState<Visitor[]>(initialVisitors)

  // Modals & flux actifs
  const [activeReceipt, setActiveReceipt] = useState<Payment | null>(null)
  const [checkoutData, setCheckoutData] = useState<{ studio: Studio; stay: Stay } | null>(null)
  const [activeReservationForCheckin, setActiveReservationForCheckin] =
    useState<Reservation | null>(null)
  const [activeClientForCheckin, setActiveClientForCheckin] = useState<Client | null>(null)
  const [activeClientForReservation, setActiveClientForReservation] = useState<Client | null>(null)
  const [preselectedStudioId, setPreselectedStudioId] = useState<string | null>(null)

  const appendAudit = (
    action: string,
    entityType: string,
    details: string,
    opts?: { orgId?: string; resId?: string; entityId?: string; actor?: string }
  ) => {
    setAuditLogs((prev) => [
      {
        id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        organization_id: opts?.orgId || currentUser.organization_id,
        residence_id: opts?.resId,
        action,
        entity_type: entityType,
        entity_id: opts?.entityId,
        details,
        performed_by: opts?.actor || currentUser.name,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ])
  }

  const handleSwitchUser = (user: UserProfile) => {
    if (user.role === 'platform_admin') {
      setCurrentUser(user)
      setActiveSpace('platform')
      return
    }
    setCurrentUser(user)
    setActiveSpace('pro')
    if (user.role === 'receptionist' || user.role === 'housekeeping') {
      setSelectedResidenceId(user.residence_id || 'res-01')
      setView('dashboard')
    } else if (user.residence_id !== 'all') {
      setSelectedResidenceId(user.residence_id)
      setView('dashboard')
    } else {
      setSelectedResidenceId('all')
      if (user.role === 'manager' && view === 'admin') setView('dashboard')
    }
  }

  // =========================================================================
  // CLOISONNEMENT STRICT PAR ORGANISATION DANS L'ESPACE PRO
  // =========================================================================
  const orgResidences = residences.filter((r) => r.organization_id === currentUser.organization_id)
  const orgResidenceIds = new Set(orgResidences.map((r) => r.id))

  const orgStudios = studios.filter((s) => orgResidenceIds.has(s.residence_id))
  const orgClients = clients.filter((c) => c.organization_id === currentUser.organization_id)
  const orgStays = stays.filter((s) => s.residence_id && orgResidenceIds.has(s.residence_id))
  const orgPayments = payments.filter((p) => p.residence_id && orgResidenceIds.has(p.residence_id))
  const orgExpenses = expenses.filter((e) => e.residence_id && orgResidenceIds.has(e.residence_id))
  const orgVisitors = visitors.filter((v) => v.residence_id && orgResidenceIds.has(v.residence_id))
  const orgReservations = reservations.filter(
    (r) => r.residence_id && orgResidenceIds.has(r.residence_id)
  )
  const orgAuditLogs = auditLogs.filter(
    (l) => l.organization_id === currentUser.organization_id || (l.residence_id && orgResidenceIds.has(l.residence_id))
  )

  const effectiveResidenceId =
    selectedResidenceId !== 'all' && orgResidenceIds.has(selectedResidenceId)
      ? selectedResidenceId
      : orgResidences.length === 1
      ? orgResidences[0].id
      : 'all'

  const filteredStudios =
    effectiveResidenceId === 'all'
      ? orgStudios
      : orgStudios.filter((s) => s.residence_id === effectiveResidenceId)

  const filteredStays =
    effectiveResidenceId === 'all'
      ? orgStays
      : orgStays.filter((s) => s.residence_id === effectiveResidenceId)

  const filteredPayments =
    effectiveResidenceId === 'all'
      ? orgPayments
      : orgPayments.filter((p) => p.residence_id === effectiveResidenceId)

  const filteredExpenses =
    effectiveResidenceId === 'all'
      ? orgExpenses
      : orgExpenses.filter((e) => e.residence_id === effectiveResidenceId)

  const filteredVisitors =
    effectiveResidenceId === 'all'
      ? orgVisitors
      : orgVisitors.filter((v) => v.residence_id === effectiveResidenceId)

  const filteredReservations =
    effectiveResidenceId === 'all'
      ? orgReservations
      : orgReservations.filter((r) => r.residence_id === effectiveResidenceId)

  const handleNavigate = (
    targetView: string,
    opts?: { studioFilter?: string; reservationFilter?: string }
  ) => {
    if (opts?.studioFilter) setStudioInitialFilter(opts.studioFilter)
    else if (targetView === 'studios') setStudioInitialFilter('Tous les statuts')

    if (opts?.reservationFilter) setReservationInitialFilter(opts.reservationFilter)
    else if (targetView === 'reservations') setReservationInitialFilter('Toutes les réservations')

    setView(targetView)
  }

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = globalSearch.trim().toLowerCase()
    if (!q) return
    if (
      filteredReservations.some(
        (r) =>
          r.client_name.toLowerCase().includes(q) ||
          r.studio_number.toLowerCase().includes(q) ||
          r.client_phone.includes(q)
      )
    ) {
      setView('reservations')
      return
    }
    if (
      filteredStudios.some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.number.toLowerCase().includes(q) ||
          (s.guest && s.guest.toLowerCase().includes(q))
      )
    ) {
      setView('studios')
      return
    }
    setView('clients')
  }

  // =========================================================================
  // MUTATIONS PAR IDENTIFIANT STABLE (studio.id) + AUDIT EXHAUSTIF
  // =========================================================================
  const handleAddResidence = (newRes: Residence) => {
    const enriched: Residence = {
      ...newRes,
      organization_id: currentUser.organization_id,
      validation_status: 'pending_review',
      booking_mode: 'manual_approval',
      pending_hold_hours: 24,
    }
    setResidences((prev) => [enriched, ...prev])
    appendAudit('RESIDENCE_CREATED', 'RESIDENCE', `Création établissement ${enriched.name} (soumis à validation YaPlace).`, {
      resId: enriched.id,
      entityId: enriched.id,
    })
  }

  const handleAddStudio = (newStudio: Studio) => {
    const targetRes = residences.find((r) => r.id === newStudio.residence_id)
    const enriched: Studio = {
      ...newStudio,
      organization_id: targetRes?.organization_id || currentUser.organization_id,
    }
    setStudios((prev) => [...prev, enriched])
    setResidences((prev) =>
      prev.map((r) =>
        r.id === enriched.residence_id ? { ...r, total_studios: (r.total_studios || 0) + 1 } : r
      )
    )
    appendAudit('STUDIO_CREATED', 'STUDIO', `Ajout ${enriched.name} (${enriched.type}) sur ${targetRes?.name || ''}.`, {
      resId: enriched.residence_id,
      entityId: enriched.id,
    })
  }

  const handleUpdateStudioPrice = (
    studioId: string,
    prices: { price_hour: number; price_day: number; price_week: number; price_month: number }
  ) => {
    setStudios((prev) =>
      prev.map((s) =>
        s.id === studioId
          ? { ...s, ...prices, price: formatFCFA(prices.price_day) }
          : s
      )
    )
    const st = studios.find((s) => s.id === studioId)
    appendAudit('PRICE_UPDATED', 'STUDIO', `Tarif ${st?.name || studioId} mis à jour : ${formatFCFA(prices.price_day)}/nuit.`, {
      resId: st?.residence_id,
      entityId: studioId,
    })
  }

  const handleTogglePublish = (studioId: string) => {
    const st = studios.find((s) => s.id === studioId)
    if (!st) return
    const nextState = !st.is_published
    setStudios((prev) =>
      prev.map((s) => (s.id === studioId ? { ...s, is_published: nextState } : s))
    )
    appendAudit(
      nextState ? 'STUDIO_PUBLISHED' : 'STUDIO_UNPUBLISHED',
      'STUDIO',
      `${st.name} ${nextState ? 'publié sur le catalogue public' : 'retiré du catalogue public'}.`,
      { resId: st.residence_id, entityId: st.id }
    )
  }

  const handleValidateCleaning = (studioId: string) => {
    const st = studios.find((s) => s.id === studioId)
    setStudios((prev) =>
      prev.map((s) =>
        s.id === studioId
          ? {
              ...s,
              status: 'available',
              tone: 'available',
              note: 'Prêt à accueillir',
              cleaning_notes: undefined,
              guest: undefined,
              current_stay_id: undefined,
            }
          : s
      )
    )
    if (st) {
      appendAudit('CLEANING_VALIDATED', 'STUDIO', `Ménage validé pour ${st.name} — prêt pour check-in.`, {
        resId: st.residence_id,
        entityId: st.id,
      })
    }
  }

  const handleSetMaintenance = (studioId: string, reason: string) => {
    const st = studios.find((s) => s.id === studioId)
    setStudios((prev) =>
      prev.map((s) =>
        s.id === studioId
          ? { ...s, status: 'maintenance', tone: 'maintenance', note: reason, guest: undefined }
          : s
      )
    )
    if (st) {
      appendAudit('MAINTENANCE_SET', 'STUDIO', `${st.name} placé en maintenance : ${reason}.`, {
        resId: st.residence_id,
        entityId: st.id,
      })
    }
  }

  const handleCompleteCheckin = (
    newStay: Stay,
    newPayment: Payment | null,
    newClient?: Client
  ) => {
    if (newClient) setClients((prev) => [newClient, ...prev])

    const matchedStudio = studios.find(
      (s) => (newStay.studio_id && s.id === newStay.studio_id) || s.number === newStay.studio_number
    )
    const enrichedStay: Stay = {
      ...newStay,
      organization_id: matchedStudio?.organization_id || currentUser.organization_id,
      residence_id: matchedStudio?.residence_id || newStay.residence_id || 'res-01',
      studio_id: matchedStudio?.id || newStay.studio_id,
      receptionist_name: currentUser.name,
    }
    setStays((prev) => [enrichedStay, ...prev])

    if (matchedStudio) {
      setStudios((prev) =>
        prev.map((s) =>
          s.id === matchedStudio.id
            ? {
                ...s,
                status: 'occupied',
                tone: 'occupied',
                guest: enrichedStay.client_name,
                current_stay_id: enrichedStay.id,
                note: `Départ prévu le ${new Date(enrichedStay.check_out_expected).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}`,
              }
            : s
        )
      )
    }

    if (newPayment) {
      const enrichedPayment: Payment = {
        ...newPayment,
        organization_id: enrichedStay.organization_id,
        residence_id: enrichedStay.residence_id,
        studio_id: enrichedStay.studio_id,
        recorded_by: currentUser.name,
      }
      setPayments((prev) => [enrichedPayment, ...prev])
      setActiveReceipt(enrichedPayment)
    }

    if (activeReservationForCheckin) {
      setReservations((prev) =>
        prev.map((r) =>
          r.id === activeReservationForCheckin.id ? { ...r, status: 'completed' } : r
        )
      )
      setActiveReservationForCheckin(null)
    }

    appendAudit(
      'CHECKIN_COMPLETED',
      'STAY',
      `Arrivée enregistrée pour ${enrichedStay.client_name} (${matchedStudio?.name || enrichedStay.studio_number}) • Encaissé : ${formatFCFA(enrichedStay.amount_paid)}, solde : ${formatFCFA(enrichedStay.balance_due)}.`,
      { resId: enrichedStay.residence_id, entityId: enrichedStay.id }
    )

    setActiveClientForCheckin(null)
    setPreselectedStudioId(null)
    setView('dashboard')
  }

  const handleOpenCheckout = (studio: Studio) => {
    const activeStay =
      stays.find(
        (s) =>
          s.status === 'active' &&
          ((s.studio_id && s.studio_id === studio.id) ||
            (s.residence_id === studio.residence_id && s.studio_number === studio.number))
      ) || {
        id: 'stay-gen-' + studio.id,
        organization_id: studio.organization_id,
        residence_id: studio.residence_id,
        studio_id: studio.id,
        client_name: studio.guest || 'Client résident',
        client_phone: '07 00 00 00 00',
        studio_number: studio.number,
        check_in_time: new Date(Date.now() - 2 * 86400000).toISOString(),
        check_out_expected: new Date().toISOString(),
        duration_type: 'days' as const,
        duration_value: 2,
        initial_amount: studio.price_day * 2,
        overtime_hours: 0,
        overtime_amount: 0,
        total_amount: studio.price_day * 2,
        amount_paid: studio.price_day * 2,
        balance_due: 0,
        key_handed_over: `Clé ${studio.name}`,
        receptionist_name: currentUser.name,
        status: 'active' as const,
      }
    setCheckoutData({ studio, stay: activeStay })
  }

  const handleCompleteCheckout = (
    stayId: string,
    studioId: string,
    finalPayment: Payment | null,
    overtimeHours: number,
    overtimeAmount: number,
    cleaningNotes: string,
    remainingBalanceAfter: number
  ) => {
    const matchedStudio = studios.find((s) => s.id === studioId)
    setStays((prev) =>
      prev.map((s) =>
        s.id === stayId
          ? {
              ...s,
              status: remainingBalanceAfter > 0 ? 'completed_with_balance' : 'completed',
              check_out_actual: new Date().toISOString(),
              overtime_hours: overtimeHours,
              overtime_amount: overtimeAmount,
              total_amount: s.total_amount + overtimeAmount,
              amount_paid: s.amount_paid + (finalPayment?.amount || 0),
              balance_due: remainingBalanceAfter,
            }
          : s
      )
    )

    setStudios((prev) =>
      prev.map((s) =>
        s.id === studioId
          ? {
              ...s,
              status: 'cleaning',
              tone: 'cleaning',
              guest: undefined,
              current_stay_id: undefined,
              cleaning_notes: cleaningNotes,
              note: `Libéré à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Abidjan' })} — Ménage à valider`,
            }
          : s
      )
    )

    if (finalPayment) {
      const enrichedPayment: Payment = {
        ...finalPayment,
        organization_id: matchedStudio?.organization_id || currentUser.organization_id,
        residence_id: matchedStudio?.residence_id || 'res-01',
        studio_id: studioId,
        recorded_by: currentUser.name,
      }
      setPayments((prev) => [enrichedPayment, ...prev])
      setActiveReceipt(enrichedPayment)
    }

    appendAudit(
      'CHECKOUT_COMPLETED',
      'STAY',
      `Départ validé pour ${matchedStudio?.name || studioId} • Consigne ménage : « ${cleaningNotes} »${remainingBalanceAfter > 0 ? ` • Solde ouvert : ${formatFCFA(remainingBalanceAfter)}` : ''}.`,
      { resId: matchedStudio?.residence_id, entityId: stayId }
    )
    setCheckoutData(null)
  }

  // Enregistrement d'un paiement depuis la Caisse (met à jour stay.balance_due OU reservation.amount_paid !)
  const handleAddPayment = (p: Payment) => {
    const matchedStudio = studios.find(
      (s) => (p.studio_id && s.id === p.studio_id) || s.number === p.studio_number
    )
    const defaultResId =
      effectiveResidenceId !== 'all' ? effectiveResidenceId : orgResidences[0]?.id || 'res-01'
    const enriched: Payment = {
      ...p,
      organization_id: matchedStudio?.organization_id || currentUser.organization_id,
      residence_id: p.residence_id || matchedStudio?.residence_id || defaultResId,
      studio_id: matchedStudio?.id || p.studio_id,
      recorded_by: currentUser.name,
    }

    setPayments((prev) => [enriched, ...prev])

    if (enriched.stay_id) {
      setStays((prev) =>
        prev.map((s) =>
          s.id === enriched.stay_id
            ? {
                ...s,
                amount_paid: s.amount_paid + enriched.amount,
                balance_due: Math.max(0, s.balance_due - enriched.amount),
                status:
                  s.status === 'completed_with_balance' &&
                  Math.max(0, s.balance_due - enriched.amount) === 0
                    ? 'completed'
                    : s.status,
              }
            : s
        )
      )
    }

    if (enriched.reservation_id) {
      setReservations((prev) =>
        prev.map((r) =>
          r.id === enriched.reservation_id
            ? { ...r, amount_paid: (r.amount_paid || 0) + enriched.amount }
            : r
        )
      )
    }

    appendAudit(
      'PAYMENT_RECEIVED',
      'PAYMENT',
      `Encaissement ${enriched.receipt_number} de ${formatFCFA(enriched.amount)} (${enriched.payment_method}) pour ${enriched.client_name}.`,
      { resId: enriched.residence_id, entityId: enriched.id }
    )
    setActiveReceipt(enriched)
  }

  const handleAddReservation = (res: Reservation, sourceActor?: string) => {
    const matchedStudio = studios.find(
      (s) => (res.studio_id && s.id === res.studio_id) || s.number === res.studio_number
    )
    const enrichedRes: Reservation = {
      ...res,
      organization_id: matchedStudio?.organization_id || res.organization_id || currentUser.organization_id,
      residence_id: matchedStudio?.residence_id || res.residence_id || 'res-01',
      studio_id: matchedStudio?.id || res.studio_id,
    }
    setReservations((prev) => [enrichedRes, ...prev])
    if (matchedStudio && enrichedRes.status === 'confirmed' && matchedStudio.status === 'available') {
      setStudios((prev) =>
        prev.map((s) =>
          s.id === matchedStudio.id
            ? {
                ...s,
                status: 'reserved',
                tone: 'reserved',
                guest: enrichedRes.client_name,
                note: `Arrivée le ${new Date(enrichedRes.check_in_expected).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}`,
              }
            : s
        )
      )
    }
    appendAudit(
      enrichedRes.channel === 'web' ? 'WEB_RESERVATION_RECEIVED' : 'RESERVATION_CREATED',
      'RESERVATION',
      `Réservation ${enrichedRes.reference_code || enrichedRes.id} (${enrichedRes.channel || 'comptoir'}) pour ${enrichedRes.client_name} sur ${matchedStudio?.name || enrichedRes.studio_number}.`,
      {
        orgId: enrichedRes.organization_id,
        resId: enrichedRes.residence_id,
        entityId: enrichedRes.id,
        actor: sourceActor || currentUser.name,
      }
    )
  }

  const handleConfirmReservation = (resId: string) => {
    const target = reservations.find((r) => r.id === resId)
    setReservations((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, status: 'confirmed' } : r))
    )
    if (target) {
      setStudios((prev) =>
        prev.map((s) =>
          ((target.studio_id && s.id === target.studio_id) ||
            (s.residence_id === target.residence_id && s.number === target.studio_number)) &&
          s.status === 'available'
            ? {
                ...s,
                status: 'reserved',
                tone: 'reserved',
                guest: target.client_name,
                note: `Confirmée pour le ${new Date(target.check_in_expected).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}`,
              }
            : s
        )
      )
      appendAudit('RESERVATION_CONFIRMED', 'RESERVATION', `Réservation ${target.reference_code || target.id} confirmée pour ${target.client_name}.`, {
        orgId: target.organization_id,
        resId: target.residence_id,
        entityId: target.id,
      })
    }
  }

  const handleCancelReservation = (resId: string, actorLabel?: string) => {
    const target = reservations.find((r) => r.id === resId)
    setReservations((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, status: 'cancelled' } : r))
    )
    if (target) {
      const otherConfirmed = reservations.some(
        (r) =>
          r.id !== resId &&
          r.status === 'confirmed' &&
          (target.studio_id
            ? r.studio_id === target.studio_id
            : r.residence_id === target.residence_id && r.studio_number === target.studio_number)
      )
      if (!otherConfirmed) {
        setStudios((prev) =>
          prev.map((s) =>
            ((target.studio_id && s.id === target.studio_id) ||
              (s.residence_id === target.residence_id && s.number === target.studio_number)) &&
            s.status === 'reserved'
              ? { ...s, status: 'available', tone: 'available', guest: undefined, note: 'Prêt à accueillir' }
              : s
          )
        )
      }
      appendAudit('RESERVATION_CANCELLED', 'RESERVATION', `Réservation ${target.reference_code || target.id} annulée.`, {
        orgId: target.organization_id,
        resId: target.residence_id,
        entityId: target.id,
        actor: actorLabel || currentUser.name,
      })
    }
  }

  const handleModerateResidence = (
    residenceId: string,
    decision: 'approved' | 'rejected' | 'suspended' | 'reactivated',
    reason: string
  ) => {
    const res = residences.find((r) => r.id === residenceId)
    const nextStatus = decision === 'reactivated' ? 'approved' : decision
    setResidences((prev) =>
      prev.map((r) =>
        r.id === residenceId
          ? { ...r, validation_status: nextStatus, moderation_reason: reason }
          : r
      )
    )
    if (res) {
      setModerationEvents((prev) => [
        {
          id: 'mod-' + Date.now(),
          residence_id: res.id,
          residence_name: res.name,
          decision,
          reason,
          performed_by: 'Admin YaPlace',
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ])
    }
  }

  const pendingWebCount = reservations.filter((r) => r.status === 'pending').length
  const pendingOdaceCount = residences.filter(
    (r) => r.validation_status === 'pending_review'
  ).length

  const receiptResidence = activeReceipt
    ? residences.find((r) => r.id === activeReceipt.residence_id)
    : undefined
  const receiptStay = activeReceipt?.stay_id
    ? stays.find((s) => s.id === activeReceipt.stay_id)
    : undefined

  // =========================================================================
  // ESPACE 1 : CATALOGUE PUBLIC VOYAGEUR (SANS SIDEBAR RÉCEPTION)
  // =========================================================================
  if (activeSpace === 'public') {
    return (
      <PublicCatalogView
        residences={residences}
        studios={studios}
        stays={stays}
        reservations={reservations}
        traveler={demoTraveler}
        onSubmitWebReservation={(res) =>
          handleAddReservation(res, `${res.client_name} (Web)`)
        }
        onOpenTravelerSpace={() => setActiveSpace('traveler')}
        onOpenProSpace={() => setActiveSpace('pro')}
      />
    )
  }

  // =========================================================================
  // ESPACE 2 : ESPACE VOYAGEUR (« MES RÉSERVATIONS »)
  // =========================================================================
  if (activeSpace === 'traveler') {
    return (
      <>
        <TravelerSpaceView
          traveler={demoTraveler}
          reservations={reservations}
          stays={stays}
          payments={payments}
          residences={residences}
          onCancelReservation={(id) =>
            handleCancelReservation(id, `${demoTraveler.name} (Voyageur)`)
          }
          onOpenReceipt={(p) => setActiveReceipt(p)}
          onBackToCatalog={() => setActiveSpace('public')}
        />
        {activeReceipt && (
          <ReceiptModal
            payment={activeReceipt}
            residence={receiptResidence}
            onClose={() => setActiveReceipt(null)}
          />
        )}
      </>
    )
  }

  // =========================================================================
  // ESPACE 4 : ADMINISTRATION PLATEFORME YAPLACE (DESIGN SYSTEM FERNLY)
  // =========================================================================
  if (activeSpace === 'platform') {
    const dark = fyTheme === 'dark'
    return (
      <MotionConfig reducedMotion="user">
        <div
          className={`fy-shell ${dark ? 'fy-dark' : ''} min-h-dvh w-full`}
          style={{ '--fy-a': fyAccent } as CSSProperties}
        >
          <div className="flex min-h-dvh w-full flex-col gap-3 p-3 sm:gap-[14px] sm:p-4 lg:p-5">
            <motion.header
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: E_OUT }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[var(--fy-muted)] px-4 py-3 sm:rounded-[26px] sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="min-w-0">
                  <strong className="block truncate text-[17px] font-semibold tracking-[-0.025em] text-[var(--fy-fg)]">
                    Administration Plateforme YaPlace
                  </strong>
                  <span className="block truncate text-[12px] text-[var(--fy-muted-fg)]">
                    Validation établissements, modération & gouvernance
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-1 rounded-full bg-[var(--fy-card)] p-1 sm:flex">
                  {FERNLY_ACCENTS.map((a) => {
                    const active = a.hex.toLowerCase() === fyAccent.toLowerCase()
                    return (
                      <button
                        key={a.id}
                        type="button"
                        title={`Accent ${a.label}`}
                        onClick={() => setFyAccent(a.hex)}
                        className={`grid h-7 w-7 place-items-center rounded-full text-white transition-transform hover:scale-105 ${
                          active ? 'ring-2 ring-[var(--fy-fg)] ring-offset-2 ring-offset-[var(--fy-card)]' : ''
                        }`}
                        style={{ background: a.hex }}
                      >
                        {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setFyTheme(dark ? 'light' : 'dark')}
                  aria-label={dark ? 'Mode clair' : 'Mode sombre'}
                  className="fy-focus grid h-10 w-10 place-items-center rounded-full bg-[var(--fy-card)] text-[var(--fy-fg)]"
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fy-soft)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--fy-text)]">
                  <ShieldCheck className="h-4 w-4" />
                  Super Admin YaPlace
                </span>
              </div>
            </motion.header>

            <main className="fy-scroll flex-1 rounded-[22px] bg-[var(--fy-muted)] px-3 pb-10 pt-6 sm:rounded-[26px] sm:px-6">
              <OdaceAdminView
                organizations={organizations}
                residences={residences}
                studios={studios}
                moderationEvents={moderationEvents}
                onModerateResidence={handleModerateResidence}
                onOpenPublicCatalog={() => setActiveSpace('public')}
              />
            </main>
          </div>
        </div>
      </MotionConfig>
    )
  }

  // =========================================================================
  // ESPACE 3 : ESPACE PROFESSIONNEL (HOTELLA × THE ROYAL)
  // =========================================================================
  if (!isLoggedIn) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f5f7f7] px-4">
        <div className="w-full max-w-md rounded-[14px] border border-[#e3e8ec] bg-white p-8 text-center shadow-[0_8px_28px_rgba(27,34,38,0.06)]">
          <p className="m-0 text-[22px] font-extrabold text-[#006b5a]">YaPlace</p>
          <h1 className="m-0 mt-3 text-[22px] font-bold text-[#1a1a1a]">Vous êtes déconnecté</h1>
          <p className="m-0 mt-1.5 text-[14px] text-[#595959]">
            Connectez-vous pour accéder à votre espace.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href="/connexion"
              className="inline-flex w-full items-center justify-center rounded-[8px] bg-[#006b5a] px-5 py-3 text-[14px] font-bold text-white no-underline hover:bg-[#005245]"
            >
              Se connecter
            </a>
            <button
              type="button"
              onClick={() => setActiveSpace('public')}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-[8px] border border-[#c8d1d6] bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#1a1a1a] hover:bg-[#f4f7f7]"
            >
              Retour à l’accueil
            </button>
          </div>
        </div>
      </div>
    )
  }

  const activeResObj = orgResidences.find((r) => r.id === effectiveResidenceId)
  const currentResidenceTitle =
    effectiveResidenceId === 'all'
      ? `Tous les sites — ${currentUser.organization_name}`
      : activeResObj?.name || 'Établissement'

  const totalRevenue = filteredPayments.reduce((acc, p) => acc + p.amount, 0)
  const defaultResId =
    effectiveResidenceId !== 'all' ? effectiveResidenceId : orgResidences[0]?.id || 'res-01'
  const pendingCount = filteredReservations.filter((r) => r.status === 'pending').length

  const notifications: NotificationItem[] = [
    ...filteredReservations
      .filter((r) => r.status === 'pending')
      .map((r) => ({
        id: `notif-res-${r.id}`,
        title: `Demande ${r.channel === 'web' ? 'web ' : ''}à confirmer — Logement ${r.studio_number}`,
        detail: `${r.client_name} • ${r.duration_value} nuit(s) (${formatFCFA(r.estimated_amount)})`,
        kind: 'pending' as const,
        onClick: () => handleNavigate('reservations', { reservationFilter: 'En attente' }),
      })),
    ...filteredStudios
      .filter((s) => s.status === 'cleaning')
      .map((s) => ({
        id: `notif-clean-${s.id}`,
        title: `Ménage à valider — ${s.name}`,
        detail: s.cleaning_notes || s.note || 'Logement libéré en attente de remise en état',
        kind: 'cleaning' as const,
        onClick: () => handleNavigate('studios', { studioFilter: 'En nettoyage' }),
      })),
    ...(currentUser.role !== 'housekeeping'
      ? filteredStays
          .filter(
            (s) =>
              (s.status === 'active' || s.status === 'completed_with_balance') &&
              s.balance_due > 0
          )
          .map((s) => ({
            id: `notif-bal-${s.id}`,
            title: `Solde à encaisser — Logement ${s.studio_number}`,
            detail: `${s.client_name} • Reliquat de ${formatFCFA(s.balance_due)}`,
            kind: 'balance' as const,
            onClick: () => handleNavigate('payments'),
          }))
      : []),
  ]

  const occupiedStudiosCount = filteredStudios.filter((s) => s.status === 'occupied').length

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`fy-shell ${fyTheme === 'dark' ? 'fy-dark' : ''} w-full`}
        style={{ '--fy-a': fyAccent } as CSSProperties}
      >
        <div className="flex min-h-dvh w-full gap-3 p-3 sm:gap-[14px] sm:p-4 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:p-4">
          <Sidebar
            view={view}
            setView={(v) => handleNavigate(v)}
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            residences={orgResidences}
            selectedResidenceId={effectiveResidenceId}
            onSelectResidence={setSelectedResidenceId}
            studiosCount={filteredStudios.length}
            occupiedCount={occupiedStudiosCount}
            pendingCount={pendingCount}
            currentUser={currentUser}
            onOpenPublicCatalog={() => setActiveSpace('public')}
            onLogout={() => setIsLoggedIn(false)}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
            <TopBar
              onMenu={() => setMenuOpen(true)}
              currentUser={currentUser}
              onSwitchUser={handleSwitchUser}
              onLogout={() => setIsLoggedIn(false)}
              residenceName={currentResidenceTitle}
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
              onGlobalSearchSubmit={handleGlobalSearchSubmit}
              onNewReservation={() => {
                setOpenNewReservationToken((n) => n + 1)
                setView('reservations')
              }}
              notifications={notifications}
              theme={fyTheme}
              onToggleTheme={() => setFyTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              accent={fyAccent}
              onSelectAccent={setFyAccent}
            />

            <main className="fy-scroll min-w-0 flex-1 rounded-[22px] bg-[var(--fy-muted)] px-3 pb-10 pt-5 sm:rounded-[26px] sm:px-6 sm:pt-6 lg:min-h-0 lg:overflow-y-auto">
              <PageHeader
                view={view}
                currentUser={currentUser}
                residenceName={currentResidenceTitle}
                onNewReservation={() => {
                  setOpenNewReservationToken((n) => n + 1)
                  setView('reservations')
                }}
                onQuickCheckin={() => {
                  setActiveReservationForCheckin(null)
                  setActiveClientForCheckin(null)
                  setPreselectedStudioId(null)
                  setView('checkin')
                }}
              />

            {view === 'dashboard' && (
              <DashboardView
                studios={filteredStudios}
                allStudios={orgStudios}
                stays={filteredStays}
                payments={filteredPayments}
                allPayments={orgPayments}
                expenses={filteredExpenses}
                allExpenses={orgExpenses}
                visitors={filteredVisitors}
                reservations={filteredReservations}
                residences={orgResidences}
                selectedResidenceId={effectiveResidenceId}
                onSelectResidence={setSelectedResidenceId}
                currentUser={currentUser}
                onNavigate={handleNavigate}
                onCheckoutStudio={handleOpenCheckout}
                onCheckInFromReservation={(res) => {
                  setActiveClientForCheckin(null)
                  setPreselectedStudioId(null)
                  setActiveReservationForCheckin(res)
                  setView('checkin')
                }}
                onConfirmReservation={handleConfirmReservation}
                onCancelReservation={(id) => handleCancelReservation(id)}
                onValidateCleaning={handleValidateCleaning}
              />
            )}

            {view === 'studios' && (
              <StudiosView
                key={`studios-${studioInitialFilter}-${currentUser.id}`}
                studios={filteredStudios}
                residences={orgResidences}
                selectedResidenceId={effectiveResidenceId}
                currentUser={currentUser}
                initialFilter={studioInitialFilter}
                initialQuery={globalSearch}
                onAddStudio={handleAddStudio}
                onUpdateStudioPrice={handleUpdateStudioPrice}
                onTogglePublish={handleTogglePublish}
                onValidateCleaning={handleValidateCleaning}
                onSetMaintenance={handleSetMaintenance}
                onCheckinStudio={(studioId) => {
                  setActiveReservationForCheckin(null)
                  setActiveClientForCheckin(null)
                  setPreselectedStudioId(studioId)
                  setView('checkin')
                }}
                onCheckoutStudio={handleOpenCheckout}
              />
            )}

            {view === 'checkin' && (
              <CheckinWizard
                key={
                  activeClientForCheckin?.id ||
                  activeReservationForCheckin?.id ||
                  preselectedStudioId ||
                  'standard-checkin'
                }
                studios={filteredStudios}
                clients={orgClients}
                initialReservation={activeReservationForCheckin}
                initialClient={activeClientForCheckin}
                initialStudioId={preselectedStudioId}
                onComplete={handleCompleteCheckin}
                onCancel={() => {
                  setActiveReservationForCheckin(null)
                  setActiveClientForCheckin(null)
                  setPreselectedStudioId(null)
                  setView('dashboard')
                }}
              />
            )}

            {view === 'reservations' && (
              <ReservationsView
                key={`res-${activeClientForReservation?.id || reservationInitialFilter}-${openNewReservationToken}`}
                reservations={filteredReservations}
                stays={filteredStays}
                studios={filteredStudios}
                clients={orgClients}
                initialClient={activeClientForReservation}
                initialFilter={reservationInitialFilter}
                initialQuery={globalSearch}
                openModalOnMount={openNewReservationToken > 0}
                onAddReservation={(res) => handleAddReservation(res)}
                onConfirmReservation={handleConfirmReservation}
                onCheckInFromReservation={(res) => {
                  setActiveClientForCheckin(null)
                  setPreselectedStudioId(null)
                  setActiveReservationForCheckin(res)
                  setView('checkin')
                }}
                onCancelReservation={(id) => handleCancelReservation(id)}
                onClearInitialClient={() => setActiveClientForReservation(null)}
              />
            )}

            {view === 'clients' && (
              <ClientsView
                clients={orgClients}
                stays={orgStays}
                initialQuery={globalSearch}
                onAddClient={(c) =>
                  setClients((prev) => [
                    { ...c, organization_id: currentUser.organization_id },
                    ...prev,
                  ])
                }
                onToggleRegular={(id) =>
                  setClients((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, is_regular: !c.is_regular } : c))
                  )
                }
                onCheckInClient={
                  canPerformAction(currentUser, 'checkin')
                    ? (client) => {
                        setActiveReservationForCheckin(null)
                        setPreselectedStudioId(null)
                        setActiveClientForCheckin(client)
                        setView('checkin')
                      }
                    : undefined
                }
              />
            )}

            {view === 'payments' && (
              <PaymentsView
                payments={filteredPayments}
                studios={filteredStudios}
                stays={filteredStays}
                reservations={filteredReservations}
                canRecord={canPerformAction(currentUser, 'checkin')}
                onAddPayment={handleAddPayment}
                onOpenReceipt={(p) => setActiveReceipt(p)}
              />
            )}

            {view === 'expenses' && (
              <ExpensesView
                expenses={filteredExpenses}
                totalRevenue={totalRevenue}
                onAddExpense={(exp) => {
                  const enriched = {
                    ...exp,
                    organization_id: currentUser.organization_id,
                    residence_id: exp.residence_id || defaultResId,
                  }
                  setExpenses((prev) => [enriched, ...prev])
                  appendAudit(
                    'EXPENSE_RECORDED',
                    'EXPENSE',
                    `Dépense « ${enriched.title} » (${formatFCFA(enriched.amount)})${enriched.receipt_ref ? ` — Réf. ${enriched.receipt_ref}` : ''}.`,
                    { resId: enriched.residence_id, entityId: enriched.id }
                  )
                }}
                currentUser={currentUser}
              />
            )}

            {view === 'visitors' && (
              <VisitorsView
                visitors={filteredVisitors}
                studios={filteredStudios}
                onAddVisitor={(v) => {
                  const matchedStudio = orgStudios.find((s) => s.number === v.studio_number)
                  const enriched = {
                    ...v,
                    organization_id: currentUser.organization_id,
                    residence_id: v.residence_id || matchedStudio?.residence_id || defaultResId,
                    studio_id: matchedStudio?.id,
                  }
                  setVisitors((prev) => [enriched, ...prev])
                  appendAudit(
                    'VISITOR_ENTRY',
                    'VISITOR',
                    `Entrée visiteur ${enriched.full_name} pour ${enriched.client_visited} (${matchedStudio?.name || enriched.studio_number}).`,
                    { resId: enriched.residence_id, entityId: enriched.id }
                  )
                }}
                onMarkDeparted={(id) =>
                  setVisitors((prev) =>
                    prev.map((v) =>
                      v.id === id
                        ? { ...v, status: 'parti', exit_time: new Date().toISOString() }
                        : v
                    )
                  )
                }
              />
            )}

            {view === 'admin' && currentUser.role === 'admin' && (
              <AdminView
                residences={orgResidences}
                studios={orgStudios}
                auditLogs={orgAuditLogs}
                users={demoUsers.filter((u) => u.organization_id === currentUser.organization_id)}
                onAddResidence={handleAddResidence}
                onAddStudio={handleAddStudio}
                onUpdateStudioPrice={handleUpdateStudioPrice}
              />
            )}
            </main>
          </div>
        </div>

        {activeReceipt && (
          <ReceiptModal
            payment={activeReceipt}
            residence={receiptResidence}
            stayDetails={
              receiptStay
                ? {
                    duration: `${receiptStay.duration_value} ${receiptStay.duration_type === 'days' ? 'nuit(s)' : receiptStay.duration_type}`,
                    total_amount: receiptStay.total_amount,
                    balance_due: receiptStay.balance_due,
                  }
                : undefined
            }
            onClose={() => setActiveReceipt(null)}
          />
        )}

        {checkoutData && (
          <CheckoutModal
            studio={checkoutData.studio}
            stay={checkoutData.stay}
            onClose={() => setCheckoutData(null)}
            onComplete={handleCompleteCheckout}
          />
        )}
      </div>
    </MotionConfig>
  )
}

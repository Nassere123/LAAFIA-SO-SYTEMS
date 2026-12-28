'use client'

import { useState } from 'react'
import {
  ArrowRight,
  BedDouble,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  DoorOpen,
  Globe,
  House,
  LogOut,
  MapPin,
  Menu,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'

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

function SpaceSwitcherBar({
  activeSpace,
  onSelectSpace,
  pendingWebCount,
  pendingOdaceCount,
}: {
  activeSpace: AppSpace
  onSelectSpace: (space: AppSpace) => void
  pendingWebCount: number
  pendingOdaceCount: number
}) {
  return (
    <div className="space-switcher-bar" role="region" aria-label="Sélecteur d'espaces prototype">
      <div className="space-switcher-inner">
        <div className="space-switcher-tabs">
          <button
            type="button"
            className={`space-tab-btn ${activeSpace === 'public' ? 'active' : ''}`}
            onClick={() => onSelectSpace('public')}
          >
            <Globe />
            <span>Catalogue Public</span>
          </button>
          <button
            type="button"
            className={`space-tab-btn ${activeSpace === 'traveler' ? 'active' : ''}`}
            onClick={() => onSelectSpace('traveler')}
          >
            <UserRound />
            <span>Espace Voyageur</span>
          </button>
          <button
            type="button"
            className={`space-tab-btn ${activeSpace === 'pro' ? 'active' : ''}`}
            onClick={() => onSelectSpace('pro')}
          >
            <Building2 />
            <span>
              Espace Pro{pendingWebCount > 0 ? ` (${pendingWebCount})` : ''}
            </span>
          </button>
          <button
            type="button"
            className={`space-tab-btn ${activeSpace === 'platform' ? 'active' : ''}`}
            onClick={() => onSelectSpace('platform')}
          >
            <ShieldCheck />
            <span>
              Plateforme ODACE{pendingOdaceCount > 0 ? ` (${pendingOdaceCount})` : ''}
            </span>
          </button>
        </div>
        <span className="space-switcher-hint">
          <Sparkles size={13} /> Prototype unifié : même inventaire temps réel entre web & réception
        </span>
      </div>
    </div>
  )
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
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const todayFormatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Abidjan',
  }).format(new Date())
  const todayLabel = todayFormatted.charAt(0).toUpperCase() + todayFormatted.slice(1)
  const canCreateRes = canPerformAction(currentUser, 'add_reservation')

  return (
    <div className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <button
            type="button"
            className="mobile-menu"
            onClick={onMenu}
            aria-label="Ouvrir le menu"
          >
            <Menu size={18} />
          </button>
          <div className="topbar-establishment">
            <strong title={residenceName}>{residenceName}</strong>
            <small>{todayLabel} • Abidjan</small>
          </div>
        </div>

        <form className="topbar-search" onSubmit={onGlobalSearchSubmit} role="search">
          <Search />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Rechercher un client, un logement ou une réservation..."
            aria-label="Recherche globale"
          />
        </form>

        <div className="header-actions">
          {canCreateRes && (
            <button
              type="button"
              className="primary-button"
              onClick={onNewReservation}
              title="Créer une nouvelle réservation"
            >
              <Plus />
              <span className="topbar-cta-label">Nouvelle réservation</span>
            </button>
          )}

          {/* Notifications */}
          <div className="notif-menu-container">
            <button
              type="button"
              className="icon-button"
              aria-label={`Notifications (${notifications.length})`}
              aria-expanded={notifOpen}
              onClick={() => {
                setNotifOpen(!notifOpen)
                setProfileDropdownOpen(false)
              }}
            >
              <Bell />
              {notifications.length > 0 && (
                <span className="notif-badge">{notifications.length}</span>
              )}
            </button>

            {notifOpen && (
              <div className="notif-dropdown-panel" onClick={(e) => e.stopPropagation()}>
                <div className="notif-dropdown-header">
                  <strong>Événements à traiter</strong>
                  <span>{notifications.length} actif(s)</span>
                </div>
                <div className="notif-list">
                  {notifications.length > 0 ? (
                    notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotifOpen(false)
                          item.onClick()
                        }}
                      >
                        <span className="notif-item-icon">
                          {item.kind === 'pending' ? (
                            <CalendarDays />
                          ) : item.kind === 'cleaning' ? (
                            <Sparkles />
                          ) : (
                            <WalletCards />
                          )}
                        </span>
                        <div>
                          <strong>{item.title}</strong>
                          <small>{item.detail}</small>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="empty-list" style={{ padding: '24px 16px' }}>
                      Aucune alerte en attente.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Menu profil & RBAC multi-exploitants */}
          <div className="profile-menu-container">
            <button
              type="button"
              className="profile"
              aria-expanded={profileDropdownOpen}
              onClick={() => {
                setProfileDropdownOpen(!profileDropdownOpen)
                setNotifOpen(false)
              }}
              title="Changer de compte démo (Multi-exploitants & RBAC)"
            >
              <span className="avatar">{currentUser.avatarInitials}</span>
              <span className="profile-copy">
                <strong>{currentUser.name}</strong>
                <small>{currentUser.roleLabel}</small>
              </span>
              <ChevronDown />
            </button>

            {profileDropdownOpen && (
              <div className="profile-dropdown-panel" onClick={(e) => e.stopPropagation()}>
                <h4>Comptes démo (Multi-organisations)</h4>
                {demoUsers
                  .filter((u) => u.role !== 'platform_admin')
                  .map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className={`profile-role-option ${currentUser.id === user.id ? 'active' : ''}`}
                      onClick={() => {
                        onSwitchUser(user)
                        setProfileDropdownOpen(false)
                      }}
                    >
                      <span className="avatar-mini">{user.avatarInitials}</span>
                      <div>
                        <strong>{user.name}</strong>
                        <small>
                          {user.roleLabel} • {user.roleBadge}
                        </small>
                      </div>
                    </button>
                  ))}
                <button
                  type="button"
                  className="profile-logout-btn"
                  onClick={() => {
                    setProfileDropdownOpen(false)
                    onLogout()
                  }}
                >
                  <LogOut />
                  <span>Se déconnecter</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function PageHeader({
  view,
  currentUser,
  residenceName,
}: {
  view: string
  currentUser: UserProfile
  residenceName: string
}) {
  const titles: Record<string, string> = {
    dashboard: `Tableau de bord — ${currentUser.name.split(' ')[0]}`,
    studios: 'Hébergements, Ménage & Publication',
    checkin: 'Enregistrement d’arrivée (Check-in)',
    reservations: 'Réservations & Planning',
    clients: 'Répertoire des clients',
    payments: 'Caisse & Encaissements',
    expenses:
      currentUser.role === 'receptionist' ? 'Achats & Fournitures' : 'Dépenses & Exploitation',
    visitors: 'Registre des visiteurs',
    admin: 'Établissements, Tarifs & Audit',
  }

  const subtitles: Record<string, string> = {
    dashboard: `Vue opérationnelle du jour pour ${residenceName}.`,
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

  const eyebrows: Record<string, string> = {
    dashboard: currentUser.organization_name || 'Espace professionnel',
    studios: 'Inventaire & Ménage',
    checkin: 'Accueil comptoir',
    reservations: 'Planning unifié',
    clients: 'Base clients',
    payments: 'Trésorerie & Reçus',
    expenses: currentUser.role === 'receptionist' ? 'Petite caisse' : 'Finances',
    visitors: 'Sécurité',
    admin: 'Gestion du parc',
  }

  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{eyebrows[view] ?? 'Laafia So'}</p>
        <h1>{titles[view] ?? 'Tableau de bord'}</h1>
        <p className="subtitle">{subtitles[view] ?? subtitles.dashboard}</p>
      </div>
    </header>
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
  pendingCount,
  currentUser,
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
  pendingCount: number
  currentUser: UserProfile
  onLogout: () => void
}) {
  const [propertyDropdownOpen, setPropertyDropdownOpen] = useState(false)

  const activeRes = residences.find((r) => r.id === selectedResidenceId)
  const isGlobal = selectedResidenceId === 'all'
  const canSwitchSite =
    (currentUser.role === 'manager' || currentUser.role === 'admin') && residences.length > 1
  const isHousekeeping = currentUser.role === 'housekeeping'

  const operationItems = isHousekeeping
    ? [
        { label: 'Tableau de bord', icon: House, view: 'dashboard' },
        { label: 'Chambres & Ménage', icon: BedDouble, view: 'studios', badge: studiosCount },
      ]
    : [
        { label: 'Tableau de bord', icon: House, view: 'dashboard' },
        { label: 'Hébergements', icon: BedDouble, view: 'studios', badge: studiosCount },
        {
          label: 'Réservations & Planning',
          icon: CalendarDays,
          view: 'reservations',
          badge: pendingCount > 0 ? pendingCount : undefined,
        },
        ...(canPerformAction(currentUser, 'checkin')
          ? [{ label: 'Check-in comptoir', icon: DoorOpen, view: 'checkin' }]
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
  }) => (
    <button
      key={itemView}
      type="button"
      className={`nav-item ${view === itemView ? 'active' : ''}`}
      onClick={() => {
        setView(itemView)
        onClose()
      }}
    >
      <Icon />
      <span>{label}</span>
      {typeof badge === 'number' && <span className="nav-pill">{badge}</span>}
    </button>
  )

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Menu principal">
        <div className="brand brand-logo-main">
          <div className="brand-lockup">
            <img src="/logo.png" alt="Laafia So" className="sidebar-main-logo" />
            <div className="brand-text">
              <strong>Laafia So</strong>
              <span>{currentUser.organization_name || 'Gestion hôtelière'}</span>
            </div>
          </div>
          <button
            type="button"
            className="close-sidebar"
            onClick={onClose}
            aria-label="Fermer le menu"
          >
            <X size={16} />
          </button>
        </div>

        {/* Sélecteur d'établissement (strictement limité à l'organisation de l'utilisateur) */}
        <div className="property-selector-wrap">
          <button
            type="button"
            className="property-selector-btn"
            onClick={() => canSwitchSite && setPropertyDropdownOpen(!propertyDropdownOpen)}
            title={
              canSwitchSite
                ? 'Changer d’établissement dans votre organisation'
                : 'Établissement assigné'
            }
          >
            <span className="property-icon">
              {isGlobal ? <Building2 /> : <House />}
            </span>
            <div className="property-info">
              <strong>
                {isGlobal
                  ? `Tous mes sites (${residences.length})`
                  : activeRes?.name || 'Établissement'}
              </strong>
              <small>
                {isGlobal
                  ? currentUser.organization_name
                  : `${activeRes?.neighborhood ? `${activeRes.neighborhood}, ` : ''}${activeRes?.city}`}
              </small>
            </div>
            {canSwitchSite && <ChevronDown />}
          </button>

          {propertyDropdownOpen && canSwitchSite && (
            <div className="property-dropdown-menu" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className={`property-dropdown-item ${selectedResidenceId === 'all' ? 'active' : ''}`}
                onClick={() => {
                  onSelectResidence('all')
                  setPropertyDropdownOpen(false)
                }}
              >
                <span className="property-dropdown-item-label">
                  <Building2 />
                  Tous mes établissements
                </span>
                <span className="badge">Org</span>
              </button>
              {residences.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  className={`property-dropdown-item ${selectedResidenceId === res.id ? 'active' : ''}`}
                  onClick={() => {
                    onSelectResidence(res.id)
                    setPropertyDropdownOpen(false)
                  }}
                >
                  <span className="property-dropdown-item-label">
                    <MapPin />
                    {res.name}
                  </span>
                  <span className="badge">{res.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Navigation principale">
          <div className="nav-section">
            <p className="nav-label">Exploitation</p>
            {operationItems.map(renderNavItem)}
          </div>

          {financeItems.length > 0 && (
            <div className="nav-section">
              <p className="nav-label">Caisse & Sécurité</p>
              {financeItems.map(renderNavItem)}
            </div>
          )}

          {currentUser.role === 'admin' && (
            <div className="nav-section">
              <p className="nav-label">Mon organisation</p>
              {renderNavItem({
                label: 'Établissements & Audit',
                icon: Settings,
                view: 'admin',
              })}
            </div>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="support-note">
            <span className="support-icon">
              <Sparkles />
            </span>
            <div>
              <strong>{currentUser.roleBadge}</strong>
              <small>{studiosCount} hébergement(s) autorisé(s)</small>
            </div>
          </div>

          <button type="button" className="nav-item logout" onClick={onLogout}>
            <LogOut />
            <span>Se déconnecter</span>
          </button>
        </div>
      </aside>
    </>
  )
}

function LoginView({ onLogin }: { onLogin: (user: UserProfile) => void }) {
  const [identifier, setIdentifier] = useState('admin.laafiaso')
  const [password, setPassword] = useState('demo1234')
  const [loginError, setLoginError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    const matched = demoUsers.find(
      (u) => u.username.toLowerCase() === identifier.trim().toLowerCase()
    )
    if (!matched || !password.trim()) {
      setLoginError('Identifiant inconnu ou mot de passe manquant. Aucune session ouverte.')
      return
    }
    onLogin(matched)
  }

  return (
    <main className="login-shell">
      <section className="login-hero">
        <div className="login-hero-brand">
          <img src="/logo.png" alt="Laafia So" />
          <div>
            <strong>Laafia So</strong>
            <span>Plateforme de réservation & gestion hôtelière</span>
          </div>
        </div>

        <div className="login-hero-copy">
          <p className="eyebrow">Côte d&apos;Ivoire • Multi-exploitants</p>
          <h2>Un seul planning pour vos réservations en ligne et votre comptoir.</h2>
          <p>
            Chaque exploitant dispose d’un espace isolé pour ses établissements, ses équipes, ses
            encaissements en FCFA et ses publications sur le catalogue Laafia So.
          </p>
        </div>

        <div className="login-hero-points">
          <div>
            <strong>Multi-org</strong>
            <small>Données 100 % cloisonnées</small>
          </div>
          <div>
            <strong>XOF / FCFA</strong>
            <small>Wave, OM, MTN, Espèces</small>
          </div>
          <div>
            <strong>RBAC</strong>
            <small>6 profils distincts</small>
          </div>
        </div>
      </section>

      <div className="login-panel-wrap">
        <section className="login-card" aria-labelledby="login-title">
          <div className="login-heading">
            <p className="eyebrow">Mode Prototype</p>
            <h1 id="login-title">Connexion</h1>
            <p>Choisissez un profil de démonstration ou saisissez un identifiant valide.</p>
          </div>

          <div className="demo-login-grid">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                className="demo-login-card"
                onClick={() => onLogin(u)}
              >
                <span className="avatar-badge">{u.avatarInitials}</span>
                <strong>{u.name}</strong>
                <small>{u.roleLabel}</small>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {loginError && <div className="form-error">{loginError}</div>}
            <label>
              Identifiant
              <input
                name="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                placeholder="admin.laafiaso / aminata.bassam / mariam.reception"
                required
              />
            </label>
            <label>
              Mot de passe
              <input
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <button className="primary-button login-button" type="submit">
              <span>Se connecter</span>
              <ArrowRight />
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}

export default function Page() {
  // Espace actif : 'public' pour ouvrir directement sur le catalogue de réservation hôtelier
  const [activeSpace, setActiveSpace] = useState<AppSpace>('public')
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [currentUser, setCurrentUser] = useState<UserProfile>(demoUsers[0]) // Propriétaire Groupe Laafia So
  const [view, setView] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')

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
    appendAudit('RESIDENCE_CREATED', 'RESIDENCE', `Création établissement ${enriched.name} (soumis à validation ODACE).`, {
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
          performed_by: 'Admin ODACE',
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
      <>
        <SpaceSwitcherBar
          activeSpace={activeSpace}
          onSelectSpace={setActiveSpace}
          pendingWebCount={pendingWebCount}
          pendingOdaceCount={pendingOdaceCount}
        />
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
      </>
    )
  }

  // =========================================================================
  // ESPACE 2 : ESPACE VOYAGEUR (« MES RÉSERVATIONS »)
  // =========================================================================
  if (activeSpace === 'traveler') {
    return (
      <>
        <SpaceSwitcherBar
          activeSpace={activeSpace}
          onSelectSpace={setActiveSpace}
          pendingWebCount={pendingWebCount}
          pendingOdaceCount={pendingOdaceCount}
        />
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
  // ESPACE 4 : ADMINISTRATION PLATEFORME ODACE (SÉPARÉE DE /PRO)
  // =========================================================================
  if (activeSpace === 'platform') {
    return (
      <>
        <SpaceSwitcherBar
          activeSpace={activeSpace}
          onSelectSpace={setActiveSpace}
          pendingWebCount={pendingWebCount}
          pendingOdaceCount={pendingOdaceCount}
        />
        <div className="public-shell">
          <header className="public-header">
            <div className="public-header-inner">
              <div className="brand-lockup">
                <img src="/logo.png" alt="Laafia So" className="sidebar-main-logo" />
                <div className="brand-text">
                  <strong>Administration Plateforme ODACE</strong>
                  <span>Validation établissements, modération & gouvernance</span>
                </div>
              </div>
              <span className="role-badge admin">Super Admin ODACE</span>
            </div>
          </header>
          <main className="page-container">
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
      </>
    )
  }

  // =========================================================================
  // ESPACE 3 : ESPACE PROFESSIONNEL (HOTELLA × THE ROYAL)
  // =========================================================================
  if (!isLoggedIn) {
    return (
      <>
        <SpaceSwitcherBar
          activeSpace={activeSpace}
          onSelectSpace={setActiveSpace}
          pendingWebCount={pendingWebCount}
          pendingOdaceCount={pendingOdaceCount}
        />
        <LoginView
          onLogin={(user) => {
            handleSwitchUser(user)
            setIsLoggedIn(true)
          }}
        />
      </>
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

  return (
    <>
      <SpaceSwitcherBar
        activeSpace={activeSpace}
        onSelectSpace={setActiveSpace}
        pendingWebCount={pendingWebCount}
        pendingOdaceCount={pendingOdaceCount}
      />

      <div className="app-shell">
        <Sidebar
          view={view}
          setView={(v) => handleNavigate(v)}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          residences={orgResidences}
          selectedResidenceId={effectiveResidenceId}
          onSelectResidence={setSelectedResidenceId}
          studiosCount={filteredStudios.length}
          pendingCount={pendingCount}
          currentUser={currentUser}
          onLogout={() => setIsLoggedIn(false)}
        />

        <main className="main-content">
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
          />

          <div className="page-container">
            <PageHeader
              view={view}
              currentUser={currentUser}
              residenceName={currentResidenceTitle}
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
        </main>
      </div>
    </>
  )
}

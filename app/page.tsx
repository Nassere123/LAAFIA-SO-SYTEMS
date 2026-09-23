'use client'

import { useState } from 'react'
import {
  ArrowRight,
  BedDouble,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  DoorOpen,
  House,
  LogOut,
  MapPin,
  Menu,
  Plus,
  ReceiptText,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  WalletCards,
  X,
  CheckCircle2,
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
  UserProfile,
} from '@/lib/types'
import {
  initialStudios,
  initialClients,
  initialStays,
  initialReservations,
  initialPayments,
  initialExpenses,
  initialVisitors,
  initialResidences,
  demoUsers,
  initialAuditLogs,
  formatFCFA,
} from '@/lib/store'

// Composants Modulaires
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

function StatusDot({ tone }: { tone: string }) {
  return <span className={`status-dot ${tone}`} aria-hidden="true" />
}

function PageHeader({
  view,
  onMenu,
  currentUser,
  onSwitchUser,
  onLogout,
  residenceName,
}: {
  view: string
  onMenu: () => void
  currentUser: UserProfile
  onSwitchUser: (user: UserProfile) => void
  onLogout: () => void
  residenceName: string
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)

  const titles: Record<string, string> = {
    dashboard: `Bonjour, ${currentUser.name.split(' ')[0]}`,
    studios: 'Studios & Disponibilités',
    checkin: 'Nouveau check-in',
    reservations: 'Gestion des réservations',
    clients: 'Répertoire des clients',
    payments: 'Caisse & Encaissements',
    expenses: currentUser.role === 'receptionist' ? 'Achats & Fournitures' : 'Dépenses & Rentabilité',
    visitors: 'Registre des visiteurs',
    admin: 'Administration & Configuration',
  }
  const subtitles: Record<string, string> = {
    dashboard: currentUser.role === 'receptionist'
      ? `Planning opérationnel, occupation des chambres et arrivées du jour — ${residenceName}.`
      : `Situation opérationnelle et financière — ${residenceName}.`,
    studios: 'Occupation en temps réel, check-in rapide et validation du nettoyage.',
    checkin: 'Enregistrez l’arrivée d’un client, attribuez un studio et émettez le reçu.',
    reservations: 'Planifiez les prochaines arrivées et prévenez les chevauchements.',
    clients: 'Fiches clients, coordonnées d’identité et historique des séjours passés.',
    payments: 'Journal des encaissements par Wave, Orange Money, MTN et espèces.',
    expenses: currentUser.role === 'receptionist'
      ? "Déclaration des petits achats du quotidien (savon, javel, papier toilette, produits d'entretien)."
      : 'Suivi des charges d’exploitation et calcul automatique du bénéfice net réel.',
    visitors: 'Registre de traçabilité pour la sécurité des résidents et des visiteurs.',
    admin: 'Gestion des sites, ajout dynamique de studios, grilles tarifaires et audit.',
  }

  return (
    <header className="page-header">
      <button className="mobile-menu" onClick={onMenu} aria-label="Ouvrir le menu">
        <Menu />
      </button>
      <div>
        <p className="eyebrow">Mardi 22 septembre 2026 • {residenceName}</p>
        <h1>{titles[view] ?? 'Tableau de bord'}</h1>
        <p className="subtitle">{subtitles[view] ?? subtitles.dashboard}</p>
      </div>
      <div className="header-actions">
        <button className="icon-button" aria-label="Notifications" title="Système de notifications actif">
          <Bell />
        </button>

        <div className="profile-menu-container">
          <div
            className="profile"
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            style={{ cursor: 'pointer' }}
            title="Changer de profil démo (Gérant / Admin / Réceptionniste)"
          >
            <span className="avatar">{currentUser.avatarInitials}</span>
            <span className="profile-copy">
              <strong>{currentUser.name}</strong>
              <small>{currentUser.roleLabel}</small>
            </span>
            <ChevronDown />
          </div>

          {profileDropdownOpen && (
            <div className="profile-dropdown-panel" onClick={(e) => e.stopPropagation()}>
              <h4>Changer de profil démo (RBAC)</h4>
              {demoUsers.map((user) => (
                <button
                  key={user.id}
                  className={`profile-role-option ${currentUser.id === user.id ? 'active' : ''}`}
                  onClick={() => {
                    onSwitchUser(user)
                    setProfileDropdownOpen(false)
                  }}
                >
                  <span className="avatar-mini">{user.avatarInitials}</span>
                  <div>
                    <strong>{user.name}</strong>
                    <small>{user.roleLabel}</small>
                  </div>
                </button>
              ))}
              <button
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
  currentUser: UserProfile
  onLogout: () => void
}) {
  const [propertyDropdownOpen, setPropertyDropdownOpen] = useState(false)

  const activeRes = residences.find((r) => r.id === selectedResidenceId)
  const isGlobal = selectedResidenceId === 'all'
  const isManagerOrAdmin = currentUser.role === 'manager' || currentUser.role === 'admin'

  const items = [
    { label: 'Tableau de bord', icon: House, view: 'dashboard' },
    { label: `Studios (${studiosCount})`, icon: BedDouble, view: 'studios' },
    { label: 'Réservations', icon: CalendarDays, view: 'reservations' },
    { label: 'Clients', icon: UsersRound, view: 'clients' },
    { label: 'Paiements', icon: WalletCards, view: 'payments' },
    {
      label: currentUser.role === 'receptionist' ? 'Achats & Fournitures' : 'Dépenses & Bénéfice',
      icon: ReceiptText,
      view: 'expenses',
    },
    { label: 'Visiteurs (Sécurité)', icon: UserRound, view: 'visitors' },
  ]

  if (currentUser.role === 'admin' || currentUser.role === 'manager') {
    items.push({
      label: 'Administration & Tarifs',
      icon: Settings,
      view: 'admin',
    })
  }

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand brand-logo-main">
        <img
          src="/logo.png"
          alt="Laafia So — Gestion de résidences meublées"
          className="sidebar-main-logo"
        />
        <button className="close-sidebar" onClick={onClose} aria-label="Fermer le menu">
          <X />
        </button>
      </div>

      {/* SÉLECTEUR DE SITE / RÉSIDENCE INTERACTIF */}
      <div className="property-selector-wrap">
        <button
          className="property-selector-btn"
          onClick={() => isManagerOrAdmin && setPropertyDropdownOpen(!propertyDropdownOpen)}
          title={isManagerOrAdmin ? 'Cliquer pour changer de site ou afficher la vue consolidée' : 'Site assigné'}
        >
          <span className="property-icon">
            {isGlobal ? <Building2 /> : <House />}
          </span>
          <div className="property-info">
            <strong>{isGlobal ? 'Toutes les résidences' : activeRes?.name || 'Résidence'}</strong>
            <small>
              {isGlobal
                ? 'Vue consolidée globale'
                : `${activeRes?.neighborhood ? `${activeRes.neighborhood}, ` : ''}${activeRes?.city}`}
            </small>
          </div>
          {isManagerOrAdmin && <ChevronDown />}
        </button>

        {propertyDropdownOpen && isManagerOrAdmin && (
          <div className="property-dropdown-menu" onClick={(e) => e.stopPropagation()}>
            <button
              className={`property-dropdown-item ${selectedResidenceId === 'all' ? 'active' : ''}`}
              onClick={() => {
                onSelectResidence('all')
                setPropertyDropdownOpen(false)
              }}
            >
              <span>🏢 Toutes les résidences (Consolidé)</span>
              <span className="badge">Global</span>
            </button>
            {residences.map((res) => (
              <button
                key={res.id}
                className={`property-dropdown-item ${selectedResidenceId === res.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectResidence(res.id)
                  setPropertyDropdownOpen(false)
                }}
              >
                <span>📍 {res.name}</span>
                <span className="badge">{res.code}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav aria-label="Navigation principale">
        <p className="nav-label">Gestion de la résidence</p>
        {items.map(({ label, icon: Icon, view: itemView }) => (
          <button
            key={itemView}
            className={`nav-item ${view === itemView ? 'active' : ''}`}
            onClick={() => {
              setView(itemView)
              onClose()
            }}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="support-note">
          <span className="support-icon">
            <Sparkles />
          </span>
          <div>
            <strong>{currentUser.roleBadge}</strong>
            <small>{studiosCount} studio(s) meublé(s)</small>
          </div>
        </div>

        <button className="nav-item logout" onClick={onLogout}>
          <LogOut />
          <span>Se déconnecter</span>
        </button>
      </div>
    </aside>
  )
}

function Metric({
  label,
  value,
  detail,
  icon: Icon,
  accent = false,
}: {
  label: string
  value: string
  detail: string
  icon: typeof CircleDollarSign
  accent?: boolean
}) {
  return (
    <div className={`metric ${accent ? 'accent' : ''}`}>
      <div className="metric-top">
        <span>{label}</span>
        <Icon />
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function StudioOverview({
  studios,
  onOpenStudios,
  onCheckoutStudio,
}: {
  studios: Studio[]
  onOpenStudios: () => void
  onCheckoutStudio: (studio: Studio) => void
}) {
  const availableCount = studios.filter((s) => s.status === 'available').length
  const occupiedCount = studios.filter((s) => s.status === 'occupied').length
  const reservedCount = studios.filter((s) => s.status === 'reserved').length
  const cleaningCount = studios.filter((s) => s.status === 'cleaning').length
  const maintenanceCount = studios.filter((s) => s.status === 'maintenance').length

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Libre'
      case 'occupied':
        return 'Occupé'
      case 'reserved':
        return 'Réservé'
      case 'cleaning':
        return 'Ménage'
      case 'maintenance':
        return 'Travaux'
      default:
        return status
    }
  }

  return (
    <section className="studio-overview section-block">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Occupation en temps réel</p>
          <h2>Parc des {studios.length} studios</h2>
        </div>
        <button className="text-button" onClick={onOpenStudios}>
          Voir la liste détaillée <ArrowRight />
        </button>
      </div>

      <div className="studio-grid">
        {studios.map((studio) => (
          <button
            className={`studio-tile tile-${studio.status}`}
            key={studio.id || studio.number}
            onClick={() => {
              if (studio.status === 'occupied') {
                onCheckoutStudio(studio)
              } else {
                onOpenStudios()
              }
            }}
            title={
              studio.status === 'occupied'
                ? `Cliquer pour gérer le check-out de ${studio.guest}`
                : `${studio.name} (${getStatusLabel(studio.status)})`
            }
          >
            <div>
              <div className="tile-top">
                <span className="studio-number">{studio.number}</span>
                <span className={`tile-status-tag tag-${studio.status}`}>
                  <StatusDot tone={studio.tone} />
                  {getStatusLabel(studio.status)}
                </span>
              </div>
              <strong className="studio-title">{studio.name}</strong>
            </div>

            <div>
              {studio.guest ? (
                <small className="studio-guest" title={`Occupant : ${studio.guest}`}>
                  👤 {studio.guest}
                </small>
              ) : (
                <small className="studio-info">
                  {studio.note || studio.price}
                </small>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="legend">
        <span className="legend-item tag-available">
          <StatusDot tone="available" /> Disponible <b>{availableCount}</b>
        </span>
        <span className="legend-item tag-occupied">
          <StatusDot tone="occupied" /> Occupé <b>{occupiedCount}</b>
        </span>
        <span className="legend-item tag-reserved">
          <StatusDot tone="reserved" /> Réservé <b>{reservedCount}</b>
        </span>
        <span className="legend-item tag-cleaning">
          <StatusDot tone="cleaning" /> À préparer <b>{cleaningCount}</b>
        </span>
        <span className="legend-item tag-maintenance">
          <StatusDot tone="maintenance" /> Maintenance <b>{maintenanceCount}</b>
        </span>
      </div>
    </section>
  )
}

function Dashboard({
  studios,
  allStudios,
  payments,
  allPayments,
  expenses,
  allExpenses,
  visitors,
  reservations,
  residences,
  selectedResidenceId,
  onSelectResidence,
  currentUser,
  setView,
  onCheckoutStudio,
}: {
  studios: Studio[]
  allStudios: Studio[]
  payments: Payment[]
  allPayments: Payment[]
  expenses: Expense[]
  allExpenses: Expense[]
  visitors: Visitor[]
  reservations: Reservation[]
  residences: Residence[]
  selectedResidenceId: string
  onSelectResidence: (id: string) => void
  currentUser: UserProfile
  setView: (view: string) => void
  onCheckoutStudio: (studio: Studio) => void
}) {
  const isGlobal = selectedResidenceId === 'all'

  const currentPayments = isGlobal ? allPayments : payments
  const currentExpenses = isGlobal ? allExpenses : expenses

  const caMois = currentPayments.reduce((acc, p) => acc + p.amount, 0)
  const totalDepenses = currentExpenses.reduce((acc, e) => acc + e.amount, 0)
  const beneficeNet = caMois - totalDepenses
  const clientsPresentsCount = studios.filter((s) => s.status === 'occupied').length
  const visiteursPresentsCount = visitors.filter((v) => v.status === 'present').length
  const isReceptionist = currentUser.role === 'receptionist'
  const studiosAvailableCount = studios.filter((s) => s.status === 'available').length
  const studiosCleaningCount = studios.filter((s) => s.status === 'cleaning' || s.status === 'maintenance').length
  const reservationsConfirmedCount = reservations.filter((r) => r.status === 'confirmed').length

  return (
    <>
      <div className="metrics">
        {isReceptionist ? (
          <>
            <Metric
              label="Studios Occupés"
              value={`${clientsPresentsCount} / ${studios.length}`}
              detail={`${studios.length > 0 ? Math.round((clientsPresentsCount / studios.length) * 100) : 0}% de taux d'occupation`}
              icon={BedDouble}
              accent
            />
            <Metric
              label="Studios Prêts & Libres"
              value={`${studiosAvailableCount}`}
              detail="Prêts pour nouveau check-in"
              icon={DoorOpen}
            />
            <Metric
              label="Ménage & Nettoyage"
              value={`${studiosCleaningCount}`}
              detail={studiosCleaningCount > 0 ? `${studiosCleaningCount} chambre(s) à préparer` : 'Toutes les chambres sont prêtes'}
              icon={Sparkles}
            />
            <Metric
              label="Visiteurs Présents"
              value={visiteursPresentsCount.toString()}
              detail={`${reservationsConfirmedCount} arrivée(s) confirmée(s)`}
              icon={UserRound}
            />
          </>
        ) : (
          <>
            <Metric
              label="Chiffre d’affaires encaissé"
              value={formatFCFA(caMois)}
              detail={isGlobal ? 'Cumul consolidé multi-sites' : 'Total encaissé sur ce site'}
              icon={CircleDollarSign}
              accent
            />
            <Metric
              label="Bénéfice net réel"
              value={formatFCFA(beneficeNet)}
              detail={`CA (${formatFCFA(caMois)}) - Dépenses (${formatFCFA(totalDepenses)})`}
              icon={WalletCards}
            />
            <Metric
              label="Clients résidents présents"
              value={clientsPresentsCount.toString()}
              detail={`${reservations.filter((r) => r.status === 'confirmed').length} arrivée(s) confirmée(s)`}
              icon={UsersRound}
            />
            <Metric
              label="Visiteurs présents"
              value={visiteursPresentsCount.toString()}
              detail="Registre de traçabilité actif"
              icon={UserRound}
            />
          </>
        )}
      </div>

      {/* SYNTHÈSE MULTI-RÉSIDENCES POUR GÉRANT OU ADMIN QUAND VUE GLOBALE */}
      {!isReceptionist && (isGlobal || currentUser.role === 'manager' || currentUser.role === 'admin') && (
        <section className="section-block" style={{ padding: '24px 26px', marginBottom: '20px' }}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Supervision consolidée du parc immobilier</p>
              <h2>Performances par Résidence & Site</h2>
            </div>
            {currentUser.role === 'admin' && (
              <button className="text-button" onClick={() => setView('admin')}>
                Gérer les sites <ArrowRight />
              </button>
            )}
          </div>

          <div className="table-responsive" style={{ borderRadius: '6px' }}>
            <table className="consolidated-sites-table">
              <thead>
                <tr>
                  <th>Site / Résidence</th>
                  <th>Ville & Quartier</th>
                  <th>Studios</th>
                  <th>Taux d'occup.</th>
                  <th>Total Encaissé</th>
                  <th>Dépenses</th>
                  <th>Bénéfice Net</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {residences.map((res) => {
                  const resStudios = allStudios.filter((s) => s.residence_id === res.id)
                  const resOcc = resStudios.filter((s) => s.status === 'occupied').length
                  const occRate = resStudios.length > 0 ? Math.round((resOcc / resStudios.length) * 100) : 0
                  const resCA = allPayments
                    .filter((p) => p.residence_id === res.id)
                    .reduce((a, b) => a + b.amount, 0)
                  const resExp = allExpenses
                    .filter((e) => e.residence_id === res.id)
                    .reduce((a, b) => a + b.amount, 0)
                  const resNet = resCA - resExp

                  return (
                    <tr key={res.id}>
                      <td>
                        <span className="site-pill">{res.code}</span> <strong>{res.name}</strong>
                      </td>
                      <td>
                        {res.neighborhood ? `${res.neighborhood}, ` : ''}
                        {res.city}
                      </td>
                      <td>
                        <strong>{resStudios.length}</strong> studios
                      </td>
                      <td>
                        <span
                          style={{
                            color: occRate > 50 ? 'var(--accent)' : 'inherit',
                            fontWeight: 600,
                          }}
                        >
                          {occRate}% ({resOcc}/{resStudios.length})
                        </span>
                      </td>
                      <td>{formatFCFA(resCA)}</td>
                      <td style={{ color: '#9b6b72' }}>{formatFCFA(resExp)}</td>
                      <td>
                        <strong style={{ color: resNet >= 0 ? '#4a706d' : '#9b6b72' }}>
                          {formatFCFA(resNet)}
                        </strong>
                      </td>
                      <td>
                        <button
                          className="secondary-btn"
                          onClick={() => onSelectResidence(res.id)}
                          title={`Filtrer uniquement sur ${res.name}`}
                        >
                          Voir ce site →
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <StudioOverview
        studios={studios}
        onOpenStudios={() => setView('studios')}
        onCheckoutStudio={onCheckoutStudio}
      />

      <div className="dashboard-bottom">
        <section className="arrivals section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Mouvements du jour</p>
              <h2>Arrivées et départs</h2>
            </div>
            <button className="text-button" onClick={() => setView('reservations')}>
              Tout voir <ArrowRight />
            </button>
          </div>

          <div className="movement">
            <span className="movement-time">14:00</span>
            <span className="movement-line arrival" />
            <div>
              <strong>Arrivée, Studio 03</strong>
              <p>Moussa Traoré, 2 nuits</p>
            </div>
            <span className="movement-status">À venir</span>
          </div>

          <div className="movement">
            <span className="movement-time">16:30</span>
            <span className="movement-line arrival" />
            <div>
              <strong>Arrivée, Studio 01</strong>
              <p>Clarisse Yao, 1 nuit</p>
            </div>
            <span className="movement-status">À venir</span>
          </div>

          <div className="movement">
            <span className="movement-time">11:20</span>
            <span className="movement-line departure" />
            <div>
              <strong>Départ, Studio 04</strong>
              <p>Oumar Koné, paiement reçu</p>
            </div>
            <span className="movement-status done">Terminé</span>
          </div>
        </section>

        <section className="quick-actions section-block">
          <p className="eyebrow">Raccourcis</p>
          <h2>Actions rapides</h2>

          <button className="action-row" onClick={() => setView('checkin')}>
            <span className="action-icon">
              <DoorOpen />
            </span>
            <span>
              <strong>Nouveau check-in</strong>
              <small>Enregistrer une arrivée client</small>
            </span>
            <ArrowRight />
          </button>

          <button className="action-row" onClick={() => setView('reservations')}>
            <span className="action-icon">
              <CalendarDays />
            </span>
            <span>
              <strong>Nouvelle réservation</strong>
              <small>Planifier un séjour à venir</small>
            </span>
            <ArrowRight />
          </button>

          <button className="action-row" onClick={() => setView('payments')}>
            <span className="action-icon">
              <WalletCards />
            </span>
            <span>
              <strong>Enregistrer un paiement</strong>
              <small>Wave, Orange Money ou espèces</small>
            </span>
            <ArrowRight />
          </button>

          <button className="action-row" onClick={() => setView('visitors')}>
            <span className="action-icon">
              <UserRound />
            </span>
            <span>
              <strong>Registre des visiteurs</strong>
              <small>Noter une entrée ou sortie</small>
            </span>
            <ArrowRight />
          </button>
        </section>
      </div>
    </>
  )
}

function LoginView({ onLogin }: { onLogin: (user: UserProfile) => void }) {
  const [identifier, setIdentifier] = useState('adama.kone')
  const [password, setPassword] = useState('password')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const matched = demoUsers.find(
      (u) => u.username.toLowerCase() === identifier.trim().toLowerCase()
    )
    onLogin(matched || demoUsers[0])
  }

  return (
    <main className="login-shell">
      <section className="login-card" style={{ width: 'min(100%, 540px)' }} aria-labelledby="login-title">
        <div className="login-brand" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <img
            src="/logo.png"
            alt="Laafia So Logo"
            style={{
              width: 72,
              height: 72,
              objectFit: 'contain',
              filter: 'drop-shadow(0 4px 14px rgba(224, 90, 42, 0.2))',
            }}
          />
          <div>
            <strong style={{ fontSize: 22, display: 'block', color: 'var(--ink)' }}>Laafia So</strong>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Plateforme SaaS de Gestion Multi-Résidences</span>
          </div>
        </div>
        <div className="login-heading">
          <p className="eyebrow">Accès Démo Immédiat</p>
          <h1 id="login-title">Bienvenue sur la plateforme</h1>
          <p>Choisissez un compte démo 1-clic pour explorer les fonctionnalités adaptées à chaque rôle :</p>
        </div>

        {/* CARTES ACCÈS RAPIDE 1-CLIC */}
        <div className="demo-login-grid" style={{ marginTop: '20px' }}>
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

        <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
          <label>
            Identifiant
            <input
              name="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              placeholder="adama.kone / admin.nassere / mariam.reception"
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
              placeholder="Votre mot de passe"
              required
            />
          </label>
          <button className="primary-button login-button" type="submit">
            Se connecter avec ce compte <ArrowRight />
          </button>
        </form>
        <small className="login-help">
          Contrôle d'accès sécurisé RBAC (Gérant, Administrateur, Réceptionniste)
        </small>
      </section>
    </main>
  )
}

export default function Page() {
  // États de l'application
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [currentUser, setCurrentUser] = useState<UserProfile>(demoUsers[0]) // Par défaut M. Adama Koné (Gérant)
  const [view, setView] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  // Données Multi-Sites & Administratives
  const [residences, setResidences] = useState<Residence[]>(initialResidences)
  const [selectedResidenceId, setSelectedResidenceId] = useState<string>('all')
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs)

  // Données interactives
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
  const [activeReservationForCheckin, setActiveReservationForCheckin] = useState<Reservation | null>(null)
  const [activeClientForCheckin, setActiveClientForCheckin] = useState<Client | null>(null)
  const [activeClientForReservation, setActiveClientForReservation] = useState<Client | null>(null)

  // Changement d'utilisateur (RBAC)
  const handleSwitchUser = (user: UserProfile) => {
    setCurrentUser(user)
    if (user.role === 'receptionist') {
      setSelectedResidenceId(user.residence_id || 'res-01')
      if (view === 'admin') setView('dashboard')
    } else {
      setSelectedResidenceId('all')
    }
  }

  // Filtrage des données par site actif
  const filteredStudios =
    selectedResidenceId === 'all'
      ? studios
      : studios.filter((s) => s.residence_id === selectedResidenceId)

  const filteredPayments =
    selectedResidenceId === 'all'
      ? payments
      : payments.filter((p) => p.residence_id === selectedResidenceId)

  const filteredExpenses =
    selectedResidenceId === 'all'
      ? expenses
      : expenses.filter((e) => e.residence_id === selectedResidenceId)

  const filteredVisitors =
    selectedResidenceId === 'all'
      ? visitors
      : visitors.filter((v) => v.residence_id === selectedResidenceId)

  const filteredReservations =
    selectedResidenceId === 'all'
      ? reservations
      : reservations.filter((r) => r.residence_id === selectedResidenceId)

  // 1. Administration : Ajout de nouvelle Résidence
  const handleAddResidence = (newRes: Residence) => {
    setResidences((prev) => [newRes, ...prev])
    const newLog: AuditLog = {
      id: 'log-' + Date.now(),
      residence_id: newRes.id,
      action: 'RESIDENCE_CREATED',
      entity_type: 'RESIDENCE',
      entity_id: newRes.id,
      details: `Création du nouveau site : ${newRes.name} (${newRes.city}).`,
      performed_by: currentUser.name,
      timestamp: new Date().toISOString(),
    }
    setAuditLogs((prev) => [newLog, ...prev])
  }

  // 2. Administration : Ajout Dynamique de Studio
  const handleAddStudio = (newStudio: Studio) => {
    setStudios((prev) => [...prev, newStudio])
    setResidences((prev) =>
      prev.map((r) =>
        r.id === newStudio.residence_id
          ? { ...r, total_studios: (r.total_studios || 0) + 1 }
          : r
      )
    )
    const res = residences.find((r) => r.id === newStudio.residence_id)
    const newLog: AuditLog = {
      id: 'log-' + Date.now(),
      residence_id: newStudio.residence_id,
      action: 'STUDIO_CREATED',
      entity_type: 'STUDIO',
      entity_id: newStudio.id,
      details: `Nouveau studio ${newStudio.name} (${newStudio.type}) rattaché au site ${res?.name || newStudio.residence_id}.`,
      performed_by: currentUser.name,
      timestamp: new Date().toISOString(),
    }
    setAuditLogs((prev) => [newLog, ...prev])
  }

  // 3. Administration : Mise à jour des Tarifs d'un Studio
  const handleUpdateStudioPrice = (
    studioId: string,
    prices: { price_hour: number; price_day: number; price_week: number; price_month: number }
  ) => {
    setStudios((prev) =>
      prev.map((s) =>
        s.id === studioId
          ? {
              ...s,
              price_hour: prices.price_hour,
              price_day: prices.price_day,
              price_week: prices.price_week,
              price_month: prices.price_month,
              price: formatFCFA(prices.price_day),
            }
          : s
      )
    )
    const studio = studios.find((s) => s.id === studioId)
    const newLog: AuditLog = {
      id: 'log-' + Date.now(),
      residence_id: studio?.residence_id,
      action: 'PRICE_UPDATED',
      entity_type: 'STUDIO',
      entity_id: studioId,
      details: `Modification des tarifs pour le ${studio?.name || studioId} : ${formatFCFA(prices.price_day)}/jour.`,
      performed_by: currentUser.name,
      timestamp: new Date().toISOString(),
    }
    setAuditLogs((prev) => [newLog, ...prev])
  }

  // 4. Validation de fin de ménage -> Studio devient disponible
  const handleValidateCleaning = (studioNumber: string) => {
    setStudios((prev) =>
      prev.map((s) =>
        s.number === studioNumber
          ? {
              ...s,
              status: 'available',
              tone: 'available',
              note: 'Prêt à accueillir',
              guest: undefined,
              current_stay_id: undefined,
            }
          : s
      )
    )
  }

  // 5. Mise en maintenance
  const handleSetMaintenance = (studioNumber: string, reason: string) => {
    setStudios((prev) =>
      prev.map((s) =>
        s.number === studioNumber
          ? {
              ...s,
              status: 'maintenance',
              tone: 'maintenance',
              note: reason,
              guest: undefined,
            }
          : s
      )
    )
  }

  // 6. Finalisation du Check-in (3 étapes)
  const handleCompleteCheckin = (
    newStay: Stay,
    newPayment: Payment | null,
    newClient?: Client
  ) => {
    if (newClient) {
      setClients((prev) => [newClient, ...prev])
    }

    setStays((prev) => [newStay, ...prev])

    // Met à jour le studio en 'occupied'
    setStudios((prev) =>
      prev.map((s) =>
        s.number === newStay.studio_number
          ? {
              ...s,
              status: 'occupied',
              tone: 'occupied',
              guest: newStay.client_name,
              current_stay_id: newStay.id,
              note: `Départ prévu le ${new Date(newStay.check_out_expected).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}`,
            }
          : s
      )
    )

    if (newPayment) {
      setPayments((prev) => [newPayment, ...prev])
      setActiveReceipt(newPayment)
    }

    // Si le check-in est issu d'une réservation, marquer la réservation comme 'completed'
    if (activeReservationForCheckin) {
      setReservations((prev) =>
        prev.map((r) =>
          r.id === activeReservationForCheckin.id
            ? { ...r, status: 'completed' }
            : r
        )
      )
      setActiveReservationForCheckin(null)
    }

    setActiveClientForCheckin(null)
    setView('dashboard')
  }

  // Passer d'une réservation au Check-in avec données pré-remplies
  const handleCheckinFromReservation = (res: Reservation) => {
    setActiveClientForCheckin(null)
    setActiveReservationForCheckin(res)
    setView('checkin')
  }

  // Passer de l'enregistrement client ou fiche client au Check-in avec données pré-remplies
  const handleCheckinForClient = (client: Client) => {
    setActiveReservationForCheckin(null)
    setActiveClientForCheckin(client)
    setView('checkin')
  }

  // Passer de l'enregistrement client ou fiche client à la Réservation avec données pré-remplies
  const handleReserveForClient = (client: Client) => {
    setActiveClientForReservation(client)
    setView('reservations')
  }

  // 7. Ouverture du Check-out
  const handleOpenCheckout = (studio: Studio) => {
    const activeStay =
      stays.find((s) => s.studio_number === studio.number && s.status === 'active') || {
        id: 'stay-gen-' + studio.number,
        residence_id: studio.residence_id,
        client_name: studio.guest || 'Client résident',
        client_phone: '07 00 00 00 00',
        studio_number: studio.number,
        check_in_time: new Date(Date.now() - 2 * 86400000).toISOString(),
        check_out_expected: new Date().toISOString(),
        duration_type: 'days' as const,
        duration_value: 2,
        initial_amount: 70000,
        overtime_hours: 0,
        overtime_amount: 0,
        total_amount: 70000,
        amount_paid: 70000,
        balance_due: 0,
        key_handed_over: `Clé Studio ${studio.number}`,
        receptionist_name: currentUser.name,
        status: 'active' as const,
      }

    setCheckoutData({ studio, stay: activeStay })
  }

  // 8. Finalisation du Check-out
  const handleCompleteCheckout = (
    stayId: string,
    studioNumber: string,
    finalPayment: Payment | null,
    overtimeHours: number,
    overtimeAmount: number
  ) => {
    setStays((prev) =>
      prev.map((s) =>
        s.id === stayId
          ? {
              ...s,
              status: 'completed',
              check_out_actual: new Date().toISOString(),
              overtime_hours: overtimeHours,
              overtime_amount: overtimeAmount,
              balance_due: 0,
            }
          : s
      )
    )

    // Studio bascule obligatoirement en 'cleaning' (nettoyage) selon le CDC
    setStudios((prev) =>
      prev.map((s) =>
        s.number === studioNumber
          ? {
              ...s,
              status: 'cleaning',
              tone: 'cleaning',
              guest: undefined,
              note: `Libéré à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - À désinfecter`,
            }
          : s
      )
    )

    if (finalPayment) {
      setPayments((prev) => [finalPayment, ...prev])
      setActiveReceipt(finalPayment)
    }

    setCheckoutData(null)
  }

  // 9. Ajout Réservation
  const handleAddReservation = (res: Reservation) => {
    setReservations((prev) => [res, ...prev])
    setStudios((prev) =>
      prev.map((s) =>
        s.number === res.studio_number && s.status === 'available'
          ? {
              ...s,
              status: 'reserved',
              tone: 'reserved',
              guest: res.client_name,
              note: `Arrivée le ${new Date(res.check_in_expected).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}`,
            }
          : s
      )
    )
  }

  if (!isLoggedIn) {
    return (
      <LoginView
        onLogin={(user) => {
          handleSwitchUser(user)
          setIsLoggedIn(true)
        }}
      />
    )
  }

  const activeResObj = residences.find((r) => r.id === selectedResidenceId)
  const currentResidenceTitle =
    selectedResidenceId === 'all'
      ? 'Toutes les résidences (Consolidé)'
      : activeResObj?.name || 'Résidence'

  const totalRevenue = filteredPayments.reduce((acc, p) => acc + p.amount, 0)

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        setView={setView}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        residences={residences}
        selectedResidenceId={selectedResidenceId}
        onSelectResidence={setSelectedResidenceId}
        studiosCount={filteredStudios.length}
        currentUser={currentUser}
        onLogout={() => setIsLoggedIn(false)}
      />

      <main className="main-content">
        <PageHeader
          view={view}
          onMenu={() => setMenuOpen(true)}
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          onLogout={() => setIsLoggedIn(false)}
          residenceName={currentResidenceTitle}
        />

        {view === 'dashboard' && (
          <Dashboard
            studios={filteredStudios}
            allStudios={studios}
            payments={filteredPayments}
            allPayments={payments}
            expenses={filteredExpenses}
            allExpenses={expenses}
            visitors={filteredVisitors}
            reservations={filteredReservations}
            residences={residences}
            selectedResidenceId={selectedResidenceId}
            onSelectResidence={setSelectedResidenceId}
            currentUser={currentUser}
            setView={setView}
            onCheckoutStudio={handleOpenCheckout}
          />
        )}

        {view === 'studios' && (
          <StudiosView
            studios={filteredStudios}
            residences={residences}
            selectedResidenceId={selectedResidenceId}
            currentUser={currentUser}
            onAddStudio={handleAddStudio}
            onUpdateStudioPrice={handleUpdateStudioPrice}
            onValidateCleaning={handleValidateCleaning}
            onSetMaintenance={handleSetMaintenance}
            onCheckinStudio={(num) => {
              setActiveReservationForCheckin(null)
              setActiveClientForCheckin(null)
              setView('checkin')
            }}
            onCheckoutStudio={handleOpenCheckout}
          />
        )}

        {view === 'checkin' && (
          <CheckinWizard
            key={activeClientForCheckin?.id || activeReservationForCheckin?.id || 'standard-checkin'}
            studios={filteredStudios}
            clients={clients}
            initialReservation={activeReservationForCheckin}
            initialClient={activeClientForCheckin}
            onComplete={handleCompleteCheckin}
            onCancel={() => {
              setActiveReservationForCheckin(null)
              setActiveClientForCheckin(null)
              setView('dashboard')
            }}
          />
        )}

        {view === 'reservations' && (
          <ReservationsView
            key={activeClientForReservation?.id || 'standard-reservations'}
            reservations={filteredReservations}
            studios={filteredStudios}
            clients={clients}
            initialClient={activeClientForReservation}
            onAddReservation={handleAddReservation}
            onCheckInFromReservation={handleCheckinFromReservation}
            onCancelReservation={(id) =>
              setReservations((prev) =>
                prev.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r))
              )
            }
            onClearInitialClient={() => setActiveClientForReservation(null)}
          />
        )}

        {view === 'clients' && (
          <ClientsView
            clients={clients}
            stays={stays}
            onAddClient={(c) => setClients((prev) => [c, ...prev])}
            onToggleRegular={(id) =>
              setClients((prev) =>
                prev.map((c) => (c.id === id ? { ...c, is_regular: !c.is_regular } : c))
              )
            }
            onCheckInClient={handleCheckinForClient}
          />
        )}

        {view === 'payments' && (
          <PaymentsView
            payments={filteredPayments}
            studios={filteredStudios}
            onAddPayment={(p) => {
              setPayments((prev) => [p, ...prev])
              setActiveReceipt(p)
            }}
            onOpenReceipt={(p) => setActiveReceipt(p)}
          />
        )}

        {view === 'expenses' && (
          <ExpensesView
            expenses={filteredExpenses}
            totalRevenue={totalRevenue}
            onAddExpense={(exp) => setExpenses((prev) => [exp, ...prev])}
            currentUser={currentUser}
          />
        )}

        {view === 'visitors' && (
          <VisitorsView
            visitors={filteredVisitors}
            studios={filteredStudios}
            onAddVisitor={(v) => setVisitors((prev) => [v, ...prev])}
            onMarkDeparted={(id) =>
              setVisitors((prev) =>
                prev.map((v) =>
                  v.id === id
                    ? {
                        ...v,
                        status: 'parti',
                        exit_time: new Date().toISOString(),
                      }
                    : v
                )
              )
            }
          />
        )}

        {view === 'admin' && (currentUser.role === 'admin' || currentUser.role === 'manager') && (
          <AdminView
            residences={residences}
            studios={studios}
            auditLogs={auditLogs}
            users={demoUsers}
            onAddResidence={handleAddResidence}
            onAddStudio={handleAddStudio}
            onUpdateStudioPrice={handleUpdateStudioPrice}
          />
        )}

        {/* Modal de Reçu Interne Imprimable */}
        {activeReceipt && (
          <ReceiptModal
            payment={activeReceipt}
            onClose={() => setActiveReceipt(null)}
          />
        )}

        {/* Modal de Check-out avec Dépassement */}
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
  )
}

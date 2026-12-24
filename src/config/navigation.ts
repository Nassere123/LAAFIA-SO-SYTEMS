export interface NavItemConfig {
  id: string
  label: string
  href: string
  icon:
    | 'LayoutDashboard'
    | 'CalendarRange'
    | 'Building2'
    | 'BedDouble'
    | 'CalendarCheck'
    | 'DoorOpen'
    | 'KeyRound'
    | 'Users'
    | 'UserCheck'
    | 'Sparkles'
    | 'Wrench'
    | 'Wallet'
    | 'Receipt'
    | 'BarChart3'
    | 'ShieldCheck'
    | 'Settings'
  group: 'exploitation' | 'operations' | 'finance' | 'administration'
  roles: Array<'owner' | 'manager' | 'receptionist' | 'housekeeping'>
}

export const proNavigationItems: NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    href: '/pro/tableau-de-bord',
    icon: 'LayoutDashboard',
    group: 'exploitation',
    roles: ['owner', 'manager', 'receptionist', 'housekeeping'],
  },
  {
    id: 'planning',
    label: 'Planning',
    href: '/pro/planning',
    icon: 'CalendarRange',
    group: 'exploitation',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'reservations',
    label: 'Réservations',
    href: '/pro/reservations',
    icon: 'CalendarCheck',
    group: 'exploitation',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'establishments',
    label: 'Établissements',
    href: '/pro/etablissements',
    icon: 'Building2',
    group: 'exploitation',
    roles: ['owner', 'manager'],
  },
  {
    id: 'units',
    label: 'Hébergements',
    href: '/pro/hebergements',
    icon: 'BedDouble',
    group: 'exploitation',
    roles: ['owner', 'manager', 'receptionist', 'housekeeping'],
  },
  {
    id: 'arrivals',
    label: 'Arrivées',
    href: '/pro/arrivees',
    icon: 'DoorOpen',
    group: 'operations',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'stays',
    label: 'Séjours & Départs',
    href: '/pro/sejours',
    icon: 'KeyRound',
    group: 'operations',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'housekeeping',
    label: 'Ménage',
    href: '/pro/menage',
    icon: 'Sparkles',
    group: 'operations',
    roles: ['owner', 'manager', 'receptionist', 'housekeeping'],
  },
  {
    id: 'maintenance',
    label: 'Maintenance',
    href: '/pro/maintenance',
    icon: 'Wrench',
    group: 'operations',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'clients',
    label: 'Clients',
    href: '/pro/clients',
    icon: 'Users',
    group: 'operations',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'visitors',
    label: 'Visiteurs',
    href: '/pro/visiteurs',
    icon: 'UserCheck',
    group: 'operations',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'cashbox',
    label: 'Caisse & Reçus',
    href: '/pro/caisse',
    icon: 'Wallet',
    group: 'finance',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'expenses',
    label: 'Dépenses',
    href: '/pro/depenses',
    icon: 'Receipt',
    group: 'finance',
    roles: ['owner', 'manager', 'receptionist'],
  },
  {
    id: 'reports',
    label: 'Rapports',
    href: '/pro/rapports',
    icon: 'BarChart3',
    group: 'finance',
    roles: ['owner', 'manager'],
  },
  {
    id: 'team',
    label: 'Équipe',
    href: '/pro/equipe',
    icon: 'ShieldCheck',
    group: 'administration',
    roles: ['owner'],
  },
  {
    id: 'settings',
    label: 'Paramètres',
    href: '/pro/parametres',
    icon: 'Settings',
    group: 'administration',
    roles: ['owner', 'manager'],
  },
]

export const navGroupLabels: Record<NavItemConfig['group'], string> = {
  exploitation: 'Exploitation',
  operations: 'Accueil & Terrain',
  finance: 'Caisse & Pilotage',
  administration: 'Organisation',
}

/**
 * Ordre centralisé des 4 indicateurs principaux du Tableau de bord (/pro/tableau-de-bord).
 */
export const dashboardKpiOrder = [
  'free_tonight',
  'expected_arrivals',
  'expected_departures',
  'remaining_balance',
] as const

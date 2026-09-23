export type StudioStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance'

export type StudioTone = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance'

export interface Residence {
  id: string
  name: string            // ex: 'Résidence Cocody (Laafia So)'
  code: string            // ex: 'COC'
  city: string            // ex: 'Abidjan'
  neighborhood: string    // ex: 'Cocody Danga'
  country: string         // 'Côte d’Ivoire'
  manager_name: string    // ex: 'M. Adama Koné'
  phone: string           // ex: '01 40 66 26 42'
  description?: string
  total_studios?: number
}

export interface Studio {
  id: string
  residence_id: string
  number: string // '01', '02', 'B03', ...
  name: string   // 'Studio 01'
  type: string   // 'Standard' | 'Deluxe' | 'Suite Executive'
  status: StudioStatus
  tone: StudioTone
  note?: string
  price: string  // Formaté ex: '35 000 FCFA'
  price_hour: number
  price_day: number
  price_week: number
  price_month: number
  guest?: string
  current_stay_id?: string
}

export interface Client {
  id: string
  full_name: string
  phone: string
  email?: string
  id_type: 'CNI' | 'Passeport' | 'Permis' | 'Autre'
  id_number: string
  nationality: string
  is_regular: boolean
  observations?: string
  total_stays?: number
  created_at: string
}

export type DurationType = 'hours' | 'days' | 'weeks' | 'months'

export interface Stay {
  id: string
  residence_id?: string
  client_id?: string
  client_name: string
  client_phone: string
  studio_id?: string
  studio_number: string
  check_in_time: string
  check_out_expected: string
  check_out_actual?: string
  duration_type: DurationType
  duration_value: number
  initial_amount: number
  overtime_hours: number
  overtime_amount: number
  total_amount: number
  amount_paid: number
  balance_due: number
  key_handed_over: string
  receptionist_name: string
  status: 'active' | 'completed' | 'overdue'
  notes?: string
}

export interface Reservation {
  id: string
  residence_id?: string
  client_id?: string
  client_name: string
  client_phone: string
  studio_number: string
  check_in_expected: string
  duration_type: DurationType
  duration_value: number
  estimated_amount: number
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed'
  notes?: string
}

export type PaymentMethod = 'especes' | 'wave' | 'orange_money' | 'mtn_money' | 'moov_money' | 'carte'

export interface Payment {
  id: string
  residence_id?: string
  receipt_number: string
  stay_id?: string
  client_name: string
  studio_number: string
  amount: number
  balance_after: number
  payment_method: PaymentMethod
  payment_type: 'acompte' | 'solde' | 'total' | 'supplement'
  recorded_by: string
  created_at: string
  notes?: string
}

export type ExpenseCategory = 'salaires' | 'produits_entretien' | 'reparations' | 'factures' | 'achats_divers'

export interface Expense {
  id: string
  residence_id?: string
  title: string
  category: ExpenseCategory
  amount: number
  payment_method: string
  recorded_by: string
  expense_date: string
  notes?: string
}

export interface Visitor {
  id: string
  residence_id?: string
  full_name: string
  phone: string
  client_visited: string
  studio_number: string
  entry_time: string
  exit_time?: string
  status: 'present' | 'parti'
  notes?: string
}

export interface AuditLog {
  id: string
  residence_id?: string
  action: string
  entity_type: string
  entity_id?: string
  details?: string
  performed_by: string
  timestamp: string
}

// -------------------------------------------------------------
// Profils & Rôles Utilisateurs (RBAC Multi-Sites)
// -------------------------------------------------------------
export type UserRole = 'admin' | 'receptionist' | 'manager'

export interface UserProfile {
  id: string
  username: string
  name: string
  email: string
  phone: string
  role: UserRole
  roleLabel: string
  roleBadge: string
  avatarInitials: string
  residence_id: string // 'all' pour les gestionnaires globaux ou l'ID d'un site
  residence_name?: string
  description: string
}

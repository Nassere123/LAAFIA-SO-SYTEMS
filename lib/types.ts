export type StudioStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance'

export type StudioTone = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance'

export type ValidationStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'suspended'

export type BookingMode = 'manual_approval' | 'instant_confirm'

export interface Organization {
  id: string
  name: string
  slug: string
  owner_name: string
  status: 'active' | 'suspended'
}

export interface Residence {
  id: string
  organization_id?: string
  name: string
  code: string
  establishment_type?: 'Résidence meublée' | 'Hôtel' | 'Villa & Suites'
  city: string
  neighborhood: string
  country: string
  manager_name: string
  phone: string
  description?: string
  total_studios?: number
  validation_status?: ValidationStatus
  moderation_reason?: string
  booking_mode?: BookingMode
  pending_hold_hours?: number
  check_in_hour?: string
  check_out_hour?: string
  cancellation_policy?: string
  amenities?: string[]
  cover_image?: string
}

export interface Studio {
  id: string
  organization_id?: string
  residence_id: string
  number: string
  name: string
  type: string
  status: StudioStatus
  tone: StudioTone
  note?: string
  cleaning_notes?: string
  price: string
  price_hour: number
  price_day: number
  price_week: number
  price_month: number
  capacity?: number
  beds_summary?: string
  amenities?: string[]
  is_published?: boolean
  photo_url?: string
  gallery?: string[]
  rating?: number
  reviews_count?: number
  is_featured?: boolean
  guest?: string
  current_stay_id?: string
}

export interface Client {
  id: string
  organization_id?: string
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
  organization_id?: string
  residence_id?: string
  reservation_id?: string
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
  status: 'active' | 'completed' | 'completed_with_balance' | 'overdue'
  notes?: string
}

export interface Reservation {
  id: string
  reference_code?: string
  organization_id?: string
  residence_id?: string
  studio_id?: string
  traveler_id?: string
  client_id?: string
  client_name: string
  client_phone: string
  studio_number: string
  check_in_expected: string
  check_out_expected?: string
  duration_type: DurationType
  duration_value: number
  guests_count?: number
  channel?: 'web' | 'comptoir' | 'telephone' | 'whatsapp'
  estimated_amount: number
  amount_paid?: number
  expires_at?: string
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'expired'
  notes?: string
}

export type PaymentMethod = 'especes' | 'wave' | 'orange_money' | 'mtn_money' | 'moov_money' | 'carte'

export interface Payment {
  id: string
  organization_id?: string
  residence_id?: string
  receipt_number: string
  stay_id?: string
  reservation_id?: string
  client_name: string
  studio_id?: string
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
  organization_id?: string
  residence_id?: string
  title: string
  category: ExpenseCategory
  amount: number
  payment_method: string
  receipt_ref?: string
  recorded_by: string
  expense_date: string
  notes?: string
}

export interface Visitor {
  id: string
  organization_id?: string
  residence_id?: string
  stay_id?: string
  full_name: string
  phone: string
  client_visited: string
  studio_id?: string
  studio_number: string
  entry_time: string
  exit_time?: string
  status: 'present' | 'parti'
  notes?: string
}

export interface AuditLog {
  id: string
  organization_id?: string
  residence_id?: string
  action: string
  entity_type: string
  entity_id?: string
  details?: string
  performed_by: string
  timestamp: string
}

export interface ModerationEvent {
  id: string
  residence_id: string
  residence_name: string
  decision: 'approved' | 'rejected' | 'suspended' | 'reactivated'
  reason: string
  performed_by: string
  timestamp: string
}

// -------------------------------------------------------------
// Profils & Rôles Utilisateurs (RBAC Multi-Organisations + ODACE + Voyageur)
// -------------------------------------------------------------
export type UserRole =
  | 'admin'
  | 'manager'
  | 'receptionist'
  | 'housekeeping'
  | 'platform_admin'
  | 'traveler'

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
  organization_id: string // 'platform' | 'traveler' | 'org-01' | 'org-02'
  organization_name?: string
  residence_id: string // 'all' (dans son organisation) ou l'ID d'un site
  residence_name?: string
  can_write_operations?: boolean
  can_manage_pricing?: boolean
  description: string
}

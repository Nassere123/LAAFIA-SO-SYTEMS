import { Badge, type BadgeTone } from './badge'
import type {
  ChannelType,
  HousekeepingStatus,
  OccupationStatus,
  PaymentStatus,
  ReservationStatus,
  ValidationStatus,
} from '@/lib/data/showcase-data'

const reservationMap: Record<ReservationStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'À confirmer', tone: 'warning' },
  confirmed: { label: 'Confirmée', tone: 'success' },
  checked_in: { label: 'Arrivé', tone: 'info' },
  cancelled: { label: 'Annulée', tone: 'neutral' },
  rejected: { label: 'Refusée', tone: 'danger' },
  expired: { label: 'Expirée', tone: 'neutral' },
}

const occupationMap: Record<OccupationStatus, { label: string; tone: BadgeTone }> = {
  free: { label: 'Libre', tone: 'success' },
  occupied: { label: 'Occupé', tone: 'info' },
  reserved: { label: 'Réservé', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'danger' },
}

const housekeepingMap: Record<HousekeepingStatus, { label: string; tone: BadgeTone }> = {
  clean: { label: 'Prêt', tone: 'success' },
  dirty: { label: 'À nettoyer', tone: 'warning' },
  in_progress: { label: 'En cours', tone: 'info' },
  inspection: { label: 'À contrôler', tone: 'warning' },
}

const paymentMap: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  unpaid: { label: 'Non réglé', tone: 'danger' },
  partial: { label: 'Acompte reçu', tone: 'warning' },
  paid: { label: 'Réglé', tone: 'success' },
  balance_due: { label: 'Reliquat dû', tone: 'danger' },
}

const validationMap: Record<ValidationStatus, { label: string; tone: BadgeTone }> = {
  draft: { label: 'Brouillon', tone: 'neutral' },
  pending_review: { label: 'En attente de validation', tone: 'warning' },
  approved: { label: 'Approuvé', tone: 'success' },
  rejected: { label: 'Refusé', tone: 'danger' },
  suspended: { label: 'Suspendu', tone: 'danger' },
}

const channelMap: Record<ChannelType, { label: string; tone: BadgeTone }> = {
  web: { label: 'Site web', tone: 'info' },
  comptoir: { label: 'Comptoir', tone: 'neutral' },
  telephone: { label: 'Téléphone', tone: 'neutral' },
  whatsapp: { label: 'WhatsApp', tone: 'success' },
}

export function ReservationStatusPill({ status }: { status: ReservationStatus }) {
  const cfg = reservationMap[status]
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>
}

export function OccupationStatusPill({ status }: { status: OccupationStatus }) {
  const cfg = occupationMap[status]
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>
}

export function HousekeepingStatusPill({ status }: { status: HousekeepingStatus }) {
  const cfg = housekeepingMap[status]
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>
}

export function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  const cfg = paymentMap[status]
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>
}

export function ValidationStatusPill({ status }: { status: ValidationStatus }) {
  const cfg = validationMap[status]
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>
}

export function ChannelPill({ channel }: { channel: ChannelType }) {
  const cfg = channelMap[channel]
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>
}

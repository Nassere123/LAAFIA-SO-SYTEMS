import { initialResidences, initialStudios } from '@/lib/store'
import { SHOWCASE_UNITS } from '@/lib/data/showcase-data'

export interface ResolvedProperty {
  id: string
  name: string
  number: string
  establishmentId: string
  establishmentName: string
  establishmentType: 'Résidence meublée' | 'Hôtel' | 'Villa & Suites'
  isHotel: boolean
  city: string
  neighborhood: string
  description: string
  capacity: number
  bedsSummary: string
  priceHour: number
  priceDay: number
  priceWeek: number
  coverImage: string
  gallery: string[]
  amenities: string[]
  checkInHour: string
  checkOutHour: string
  bookingMode: 'manual_approval' | 'instant_confirm'
  pendingHoldHours: number
  cancellationPolicy: string
  status: string
}

export function resolvePropertyById(id: string): ResolvedProperty | null {
  const v1Studio = initialStudios.find((s) => s.id === id)
  if (v1Studio) {
    const res = initialResidences.find((r) => r.id === v1Studio.residence_id)
    const estType = (res?.establishment_type ?? 'Résidence meublée') as ResolvedProperty['establishmentType']
    const cover = v1Studio.photo_url || res?.cover_image || '/images/cocody-studio-01.jpg'
    const gallery = Array.from(
      new Set([
        ...(v1Studio.gallery ?? []),
        cover,
        '/images/suite-bathroom.jpg',
        res?.cover_image || '/images/res-cocody.jpg',
      ]),
    ).slice(0, 5)

    const amenities = Array.from(
      new Set([...(v1Studio.amenities ?? []), ...(res?.amenities ?? [])]),
    )

    return {
      id: v1Studio.id,
      name: v1Studio.name,
      number: v1Studio.number,
      establishmentId: res?.id ?? v1Studio.residence_id,
      establishmentName: res?.name ?? 'Établissement YaPlace',
      establishmentType: estType,
      isHotel: estType === 'Hôtel',
      city: res?.city ?? 'Abidjan',
      neighborhood: res?.neighborhood ?? 'Cocody',
      description:
        v1Studio.note ||
        `${v1Studio.name} situé à ${res?.neighborhood ?? 'Abidjan'}, ${res?.city ?? 'Côte d’Ivoire'}. Logement propre, climatisé et préparé avant votre arrivée avec un calendrier synchronisé en direct avec la réception.`,
      capacity: v1Studio.capacity ?? 2,
      bedsSummary: v1Studio.beds_summary ?? '1 lit double',
      priceHour: v1Studio.price_hour ?? 5000,
      priceDay: v1Studio.price_day,
      priceWeek: v1Studio.price_week ?? v1Studio.price_day * 6,
      coverImage: cover,
      gallery,
      amenities: amenities.length > 0 ? amenities : ['Wi-Fi fibre', 'Climatisation', 'Eau chaude', 'Sécurité 24h/24'],
      checkInHour: res?.check_in_hour ?? '14:00',
      checkOutHour: res?.check_out_hour ?? '12:00',
      bookingMode: res?.booking_mode ?? 'manual_approval',
      pendingHoldHours: res?.pending_hold_hours ?? 24,
      cancellationPolicy:
        res?.cancellation_policy ??
        'Annulation gratuite en ligne jusqu’à 24 h avant l’arrivée sans acompte versé.',
      status: v1Studio.status,
    }
  }

  const v2Unit = SHOWCASE_UNITS.find((u) => u.id === id)
  if (v2Unit) {
    return {
      id: v2Unit.id,
      name: v2Unit.name,
      number: v2Unit.number,
      establishmentId: v2Unit.establishmentId,
      establishmentName: v2Unit.establishmentName,
      establishmentType: v2Unit.establishmentType,
      isHotel: v2Unit.establishmentType === 'Hôtel',
      city: v2Unit.city,
      neighborhood: v2Unit.neighborhood,
      description: v2Unit.description,
      capacity: v2Unit.capacity,
      bedsSummary: v2Unit.bedsSummary,
      priceHour: v2Unit.priceHourXof,
      priceDay: v2Unit.priceDayXof,
      priceWeek: v2Unit.priceWeekXof,
      coverImage: v2Unit.coverImage,
      gallery: v2Unit.gallery,
      amenities: v2Unit.amenities,
      checkInHour: v2Unit.checkInTime,
      checkOutHour: v2Unit.checkOutTime,
      bookingMode: v2Unit.bookingMode,
      pendingHoldHours: 24,
      cancellationPolicy: v2Unit.cancellationPolicy,
      status: 'available',
    }
  }

  return null
}

export function computeStayNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`).getTime()
  const end = new Date(`${checkOut}T00:00:00Z`).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1
  return Math.max(1, Math.round((end - start) / 86_400_000))
}

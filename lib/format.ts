import { brandConfig } from '@/config/brand'

/**
 * Formate un entier XOF en « 45 000 FCFA » (sans décimales).
 */
export function formatFcfa(amount: number): string {
  const integer = Math.round(amount)
  return `${new Intl.NumberFormat(brandConfig.locale).format(integer)} ${brandConfig.currencyLabel}`
}

/**
 * Formate une date ISO en heure locale Africa/Abidjan (format 24h).
 */
export function formatLocalDateTime(iso: string): string {
  return new Intl.DateTimeFormat(brandConfig.locale, {
    timeZone: brandConfig.timezone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

export function formatLocalDate(iso: string): string {
  return new Intl.DateTimeFormat(brandConfig.locale, {
    timeZone: brandConfig.timezone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

export function formatLocalTime(iso: string): string {
  return new Intl.DateTimeFormat(brandConfig.locale, {
    timeZone: brandConfig.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

export function formatTodayLabel(now = new Date()): string {
  const formatted = new Intl.DateTimeFormat(brandConfig.locale, {
    timeZone: brandConfig.timezone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

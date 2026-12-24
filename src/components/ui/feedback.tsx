import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { formatFcfa } from '@/lib/format'
import { brandConfig } from '@/config/brand'
import { cn } from '@/lib/utils'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

const alertIcons: Record<AlertTone, ReactNode> = {
  info: <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />,
  success: <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />,
  warning: <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />,
  danger: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />,
}

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: AlertTone
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('ds-alert', `ds-alert-${tone}`, className)} role="status">
      {alertIcons[tone]}
      <div className="min-w-0">
        {title && <p className="m-0 font-bold">{title}</p>}
        <div className={cn(title && 'mt-0.5')}>{children}</div>
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[18px] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-subtle)] text-[var(--brand-navy)]">
        {icon}
      </div>
      <h3 className="m-0 text-base font-bold text-[var(--brand-navy)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--text-muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ReceiptPaper({
  receiptNumber,
  establishmentName,
  guestName,
  unitLabel,
  reservationRef,
  dateLabel,
  method,
  paymentType,
  amountXof,
  remainingXof,
}: {
  receiptNumber: string
  establishmentName: string
  guestName: string
  unitLabel: string
  reservationRef: string
  dateLabel: string
  method: string
  paymentType: string
  amountXof: number
  remainingXof: number
}) {
  return (
    <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]">
      <div className="flex items-start justify-between gap-4 border-b border-dashed border-[var(--border-strong)] pb-4">
        <div className="flex items-center gap-3">
          <img
            src={brandConfig.logoPath}
            alt={brandConfig.name}
            className="h-10 w-10 rounded-xl border border-[var(--border)] object-contain p-1"
          />
          <div>
            <p className="m-0 text-sm font-extrabold text-[var(--brand-navy)]">
              {establishmentName}
            </p>
            <p className="m-0 text-xs text-[var(--text-muted)]">
              Reçu interne · {brandConfig.name}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="tabular m-0 text-xs font-bold text-[var(--brand-navy)]">
            {receiptNumber}
          </p>
          <p className="m-0 text-xs text-[var(--text-muted)]">{dateLabel}</p>
        </div>
      </div>

      <dl className="my-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
        <dt className="text-[var(--text-muted)]">Client</dt>
        <dd className="m-0 text-right font-semibold text-[var(--brand-navy)]">{guestName}</dd>
        <dt className="text-[var(--text-muted)]">Dossier</dt>
        <dd className="tabular m-0 text-right font-semibold text-[var(--brand-navy)]">{reservationRef}</dd>
        <dt className="text-[var(--text-muted)]">Logement</dt>
        <dd className="m-0 text-right font-semibold text-[var(--brand-navy)]">{unitLabel}</dd>
        <dt className="text-[var(--text-muted)]">Nature</dt>
        <dd className="m-0 text-right font-semibold text-[var(--brand-navy)]">{paymentType}</dd>
        <dt className="text-[var(--text-muted)]">Mode de règlement</dt>
        <dd className="m-0 text-right font-semibold text-[var(--brand-navy)]">{method}</dd>
      </dl>

      <div className="flex items-center justify-between rounded-xl bg-[var(--info-bg)] px-4 py-3">
        <span className="text-sm font-bold text-[var(--brand-navy)]">Montant encaissé</span>
        <span className="tabular text-lg font-extrabold text-[var(--brand-navy)]">
          {formatFcfa(amountXof)}
        </span>
      </div>
      <div className="mt-2.5 flex items-center justify-between px-1 text-xs">
        <span className="text-[var(--text-muted)]">Reste à régler sur ce dossier</span>
        <span className="tabular font-bold text-[var(--brand-navy)]">
          {formatFcfa(remainingXof)}
        </span>
      </div>
    </div>
  )
}

import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface KpiCardProps {
  label: string
  value: string
  meta: string
  icon: ReactNode
  primary?: boolean
  onClick?: () => void
}

export function KpiCard({
  label,
  value,
  meta,
  icon,
  primary = false,
  onClick,
}: KpiCardProps) {
  const content = (
    <>
      <div className="ds-kpi-head">
        <span>{label}</span>
        <span className="ds-kpi-icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="ds-kpi-value">{value}</div>
      <div className="ds-kpi-meta">
        <span>{meta}</span>
        {onClick && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
      </div>
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn('ds-kpi', primary && 'ds-kpi-primary')}
      >
        {content}
      </button>
    )
  }

  return <div className={cn('ds-kpi', primary && 'ds-kpi-primary')}>{content}</div>
}

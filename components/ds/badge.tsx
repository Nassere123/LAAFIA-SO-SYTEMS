import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface BadgeProps {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}

const toneClasses: Record<BadgeTone, string> = {
  success: 'ds-badge-success',
  warning: 'ds-badge-warning',
  danger: 'ds-badge-danger',
  info: 'ds-badge-info',
  neutral: 'ds-badge-neutral',
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return <span className={cn('ds-badge', toneClasses[tone], className)}>{children}</span>
}

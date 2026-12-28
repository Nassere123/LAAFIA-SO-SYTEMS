'use client'

import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './button'

export interface ModalProps {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: ModalProps) {
  if (!open) return null
  return (
    <div
      className="ds-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="ds-modal">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div>
            <h3 className="section-title">{title}</h3>
            {subtitle && (
              <p className="mt-1 text-sm text-[var(--text-muted)]">{subtitle}</p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Fermer">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div>{children}</div>
        {footer && (
          <div className="mt-6 flex flex-wrap justify-end gap-2.5 border-t border-[var(--border)] pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

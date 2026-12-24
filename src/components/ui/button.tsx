import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'pastel' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'ds-btn-primary',
  pastel: 'ds-btn-pastel',
  secondary: 'ds-btn-secondary',
  danger: 'ds-btn-danger',
  ghost: 'ds-btn-ghost',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'ds-btn',
        variantClasses[variant],
        size === 'sm' && 'ds-btn-sm',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

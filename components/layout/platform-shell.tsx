'use client'

import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, Building2, ClipboardCheck, History, ShieldCheck } from 'lucide-react'
import { brandConfig } from '@/config/brand'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/plateforme', label: 'Vue supervision', icon: <ClipboardCheck className="h-4 w-4" /> },
  { href: '/plateforme/etablissements', label: 'Demandes à valider', icon: <Building2 className="h-4 w-4" /> },
  { href: '/plateforme/journal', label: 'Historique des décisions', icon: <History className="h-4 w-4" /> },
]

export function PlatformShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  return (
    <div
      className="fy-shell min-h-dvh w-full"
      style={{ '--fy-a': '#1d7347' } as CSSProperties}
    >
      <div className="flex min-h-dvh w-full flex-col gap-3 p-2.5 sm:gap-[14px] sm:p-[14px]">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[var(--fy-muted)] px-5 py-3.5 sm:rounded-[26px]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-[var(--fy-700)] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="m-0 text-[16px] font-bold leading-none text-[var(--fy-fg)]">
                Administration {brandConfig.name}
              </p>
              <p className="m-0 mt-1 text-[12px] text-[var(--fy-muted-fg)]">
                Modération des établissements et supervision plateforme
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold no-underline transition-colors',
                    active
                      ? 'bg-[var(--fy-700)] text-white'
                      : 'bg-[var(--fy-card)] text-[var(--fy-fg)] hover:bg-[var(--fy-soft)]',
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              )
            })}
            <Link
              href="/pro/tableau-de-bord"
              className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--fy-card)] px-4 py-2 text-[13px] font-semibold text-[var(--fy-fg)] no-underline hover:bg-[var(--fy-soft)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Espace pro
            </Link>
          </nav>
        </header>

        <main className="flex-1 rounded-[22px] bg-[var(--fy-muted)] p-5 sm:rounded-[26px] sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

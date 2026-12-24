'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, Building2, ClipboardCheck, History, ShieldAlert } from 'lucide-react'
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
    <div className="min-h-screen bg-[var(--canvas)]">
      <header className="border-b border-[#023b66] bg-[var(--brand-navy)] text-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-pastel)] text-[var(--brand-navy)]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="m-0 text-sm font-extrabold leading-none">
                Administration ODACE — {brandConfig.name}
              </p>
              <p className="m-0 mt-1 text-[11px] text-[#bde7ff]">
                Modération des établissements et supervision plateforme (sans accès aux caisses privées)
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold no-underline transition-colors',
                    active
                      ? 'bg-white text-[var(--brand-navy)]'
                      : 'text-white/85 hover:bg-white/10',
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              )
            })}
            <Link
              href="/pro/tableau-de-bord"
              className="ml-2 inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-3 py-2 text-xs font-semibold text-white no-underline hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Espace pro
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-6 py-8">{children}</main>
    </div>
  )
}

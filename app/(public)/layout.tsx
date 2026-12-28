import type { ReactNode } from 'react'
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="orbit-public flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--brand-navy)]">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  )
}

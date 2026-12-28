'use client'

import Link from 'next/link'
import { brandConfig } from '@/config/brand'
import { LocaleCurrencySelectors } from './locale-currency-selectors'

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e3e8ec] bg-white">
      <div className="mx-auto flex h-[64px] max-w-[1480px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <span className="text-[22px] font-extrabold tracking-tight text-[#006b5a]">
            {brandConfig.name}
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <LocaleCurrencySelectors />

          <Link
            href="/connexion"
            className="rounded-[8px] border border-[#006b5a] bg-white px-3.5 py-2 text-[13px] font-bold text-[#006b5a] no-underline transition-colors hover:bg-[#e5f6f2] sm:px-4"
          >
            Se connecter
          </Link>

          <Link
            href="/inscription"
            className="rounded-[8px] bg-[#006b5a] px-3.5 py-2 text-[13px] font-bold text-white no-underline transition-colors hover:bg-[#005245] sm:px-4"
          >
            S’inscrire
          </Link>
        </div>
      </div>
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="border-t border-[#e3e8ec] bg-[#f7f9fa]">
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-5 py-7 text-[13px] text-[#5c6870] sm:px-8 lg:px-10">
        <div>
          <strong className="text-[15px] text-[#1b2226]">{brandConfig.name}</strong> — Plateforme
          ivoirienne d’hôtels et de résidences meublées.
        </div>
        <div>Côte d’Ivoire · Devise XOF (FCFA) · Fuseau Africa/Abidjan</div>
      </div>
    </footer>
  )
}

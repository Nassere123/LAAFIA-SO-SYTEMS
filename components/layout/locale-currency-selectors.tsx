'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export interface LanguageOption {
  code: string
  label: string
  short: string
  flag: string
}

export interface CurrencyOption {
  code: 'XOF' | 'EUR' | 'USD' | 'GBP' | 'CAD'
  symbol: string
  label: string
  rateFromXof: number
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'fr', label: 'Français', short: 'FR', flag: '🇫🇷' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'es', label: 'Español', short: 'ES', flag: '🇪🇸' },
  { code: 'pt', label: 'Português', short: 'PT', flag: '🇵🇹' },
  { code: 'ar', label: 'العربية', short: 'AR', flag: '🇲🇦' },
]

export const CURRENCIES: CurrencyOption[] = [
  { code: 'XOF', symbol: 'FCFA', label: 'Franc CFA (BCEAO)', rateFromXof: 1 },
  { code: 'EUR', symbol: '€', label: 'Euro', rateFromXof: 1 / 655.957 },
  { code: 'USD', symbol: '$', label: 'Dollar américain', rateFromXof: 1 / 605 },
  { code: 'GBP', symbol: '£', label: 'Livre sterling', rateFromXof: 1 / 765 },
  { code: 'CAD', symbol: 'CA$', label: 'Dollar canadien', rateFromXof: 1 / 440 },
]

export function formatConvertedPrice(amountXof: number, currency: CurrencyOption): string {
  if (currency.code === 'XOF') {
    const formatted = Math.round(amountXof)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')
    return `${formatted} FCFA`
  }
  const converted = Math.round(amountXof * currency.rateFromXof)
  const formatted = converted.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')
  return currency.code === 'USD' || currency.code === 'CAD'
    ? `${currency.symbol}${formatted}`
    : `${formatted}\u00A0${currency.symbol}`
}

export function LocaleCurrencySelectors({
  language,
  onLanguageChange,
  currency,
  onCurrencyChange,
}: {
  language?: LanguageOption
  onLanguageChange?: (lang: LanguageOption) => void
  currency?: CurrencyOption
  onCurrencyChange?: (curr: CurrencyOption) => void
}) {
  const [internalLang, setInternalLang] = useState<LanguageOption>(LANGUAGES[0])
  const [internalCurr, setInternalCurr] = useState<CurrencyOption>(CURRENCIES[0])
  const [openMenu, setOpenMenu] = useState<'lang' | 'curr' | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const activeLang = language ?? internalLang
  const activeCurr = currency ?? internalCurr

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  function pickLang(l: LanguageOption) {
    setInternalLang(l)
    onLanguageChange?.(l)
    setOpenMenu(null)
  }

  function pickCurr(c: CurrencyOption) {
    setInternalCurr(c)
    onCurrencyChange?.(c)
    setOpenMenu(null)
  }

  return (
    <div ref={wrapRef} className="relative flex items-center gap-1.5">
      {/* Sélecteur de devise */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'curr' ? null : 'curr'))}
          aria-expanded={openMenu === 'curr'}
          aria-label="Choisir la devise"
          className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border-0 bg-transparent px-2.5 py-2 text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f7f7]"
        >
          <span>{activeCurr.code === 'XOF' ? 'FCFA' : activeCurr.code}</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#5c6870]" />
        </button>

        {openMenu === 'curr' && (
          <div
            role="menu"
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 rounded-[12px] border border-[#e3e8ec] bg-white p-2 shadow-[0_12px_32px_rgba(27,34,38,0.14)]"
          >
            <p className="m-0 px-2.5 pb-1.5 pt-1 text-[12px] font-bold text-[#5c6870]">
              Choisir une devise
            </p>
            <div className="space-y-0.5">
              {CURRENCIES.map((c) => {
                const active = c.code === activeCurr.code
                return (
                  <button
                    key={c.code}
                    type="button"
                    role="menuitem"
                    onClick={() => pickCurr(c)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[13px] transition-colors ${
                      active ? 'bg-[#e5f6f2] font-bold text-[#004f42]' : 'bg-white text-[#1a1a1a] hover:bg-[#f4f7f7]'
                    }`}
                  >
                    <span className="flex flex-col">
                      <span className="font-bold">{c.code} ({c.symbol})</span>
                      <span className="text-[12px] font-normal text-[#595959]">{c.label}</span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#006b5a]" />}
                  </button>
                )
              })}
            </div>
            <p className="m-0 mt-1.5 border-t border-[#eef2f4] px-2.5 pt-2 text-[12px] text-[#595959]">
              Conversion indicative ; règlement final en FCFA sur place.
            </p>
          </div>
        )}
      </div>

      {/* Sélecteur de langue avec drapeaux */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'lang' ? null : 'lang'))}
          aria-expanded={openMenu === 'lang'}
          aria-label="Choisir la langue"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border-0 bg-transparent px-2.5 py-2 text-[13px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f4f7f7]"
        >
          <span className="text-[17px] leading-none" aria-hidden="true">
            {activeLang.flag}
          </span>
          <span className="hidden sm:inline">{activeLang.short}</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#5c6870]" />
        </button>

        {openMenu === 'lang' && (
          <div
            role="menu"
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-[12px] border border-[#e3e8ec] bg-white p-2 shadow-[0_12px_32px_rgba(27,34,38,0.14)]"
          >
            <p className="m-0 px-2.5 pb-1.5 pt-1 text-[12px] font-bold text-[#5c6870]">
              Choisir une langue
            </p>
            <div className="space-y-0.5">
              {LANGUAGES.map((l) => {
                const active = l.code === activeLang.code
                return (
                  <button
                    key={l.code}
                    type="button"
                    role="menuitem"
                    onClick={() => pickLang(l)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[13px] transition-colors ${
                      active ? 'bg-[#e5f6f2] font-bold text-[#004f42]' : 'bg-white text-[#1a1a1a] hover:bg-[#f4f7f7]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className="text-[18px] leading-none" aria-hidden="true">
                        {l.flag}
                      </span>
                      <span>{l.label}</span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#006b5a]" />}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

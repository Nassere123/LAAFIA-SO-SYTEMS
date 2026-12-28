'use client'

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from 'motion/react'
import { ArrowUpRight, ChevronUp, type LucideIcon } from 'lucide-react'

/* ------------------------------------------------------------------ tokens */

export type FernlyTheme = 'light' | 'dark'

export const FERNLY_ACCENTS = [
  { id: '#1d7347', label: 'Forêt', hex: '#1d7347' },
  { id: '#1f4fa8', label: 'Océan', hex: '#1f4fa8' },
  { id: '#0f766e', label: 'Sarcelle', hex: '#0f766e' },
  { id: '#b1491d', label: 'Ambre', hex: '#b1491d' },
] as const

export const FERNLY_TINTS = [
  '#f4c9b4',
  '#f6c6c2',
  '#cdeccf',
  '#cfd6f7',
  '#f5dfb5',
  '#e5d3f5',
  '#c9ebf0',
  '#fde2c4',
  '#d8eccb',
] as const

export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1]
export const E_IN: [number, number, number, number] = [0.4, 0, 1, 1]
export const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1]

export const fyViewVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.06 } },
  exit: { opacity: 0, y: 12, transition: { duration: 0.2, ease: E_IN } },
}

export const fyCardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.65, ease: E_OUT } },
}

export const fyFadeVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: E_OUT } },
}

/* ----------------------------------------------------------------- helpers */

export function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'LS'
  )
}

export function tintForString(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return FERNLY_TINTS[Math.abs(hash) % FERNLY_TINTS.length]
}

export function useCountUp(
  to: number,
  { duration = 1.15, delay = 0.25 }: { duration?: number; delay?: number } = {}
): number {
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : 0)
  const cur = useRef(reduce ? to : 0)
  const first = useRef(true)

  useEffect(() => {
    if (reduce) {
      cur.current = to
      setV(to)
      return
    }
    const ctrl = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x
        setV(x)
      },
    })
    first.current = false
    return () => ctrl.stop()
  }, [to, reduce, duration, delay])

  return v
}

export function FernlyCountUp({
  value,
  suffix = '',
  formatter,
}: {
  value: number
  suffix?: string
  formatter?: (n: number) => string
}) {
  const v = useCountUp(value)
  const rounded = Math.round(v)
  return <>{formatter ? formatter(rounded) : `${rounded}${suffix}`}</>
}

/* ------------------------------------------------------------------ atoms */

export function FernlyAvatar({
  name,
  tint,
  size = 40,
  ring,
}: {
  name: string
  tint?: string
  size?: number
  ring?: string
}) {
  const bg = tint || tintForString(name)
  return (
    <span
      aria-hidden="true"
      className="grid flex-none place-items-center rounded-full font-semibold tracking-[0.02em] text-[#131a15]/80 select-none"
      style={{
        width: size,
        height: size,
        background: bg,
        fontSize: Math.max(10, Math.round(size * 0.32)),
        boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
      }}
    >
      {getInitials(name)}
    </span>
  )
}

export function FernlyRiseTitle({
  text,
  id,
  className = '',
}: {
  text: string
  id?: string
  className?: string
}) {
  const reduce = useReducedMotion()
  if (reduce) {
    return (
      <h1
        id={id}
        className={`text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[32px] xl:text-[36px] ${className}`}
      >
        {text}
      </h1>
    )
  }

  const words = text.split(' ')
  return (
    <h1
      id={id}
      aria-label={text}
      className={`text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[32px] xl:text-[36px] ${className}`}
    >
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`}>
          {wi > 0 ? ' ' : null}
          <span
            aria-hidden="true"
            className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top"
          >
            <motion.span
              className="inline-block"
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.72, ease: E_P4, delay: 0.04 + wi * 0.045 }}
            >
              {word}
            </motion.span>
          </span>
        </span>
      ))}
    </h1>
  )
}

export function FernlyMagneticButton({
  children,
  variant = 'primary',
  className = '',
  onClick,
  label,
  disabled,
}: {
  children: ReactNode
  variant?: 'primary' | 'ghost'
  className?: string
  onClick?: () => void
  label?: string
  disabled?: boolean
}) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 })
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 })

  return (
    <motion.button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || disabled || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left - r.width / 2) * 0.22)
        my.set((e.clientY - r.top - r.height / 2) * 0.25)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      className={`fy-focus inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[14px] font-medium transition-[background-color,box-shadow,color] duration-200 disabled:opacity-45 ${
        variant === 'primary' ? 'fy-primary' : 'fy-ghost'
      } ${className}`}
    >
      {children}
    </motion.button>
  )
}

export function FernlyChipButton({
  children,
  onClick,
  icon: Icon,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  icon?: LucideIcon
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`fy-chip fy-focus inline-flex h-9 flex-none items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-colors ${className}`}
    >
      {Icon ? <Icon className="h-[14px] w-[14px]" strokeWidth={2} /> : null}
      {children}
    </button>
  )
}

export function FernlyCard({
  children,
  className = '',
  label,
  lift = false,
  swirl = false,
}: {
  children: ReactNode
  className?: string
  label?: string
  lift?: boolean
  swirl?: boolean
}) {
  return (
    <motion.section
      variants={fyCardVariants}
      aria-label={label}
      whileHover={lift ? { y: -3, transition: { duration: 0.35, ease: E_OUT } } : undefined}
      className={`relative min-w-0 rounded-[20px] p-5 shadow-[var(--fy-shadow)] ${
        swirl ? 'fy-swirl' : 'bg-[var(--fy-card)] text-[var(--fy-fg)]'
      } ${className}`}
    >
      {children}
    </motion.section>
  )
}

export function FernlyStatCard({
  title,
  value,
  valueSuffix = '',
  valueFormatter,
  displayOverride,
  note,
  badge,
  hero = false,
  onOpen,
  actionLabel,
}: {
  title: string
  value: number
  valueSuffix?: string
  valueFormatter?: (n: number) => string
  displayOverride?: string
  note: string
  badge?: string | number
  hero?: boolean
  onOpen?: () => void
  actionLabel?: string
}) {
  return (
    <motion.article
      variants={fyCardVariants}
      whileHover={{ y: -4, transition: { duration: 0.4, ease: E_OUT } }}
      onClick={onOpen}
      role={onOpen ? 'button' : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onKeyDown={
        onOpen
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onOpen()
              }
            }
          : undefined
      }
      className={`fy-focus relative flex min-h-[154px] min-w-0 flex-col rounded-[20px] p-5 shadow-[var(--fy-shadow)] transition-shadow ${
        onOpen ? 'cursor-pointer' : ''
      } ${hero ? 'fy-hero' : 'bg-[var(--fy-card)] text-[var(--fy-fg)]'}`}
    >
      <div className="relative z-[1] flex items-start justify-between gap-2.5">
        <h2
          className={`text-[15px] font-medium tracking-[-0.015em] ${
            hero ? '!text-[#f1f8f3]' : '!text-[var(--fy-fg)]'
          }`}
        >
          {title}
        </h2>
        <span
          aria-label={actionLabel || `Ouvrir ${title}`}
          className={`grid h-9 w-9 flex-none place-items-center rounded-full transition-[transform,background-color,color] duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)] hover:rotate-45 ${
            hero
              ? 'bg-[#f1f8f3] text-[var(--fy-950)] hover:bg-[var(--fy-400)]'
              : 'text-[var(--fy-fg)] shadow-[inset_0_0_0_1.5px_var(--fy-line)] hover:bg-[var(--fy-fg)] hover:text-[var(--fy-card)]'
          }`}
        >
          <ArrowUpRight className="h-[18px] w-[18px]" />
        </span>
      </div>

      <p
        className={`relative z-[1] mb-2 mt-auto pt-3 font-semibold leading-none tracking-[-0.04em] tabular-nums ${
          displayOverride
            ? 'text-[26px] sm:text-[30px]'
            : 'text-[38px] sm:text-[44px]'
        } ${hero ? 'text-[#f1f8f3]' : 'text-[var(--fy-fg)]'}`}
      >
        {displayOverride ?? (
          <FernlyCountUp value={value} suffix={valueSuffix} formatter={valueFormatter} />
        )}
      </p>

      <p
        className={`relative z-[1] flex items-center gap-2 text-[12.5px] ${
          hero ? 'text-[#b9e6cb]' : 'text-[var(--fy-muted-fg)]'
        }`}
      >
        {badge !== undefined ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-[5px] px-1.5 py-px text-[11px] font-semibold leading-4 shadow-[inset_0_0_0_1px_currentColor] ${
              hero ? 'text-[#cdeedb]' : 'text-[var(--fy-text)]'
            }`}
          >
            {badge}
            <ChevronUp className="h-2.5 w-2.5" strokeWidth={2.6} />
          </span>
        ) : null}
        <span className="truncate">{note}</span>
      </p>
    </motion.article>
  )
}

export interface FernlyBarDatum {
  key: string
  shortLabel: string
  subLabel?: string
  fullLabel: string
  value: number
  detail: string
  kind: 'plan' | 'light' | 'mid' | 'dark'
}

export function FernlyOccupancyBars({
  title,
  eyebrow,
  data,
  footerLeft,
  footerRight,
  headerAction,
  emptyContent,
}: {
  title: string
  eyebrow?: string
  data: FernlyBarDatum[]
  footerLeft?: ReactNode
  footerRight?: ReactNode
  headerAction?: ReactNode
  emptyContent?: ReactNode
}) {
  const cardRef = useRef<HTMLElement | null>(null)
  const barRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tipRef = useRef<HTMLDivElement | null>(null)

  const defaultSel = (() => {
    const peakIdx = data.findIndex((d) => d.kind === 'dark')
    if (peakIdx >= 0) return peakIdx
    const nonZero = data.findIndex((d) => d.value > 0)
    return nonZero >= 0 ? nonZero : 0
  })()

  const [sel, setSel] = useState(defaultSel)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [ready, setReady] = useState(false)
  const id = useId()

  useEffect(() => {
    if (sel >= data.length) setSel(0)
  }, [data.length, sel])

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current
      const b = barRefs.current[sel]
      const t = tipRef.current
      if (!c || !b || !t) return
      const cr = c.getBoundingClientRect()
      const br = b.getBoundingClientRect()
      const rawX = br.left + br.width / 2 - cr.left - t.offsetWidth / 2
      const clampedX = Math.max(10, Math.min(rawX, cr.width - t.offsetWidth - 10))
      setPos({
        x: clampedX,
        y: br.top - cr.top - t.offsetHeight - 12,
      })
    }
    place()
    const c = cardRef.current
    if (!c) return
    const ro = new ResizeObserver(place)
    ro.observe(c)
    return () => ro.disconnect()
  }, [sel, ready, data])

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 450)
    return () => window.clearTimeout(t)
  }, [])

  const activeBar = data[sel] || data[0]

  return (
    <motion.section
      ref={(el) => {
        cardRef.current = el
      }}
      variants={fyCardVariants}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[20px] bg-[var(--fy-card)] p-5 text-[var(--fy-fg)] shadow-[var(--fy-shadow)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
              {eyebrow}
            </p>
          ) : null}
          <h2
            id={`${id}-h`}
            className="mt-0.5 text-[18px] font-semibold tracking-[-0.02em] !text-[var(--fy-fg)]"
          >
            {title}
          </h2>
        </div>
        {headerAction}
      </div>

      {data.length > 0 ? (
        <>
          <ol className="mt-7 grid min-h-[185px] flex-1 grid-cols-7 gap-2 sm:gap-3">
            {data.map((bar, i) => {
              const heightPct = Math.max(bar.value, bar.kind === 'plan' ? 24 : 26)
              return (
                <li key={bar.key} className="grid min-w-0 grid-rows-[1fr_auto_auto] gap-1.5">
                  <button
                    ref={(el) => {
                      barRefs.current[i] = el
                    }}
                    type="button"
                    aria-label={`${bar.fullLabel} : ${bar.detail}`}
                    aria-pressed={sel === i}
                    onPointerEnter={() => setSel(i)}
                    onFocus={() => setSel(i)}
                    onClick={() => setSel(i)}
                    style={{ height: `${heightPct}%` }}
                    className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full"
                  >
                    <motion.span
                      initial={{ y: '101%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.85, ease: E_P4, delay: 0.25 + i * 0.05 }}
                      className={`absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110 ${
                        bar.kind === 'plan'
                          ? 'fy-hatch'
                          : bar.kind === 'mid'
                          ? 'bg-[var(--fy-700)]'
                          : bar.kind === 'light'
                          ? 'bg-[var(--fy-400)]'
                          : 'bg-[var(--fy-strong)]'
                      }`}
                    />
                  </button>
                  <span
                    aria-hidden="true"
                    className={`text-center text-[12.5px] capitalize ${
                      sel === i
                        ? 'font-semibold text-[var(--fy-fg)]'
                        : 'text-[var(--fy-faint)]'
                    }`}
                  >
                    {bar.shortLabel}
                  </span>
                  {bar.subLabel ? (
                    <span
                      aria-hidden="true"
                      className="text-center text-[10.5px] text-[var(--fy-faint)] tabular-nums"
                    >
                      {bar.subLabel}
                    </span>
                  ) : null}
                </li>
              )
            })}
          </ol>

          {activeBar ? (
            <motion.div
              ref={tipRef}
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{
                x: pos.x,
                y: pos.y,
                opacity: ready ? 1 : 0,
                scale: ready ? 1 : 0.85,
              }}
              transition={{
                x: { duration: 0.4, ease: E_OUT },
                y: { duration: 0.4, ease: E_OUT },
                opacity: { duration: 0.25 },
                scale: { type: 'spring', bounce: 0, duration: 0.4 },
              }}
              className="fy-stem pointer-events-none absolute left-0 top-0 z-[5] whitespace-nowrap rounded-[8px] bg-[var(--fy-card)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--fy-fg)] shadow-[0_0_0_1px_var(--fy-border),0_8px_18px_-8px_rgb(19_26_21/0.35)]"
            >
              {activeBar.detail}
            </motion.div>
          ) : null}

          {footerLeft || footerRight ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fy-border)] pt-3 text-[12px] text-[var(--fy-muted-fg)]">
              <div>{footerLeft}</div>
              <div>{footerRight}</div>
            </div>
          ) : null}
        </>
      ) : (
        emptyContent
      )}
    </motion.section>
  )
}

export function FernlySemiGauge({
  primaryValue,
  secondaryValue,
  pendingValue,
  total,
  centerLabel,
  legendPrimary,
  legendSecondary,
  legendPending,
}: {
  primaryValue: number
  secondaryValue: number
  pendingValue: number
  total: number
  centerLabel: string
  legendPrimary: string
  legendSecondary: string
  legendPending: string
}) {
  const raw = useId()
  const pid = `fy-gauge-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const safeTotal = Math.max(total, 1)
  const share = (n: number) => (n / safeTotal) * 100
  const pct = useCountUp(Math.round(share(primaryValue + secondaryValue)), {
    duration: 1.1,
    delay: 0.3,
  })

  const segments = [
    { k: 'primary', len: share(primaryValue), stroke: 'var(--fy-700)' },
    { k: 'secondary', len: share(secondaryValue), stroke: 'var(--fy-strong)' },
    { k: 'pending', len: share(pendingValue), stroke: `url(#${pid})` },
  ]
  let offset = 0
  const positioned = segments.map((s) => {
    const out = { ...s, off: -offset }
    offset += s.len
    return out
  })

  const D = 'M32 120a98 98 0 0 1 196 0'

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative mx-auto mt-3 grid w-full max-w-[270px] flex-1 place-items-end">
        <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
          <defs>
            <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
              <rect width="8" height="8" style={{ fill: 'var(--fy-card)' }} />
              <path
                d="M-2 2l4-4M0 8l8-8M6 10l4-4"
                style={{ stroke: 'var(--fy-hatch)', strokeWidth: 2 }}
              />
            </pattern>
          </defs>
          <path
            d={D}
            pathLength={100}
            fill="none"
            strokeWidth={42}
            strokeLinecap="round"
            style={{ stroke: 'var(--fy-muted)' }}
          />
          {[...positioned].reverse().map((s, i) => (
            <motion.path
              key={s.k}
              d={D}
              pathLength={100}
              fill="none"
              strokeWidth={42}
              strokeLinecap="round"
              style={{ stroke: s.stroke }}
              initial={{ strokeDasharray: '0 100', strokeDashoffset: 0, opacity: 0 }}
              animate={{
                strokeDasharray: `${s.len} 100`,
                strokeDashoffset: s.off,
                opacity: s.len < 0.5 ? 0 : 1,
              }}
              transition={{ duration: 1.15, ease: E_INOUT, delay: 0.3 + (2 - i) * 0.08 }}
            />
          ))}
        </svg>
        <p className="absolute inset-x-0 bottom-0 grid justify-items-center">
          <span className="text-[40px] font-semibold leading-none tracking-[-0.05em] text-[var(--fy-fg)] tabular-nums">
            {Math.round(pct)}%
          </span>
          <span className="mt-1 text-[12.5px] text-[var(--fy-muted-fg)]">{centerLabel}</span>
        </p>
      </div>

      <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[12.5px] text-[var(--fy-muted-fg)]">
        <li className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-[var(--fy-700)]" />
          {legendPrimary}
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-[var(--fy-strong)]" />
          {legendSecondary}
        </li>
        <li className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="fy-sw-hatch h-3.5 w-3.5 rounded-full" />
          {legendPending}
        </li>
      </ul>
    </div>
  )
}

export function FernlySegTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  id,
}: {
  options: { id: T; label: string; count?: number; icon?: LucideIcon }[]
  value: T
  onChange: (v: T) => void
  label: string
  id: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="fy-noscroll relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-[var(--fy-card)] p-[5px] shadow-[var(--fy-shadow)]"
    >
      {options.map((o) => {
        const on = o.id === value
        const Icon = o.icon
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`fy-focus-in relative inline-flex h-10 flex-none items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13.5px] font-medium transition-colors duration-200 ${
              on
                ? 'text-[#f2f8f4]'
                : 'text-[var(--fy-muted-fg)] hover:text-[var(--fy-fg)]'
            }`}
          >
            {on ? (
              <motion.span
                layoutId={`${id}-pill`}
                className="fy-primary absolute inset-0 rounded-full"
                transition={{ type: 'spring', bounce: 0, duration: 0.42 }}
              />
            ) : null}
            {Icon ? <Icon className="relative h-4 w-4" strokeWidth={1.9} /> : null}
            <span className="relative">{o.label}</span>
            {typeof o.count === 'number' ? (
              <span
                className={`relative rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  on
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--fy-muted)] text-[var(--fy-fg)]'
                }`}
              >
                {o.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

export function FernlyModal({
  open,
  onClose,
  eyebrow,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  eyebrow?: string
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Fermer"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-[rgb(13_24_17/0.45)] backdrop-blur-[3px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ duration: 0.32, ease: E_OUT }}
            className="relative flex max-h-[88dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-[22px] bg-[var(--fy-card)] text-[var(--fy-fg)] shadow-[0_30px_80px_-20px_rgb(19_26_21/0.48)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--fy-border)] px-6 py-5">
              <div>
                {eyebrow ? (
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fy-text)]">
                    {eyebrow}
                  </p>
                ) : null}
                <h3 className="mt-0.5 text-[20px] font-semibold tracking-[-0.025em] !text-[var(--fy-fg)]">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="fy-focus grid h-9 w-9 flex-none place-items-center rounded-full text-[var(--fy-muted-fg)] hover:bg-[var(--fy-muted)] hover:text-[var(--fy-fg)]"
              >
                ✕
              </button>
            </div>
            <div className="fy-scroll overflow-y-auto px-6 py-5">{children}</div>
            {footer ? (
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--fy-border)] px-6 py-4">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

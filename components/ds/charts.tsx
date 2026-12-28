'use client'

import { cn } from '@/lib/utils'

export interface OccupancyDayPoint {
  day: string
  date: string
  rate: number
  occupied: number
  total: number
}

export function OccupancyBarChart({ data }: { data: OccupancyDayPoint[] }) {
  return (
    <div className="flex h-[220px] flex-col justify-between">
      <div className="flex flex-1 items-end justify-between gap-2.5 px-1 pt-6 sm:gap-4">
        {data.map((point, idx) => {
          const isToday = idx === 0
          const heightPct = Math.max(8, Math.min(100, point.rate))
          return (
            <div
              key={point.date}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="tabular text-xs font-bold text-[var(--brand-navy)]">
                {point.rate} %
              </span>
              <div className="flex h-full w-full max-w-[54px] items-end rounded-xl bg-[var(--surface-subtle)] p-1">
                <div
                  className={cn(
                    'w-full rounded-lg transition-all duration-300',
                  )}
                  style={{
                    height: `${heightPct}%`,
                    background: isToday
                      ? 'var(--gradient-bar)'
                      : 'var(--gradient-bar-soft)',
                  }}
                  title={`${point.day} ${point.date} : ${point.occupied}/${point.total} logements occupés (${point.rate} %)`}
                />
              </div>
              <div className="text-center leading-tight">
                <div
                  className={cn(
                    'text-xs font-bold',
                    isToday ? 'text-[var(--brand-navy)]' : 'text-[var(--text-muted)]',
                  )}
                >
                  {point.day}
                </div>
                <div className="tabular text-[11px] text-[var(--text-muted)]">
                  {point.date}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export interface DonutSegment {
  id: string
  label: string
  count: number
  color: string
}

export function StatusDonutChart({
  segments,
  totalLabel = 'logements',
}: {
  segments: DonutSegment[]
  totalLabel?: string
}) {
  const total = segments.reduce((sum, s) => sum + s.count, 0)
  const radius = 58
  const circumference = 2 * Math.PI * radius

  let cumulative = 0
  const arcs = segments.map((seg) => {
    const fraction = total > 0 ? seg.count / total : 0
    const dash = fraction * circumference
    const offset = -cumulative * circumference
    cumulative += fraction
    return { ...seg, dash, offset }
  })

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative h-[160px] w-[160px] shrink-0">
        <svg viewBox="0 0 148 148" className="h-full w-full -rotate-90" role="img" aria-label="Répartition des logements par état">
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke="var(--surface-subtle)"
            strokeWidth="18"
          />
          {arcs.map((arc) => (
            <circle
              key={arc.id}
              cx="74"
              cy="74"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth="18"
              strokeDasharray={`${arc.dash} ${circumference}`}
              strokeDashoffset={arc.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular text-3xl font-extrabold leading-none text-[var(--brand-navy)]">
            {total}
          </span>
          <span className="mt-1 text-xs font-semibold text-[var(--text-muted)]">
            {totalLabel}
          </span>
        </div>
      </div>

      <ul className="m-0 flex w-full list-none flex-col gap-3 p-0">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0
          return (
            <li
              key={seg.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ background: seg.color }}
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-[var(--brand-navy)]">
                  {seg.label}
                </span>
              </div>
              <div className="tabular flex items-baseline gap-2">
                <span className="text-base font-extrabold text-[var(--brand-navy)]">
                  {seg.count}
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  ({pct} %)
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

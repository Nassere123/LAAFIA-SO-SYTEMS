'use client'

import { useState } from 'react'
import { Calendar, Plus, Wrench } from 'lucide-react'
import { Badge } from '@/components/ds/badge'
import { HousekeepingStatusPill } from '@/components/ds/status-pill'
import type { ShowcasePlanningBlock, ShowcaseUnit } from '@/lib/data/showcase-data'
import { cn } from '@/lib/utils'

function formatDayShort(isoDate: string): { weekday: string; dayNum: string; month: string } {
  const d = new Date(`${isoDate}T12:00:00Z`)
  return {
    weekday: new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' }).format(d),
    dayNum: new Intl.DateTimeFormat('fr-FR', { day: '2-digit', timeZone: 'UTC' }).format(d),
    month: new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' }).format(d),
  }
}

const blockStyles: Record<ShowcasePlanningBlock['type'], string> = {
  pending_hold: 'bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning-border)]',
  confirmed_reservation: 'bg-[var(--success-bg)] text-[var(--success)] border-[var(--success-border)]',
  active_stay: 'bg-[var(--fy-700,#1d7347)] text-white border-[var(--fy-800,#145433)]',
  maintenance: 'bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger-border)]',
}

const blockTypeLabels: Record<ShowcasePlanningBlock['type'], string> = {
  pending_hold: 'Option à confirmer',
  confirmed_reservation: 'Réservation confirmée',
  active_stay: 'Séjour en cours',
  maintenance: 'Maintenance',
}

export interface PlanningMatrixProps {
  units: ShowcaseUnit[]
  days: string[]
  blocks: ShowcasePlanningBlock[]
  today?: string
  onSelectSlot?: (unit: ShowcaseUnit, date: string) => void
  onSelectBlock?: (block: ShowcasePlanningBlock, unit: ShowcaseUnit) => void
}

export function PlanningMatrix({
  units,
  days,
  blocks,
  today = days[0],
  onSelectSlot,
  onSelectBlock,
}: PlanningMatrixProps) {
  const [mobileDay, setMobileDay] = useState(today)

  const getBlockForUnitAndDay = (unitId: string, day: string) =>
    blocks.find((b) => b.unitId === unitId && day >= b.startDate && day < b.endDate)

  return (
    <div className="space-y-4">
      {/* Légende */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[var(--warning-border)] bg-[var(--warning-bg)]" />
          Option à confirmer
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[var(--success-border)] bg-[var(--success-bg)]" />
          Confirmée
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[var(--fy-700,#1d7347)]" />
          Séjour actif
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[var(--danger-border)] bg-[var(--danger-bg)]" />
          Maintenance
        </span>
        <span className="ml-auto text-[var(--text-muted)]">
          Début inclus · Fin exclue (départ et arrivée le même jour compatibles)
        </span>
      </div>

      {/* Vue ordinateur / tablette : grille 7 jours */}
      <div className="hidden overflow-x-auto rounded-[20px] border border-[var(--border)] bg-[var(--fy-card,#ffffff)] shadow-[var(--shadow-sm)] md:block">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-[230px] border-b border-r border-white/15 bg-[var(--fy-950,#0f3d26)] px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-[#f0f7f2]">
                Logement physique
              </th>
              {days.map((day) => {
                const { weekday, dayNum, month } = formatDayShort(day)
                const isToday = day === today
                return (
                  <th
                    key={day}
                    className={cn(
                      'border-b border-r border-white/15 px-3 py-3 text-center text-[#f0f7f2] last:border-r-0',
                      isToday ? 'bg-[var(--fy-800,#145433)]' : 'bg-[var(--fy-950,#0f3d26)]',
                    )}
                  >
                    <div className="text-[11px] font-semibold uppercase text-[#cdeedb]">
                      {weekday}
                    </div>
                    <div className="tabular text-sm font-extrabold">
                      {dayNum} {month}
                    </div>
                    {isToday && (
                      <span className="mt-0.5 inline-block rounded-full bg-[#cdeedb] px-2 py-0.5 text-[10px] font-extrabold text-[#0f3d26]">
                        Aujourd’hui
                      </span>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {units.map((unit) => (
              <tr key={unit.id} className="border-b border-[var(--border)] last:border-b-0">
                <td className="sticky left-0 z-10 border-r border-[var(--border)] bg-[var(--fy-card,#ffffff)] px-4 py-3 align-middle">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-bold text-[var(--brand-navy)]">
                        {unit.name}
                      </p>
                      <p className="m-0 truncate text-[11.5px] text-[var(--text-muted)]">
                        {unit.neighborhood} · {unit.unitType}
                      </p>
                    </div>
                  </div>
                  <div className="mt-1.5">
                    <HousekeepingStatusPill status={unit.housekeepingStatus} />
                  </div>
                </td>

                {days.map((day) => {
                  const block = getBlockForUnitAndDay(unit.id, day)
                  const isStart = block && (block.startDate === day || day === days[0])
                  if (block) {
                    return (
                      <td
                        key={day}
                        className={cn(
                          'border-r border-[var(--border)] p-1.5 align-middle last:border-r-0',
                          day === today && 'bg-[var(--info-bg)]/40',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectBlock?.(block, unit)}
                          className={cn(
                            'flex h-[62px] w-full flex-col justify-center rounded-xl border px-2.5 py-1.5 text-left transition-opacity hover:opacity-90',
                            blockStyles[block.type],
                          )}
                          title={`${blockTypeLabels[block.type]} — ${block.label}`}
                        >
                          {isStart ? (
                            <>
                              <span className="flex items-center gap-1 truncate text-xs font-extrabold">
                                {block.type === 'maintenance' && <Wrench className="h-3 w-3 shrink-0" />}
                                <span className="truncate">{block.label}</span>
                              </span>
                              <span className="truncate text-[10.5px] opacity-85">
                                {block.sublabel ?? blockTypeLabels[block.type]}
                              </span>
                            </>
                          ) : (
                            <span className="truncate text-[11px] font-semibold opacity-80">
                              ↳ {block.label}
                            </span>
                          )}
                        </button>
                      </td>
                    )
                  }

                  return (
                    <td
                      key={day}
                      className={cn(
                        'border-r border-[var(--border)] p-1.5 align-middle last:border-r-0',
                        day === today && 'bg-[var(--info-bg)]/30',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSlot?.(unit, day)}
                        className="group flex h-[62px] w-full items-center justify-center rounded-xl border border-dashed border-transparent text-[11px] font-semibold text-[var(--text-muted)] transition-all hover:border-[var(--fy-600,#1d7347)] hover:bg-[var(--info-bg)]/60 hover:text-[var(--brand-navy)]"
                        aria-label={`Réserver ${unit.name} le ${day}`}
                      >
                        <span className="inline-flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <Plus className="h-3.5 w-3.5" />
                          Libre
                        </span>
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vue mobile : agenda par jour */}
      <div className="space-y-3 md:hidden">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map((day) => {
            const { weekday, dayNum } = formatDayShort(day)
            const active = day === mobileDay
            return (
              <button
                key={day}
                type="button"
                onClick={() => setMobileDay(day)}
                className={cn(
                  'flex min-w-[60px] flex-col items-center rounded-xl border px-3 py-2 text-xs font-bold',
                  active
                    ? 'border-[var(--fy-700,#1d7347)] bg-[var(--fy-700,#1d7347)] text-white'
                    : 'border-[var(--border)] bg-[var(--fy-card,#ffffff)] text-[var(--brand-navy)]',
                )}
              >
                <span className="uppercase opacity-75">{weekday}</span>
                <span className="tabular text-sm">{dayNum}</span>
              </button>
            )
          })}
        </div>

        <div className="space-y-2.5">
          {units.map((unit) => {
            const block = getBlockForUnitAndDay(unit.id, mobileDay)
            return (
              <div
                key={unit.id}
                className="rounded-[18px] border border-[var(--border)] bg-[var(--fy-card,#ffffff)] p-4 shadow-[var(--shadow-xs)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="m-0 text-sm font-extrabold text-[var(--brand-navy)]">
                      {unit.name}
                    </p>
                    <p className="m-0 text-xs text-[var(--text-muted)]">{unit.neighborhood}</p>
                  </div>
                  <HousekeepingStatusPill status={unit.housekeepingStatus} />
                </div>

                {block ? (
                  <button
                    type="button"
                    onClick={() => onSelectBlock?.(block, unit)}
                    className={cn(
                      'mt-3 flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left',
                      blockStyles[block.type],
                    )}
                  >
                    <div>
                      <p className="m-0 text-xs font-extrabold">{block.label}</p>
                      <p className="m-0 text-[11px] opacity-85">{blockTypeLabels[block.type]}</p>
                    </div>
                    <Calendar className="h-4 w-4 shrink-0" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectSlot?.(unit, mobileDay)}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)]/50 px-3 py-2.5 text-xs font-bold text-[var(--brand-navy)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Créneau libre — Réserver
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import {
  ChannelPill,
  HousekeepingStatusPill,
  PaymentStatusPill,
  ReservationStatusPill,
} from '@/components/ds/status-pill'
import { Button } from '@/components/ds/button'
import { SHOWCASE_RESERVATIONS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProReservationsPage() {
  const [query, setQuery] = useState('')
  const [channel, setChannel] = useState('all')
  const [status, setStatus] = useState('all')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SHOWCASE_RESERVATIONS.filter((r) => {
      if (channel !== 'all' && r.channel !== channel) return false
      if (status !== 'all' && r.reservationStatus !== status) return false
      if (q) {
        const hay = `${r.referenceCode} ${r.guestName} ${r.guestPhone} ${r.unitName} ${r.establishmentName}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [query, channel, status])

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Gestion multi-canaux</p>
        <h1 className="page-title">Réservations</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Demandes web, comptoir, téléphone et WhatsApp centralisées sur un même registre.
        </p>
      </div>

      <div className="ds-card flex flex-wrap items-end gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="res-q" className="ds-field-label">
            Recherche
          </label>
          <Search className="pointer-events-none absolute left-3 top-[38px] h-4 w-4 text-[var(--text-muted)]" />
          <input
            id="res-q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Référence, client, téléphone…"
            className="ds-input pl-9"
          />
        </div>
        <div className="min-w-[160px]">
          <label htmlFor="res-ch" className="ds-field-label">
            Canal
          </label>
          <select id="res-ch" value={channel} onChange={(e) => setChannel(e.target.value)} className="ds-select">
            <option value="all">Tous</option>
            <option value="web">Site web</option>
            <option value="comptoir">Comptoir</option>
            <option value="telephone">Téléphone</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
        <div className="min-w-[170px]">
          <label htmlFor="res-st" className="ds-field-label">
            Statut réservation
          </label>
          <select id="res-st" value={status} onChange={(e) => setStatus(e.target.value)} className="ds-select">
            <option value="all">Tous</option>
            <option value="pending">À confirmer</option>
            <option value="confirmed">Confirmée</option>
            <option value="checked_in">Arrivé</option>
            <option value="cancelled">Annulée</option>
            <option value="rejected">Refusée</option>
          </select>
        </div>
      </div>

      <div className="ds-table-wrap">
        <table className="ds-table">
          <thead>
            <tr>
              <th>Référence</th>
              <th>Client</th>
              <th>Site & logement</th>
              <th>Dates</th>
              <th>Canal</th>
              <th>Statut</th>
              <th>Ménage</th>
              <th>Paiement</th>
              <th className="ds-num">Total</th>
              <th className="ds-num">Reste dû</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="tabular font-bold">{r.referenceCode}</td>
                <td>
                  <div className="font-bold">{r.guestName}</div>
                  <div className="text-xs text-[var(--text-muted)]">{r.guestPhone}</div>
                </td>
                <td>
                  <div className="font-semibold">{r.unitName}</div>
                  <div className="text-xs text-[var(--text-muted)]">{r.establishmentName}</div>
                </td>
                <td className="tabular whitespace-nowrap text-xs">
                  {r.checkInDate} → {r.checkOutDate}
                </td>
                <td><ChannelPill channel={r.channel} /></td>
                <td><ReservationStatusPill status={r.reservationStatus} /></td>
                <td><HousekeepingStatusPill status={r.housekeepingStatus} /></td>
                <td><PaymentStatusPill status={r.paymentStatus} /></td>
                <td className="ds-num font-bold">{formatFcfa(r.quotedAmountXof)}</td>
                <td className="ds-num font-extrabold text-[var(--brand-navy)]">
                  {formatFcfa(Math.max(0, r.quotedAmountXof - r.paidAmountXof))}
                </td>
                <td>
                  <Button variant="secondary" size="sm">
                    {r.nextAction}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

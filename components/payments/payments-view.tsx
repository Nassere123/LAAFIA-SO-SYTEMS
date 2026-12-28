'use client'

import { useState } from 'react'
import {
  WalletCards,
  Search,
  ChevronDown,
  Plus,
  Printer,
  X,
  CheckCircle2,
} from 'lucide-react'
import { Payment, PaymentMethod, Reservation, Stay, Studio } from '@/lib/types'
import { formatFCFA, generateReceiptNumber } from '@/lib/store'

interface PaymentsViewProps {
  payments: Payment[]
  studios: Studio[]
  stays?: Stay[]
  reservations?: Reservation[]
  canRecord?: boolean
  onAddPayment: (payment: Payment) => void
  onOpenReceipt: (payment: Payment) => void
}

export function PaymentsView({
  payments,
  studios,
  stays = [],
  reservations = [],
  canRecord = true,
  onAddPayment,
  onOpenReceipt,
}: PaymentsViewProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Tous les modes')
  const [modalOpen, setModalOpen] = useState(false)

  // Rattachement obligatoire/recommandé à un dossier séjour ou réservation
  const [linkedRef, setLinkedRef] = useState('')
  const [clientName, setClientName] = useState('')
  const [studioNumber, setStudioNumber] = useState(studios[0]?.number || '01')
  const [studioId, setStudioId] = useState(studios[0]?.id || '')
  const [amount, setAmount] = useState(40000)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wave')
  const [paymentType, setPaymentType] = useState<'acompte' | 'solde' | 'total' | 'supplement'>('acompte')
  const [notes, setNotes] = useState('')

  const openDossiers = [
    ...stays
      .filter((s) => s.status === 'active' || s.balance_due > 0)
      .map((s) => ({
        key: `stay:${s.id}`,
        label: `Séjour — ${s.client_name} (Logement ${s.studio_number}) • Reste ${formatFCFA(s.balance_due)}`,
        clientName: s.client_name,
        studioNumber: s.studio_number,
        studioId: s.studio_id || '',
        suggestedAmount: s.balance_due > 0 ? s.balance_due : s.total_amount,
        balance: s.balance_due,
      })),
    ...reservations
      .filter((r) => r.status === 'confirmed' || r.status === 'pending')
      .map((r) => {
        const rem = Math.max(0, r.estimated_amount - (r.amount_paid || 0))
        return {
          key: `res:${r.id}`,
          label: `Réservation ${r.reference_code || ''} — ${r.client_name} (Logement ${r.studio_number}) • Reste ${formatFCFA(rem)}`,
          clientName: r.client_name,
          studioNumber: r.studio_number,
          studioId: r.studio_id || '',
          suggestedAmount: rem > 0 ? Math.min(40000, rem) : r.estimated_amount,
          balance: rem,
        }
      }),
  ]

  const handleSelectDossier = (key: string) => {
    setLinkedRef(key)
    const found = openDossiers.find((d) => d.key === key)
    if (found) {
      setClientName(found.clientName)
      setStudioNumber(found.studioNumber)
      setStudioId(found.studioId)
      setAmount(found.suggestedAmount)
    }
  }

  const filters = [
    'Tous les modes',
    'Wave Mobile Money',
    'Orange Money',
    'MTN Mobile Money',
    'Espèces',
    'Carte Bancaire',
  ]

  const methodBadgeClass: Record<string, string> = {
    wave: 'available',
    orange_money: 'reserved',
    mtn_money: 'cleaning',
    moov_money: 'occupied',
    especes: 'maintenance',
    carte: 'available',
  }

  const methodLabels: Record<string, string> = {
    wave: 'Wave',
    orange_money: 'Orange Money',
    mtn_money: 'MTN Money',
    moov_money: 'Moov Money',
    especes: 'Espèces',
    carte: 'Carte Bancaire',
  }

  const filteredPayments = payments.filter((p) => {
    const matchesQuery =
      p.client_name.toLowerCase().includes(query.toLowerCase()) ||
      p.receipt_number.toLowerCase().includes(query.toLowerCase()) ||
      `Studio ${p.studio_number}`.toLowerCase().includes(query.toLowerCase())

    let matchesFilter = true
    if (filter === 'Wave Mobile Money') matchesFilter = p.payment_method === 'wave'
    if (filter === 'Orange Money') matchesFilter = p.payment_method === 'orange_money'
    if (filter === 'MTN Mobile Money') matchesFilter = p.payment_method === 'mtn_money'
    if (filter === 'Espèces') matchesFilter = p.payment_method === 'especes'
    if (filter === 'Carte Bancaire') matchesFilter = p.payment_method === 'carte'

    return matchesQuery && matchesFilter
  })

  // Total encaissé affiché
  const totalEncaisse = filteredPayments.reduce((acc, p) => acc + p.amount, 0)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const matchedStudio = studios.find((s) => (studioId ? s.id === studioId : s.number === studioNumber))
    const linkedStayId = linkedRef.startsWith('stay:') ? linkedRef.replace('stay:', '') : undefined
    const linkedResId = linkedRef.startsWith('res:') ? linkedRef.replace('res:', '') : undefined
    const currentDossier = openDossiers.find((d) => d.key === linkedRef)
    const balanceAfter = currentDossier ? Math.max(0, currentDossier.balance - amount) : 0

    const newPay: Payment = {
      id: 'pay-' + Date.now(),
      organization_id: matchedStudio?.organization_id,
      residence_id: matchedStudio?.residence_id,
      receipt_number: generateReceiptNumber(),
      stay_id: linkedStayId,
      reservation_id: linkedResId,
      studio_id: matchedStudio?.id,
      client_name: clientName,
      studio_number: matchedStudio?.number || studioNumber,
      amount,
      balance_after: balanceAfter,
      payment_method: paymentMethod,
      payment_type: paymentType,
      recorded_by: 'Réception',
      created_at: new Date().toISOString(),
      notes,
    }

    onAddPayment(newPay)
    setModalOpen(false)
    setLinkedRef('')
    setClientName('')
    setNotes('')
    onOpenReceipt(newPay)
  }

  return (
    <section className="list-view">
      <div className="list-toolbar">
        <div className="search">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par reçu, client ou studio"
            aria-label="Rechercher"
          />
        </div>

        <label className="filter-wrap">
          <span className="sr-only">Filtrer par mode</span>
          <select
            className="filter-button"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {filters.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
          <ChevronDown />
        </label>

        {canRecord && (
          <button
            type="button"
            className="primary-button"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={15} /> Enregistrer un paiement
          </button>
        )}
      </div>

      <div className="info-banner emerald">
        <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--status-available-fg)' }}>
          Total des encaissements affichés
        </span>
        <strong
          style={{
            fontSize: 20,
            fontFamily: 'var(--font-numeric)',
            fontVariantNumeric: 'tabular-nums lining-nums',
            color: 'var(--status-available-fg)',
          }}
        >
          {formatFCFA(totalEncaisse)}
        </strong>
      </div>

      <div className="studio-list">
        {filteredPayments.length ? (
          filteredPayments.map((pay) => {
            const dateStr = new Date(pay.created_at).toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })
            return (
              <div className="studio-row" key={pay.id}>
                <div className="row-number">{pay.studio_number}</div>

                <div className="row-main">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{pay.client_name}</strong>
                    <span className="type-chip">{pay.receipt_number}</span>
                  </div>
                  <span>
                    {dateStr} • Enregistré par {pay.recorded_by} {pay.notes ? `• ${pay.notes}` : ''}
                  </span>
                </div>

                <div>
                  <span className={`status-pill ${methodBadgeClass[pay.payment_method] || 'available'}`}>
                    <span className={`status-dot ${methodBadgeClass[pay.payment_method] || 'available'}`} />
                    {methodLabels[pay.payment_method] || pay.payment_method}
                  </span>
                </div>

                <div className="row-note">
                  <strong style={{ color: 'var(--ink)', fontSize: 14.5 }}>
                    {formatFCFA(pay.amount)}
                  </strong>
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    title="Voir et imprimer le reçu"
                    onClick={() => onOpenReceipt(pay)}
                  >
                    <Printer size={13} /> Reçu
                  </button>
                </div>
              </div>
            )
          })
        ) : (
          <div className="empty-list">Aucun encaissement trouvé pour cette recherche.</div>
        )}
      </div>

      {/* Modal Enregistrement de Paiement */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Encaissement</p>
                <h3>Nouveau Règlement</h3>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body">
                {openDossiers.length > 0 && (
                  <label>
                    Rattacher à un séjour ou une réservation (met à jour le solde partout)
                    <select value={linkedRef} onChange={(e) => handleSelectDossier(e.target.value)}>
                      <option value="">-- Sélectionner un dossier --</option>
                      {openDossiers.map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  Nom complet du client *
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex. Aïcha Kouamé"
                    required
                  />
                </label>

                <div className="form-two">
                  <label>
                    Studio concerné
                    <select
                      value={studioNumber}
                      onChange={(e) => setStudioNumber(e.target.value)}
                    >
                      {studios.map((s) => (
                        <option key={s.id || s.number} value={s.number}>
                          {s.name} ({s.status})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Montant encaissé (FCFA) *
                    <input
                      type="number"
                      min="1000"
                      step="500"
                      value={amount}
                      onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                      required
                    />
                  </label>
                </div>

                <div className="form-two">
                  <label>
                    Mode de paiement
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    >
                      <option value="wave">Wave Mobile Money</option>
                      <option value="orange_money">Orange Money</option>
                      <option value="mtn_money">MTN Mobile Money</option>
                      <option value="moov_money">Moov Money</option>
                      <option value="especes">Espèces (Caisse)</option>
                      <option value="carte">Carte Bancaire (TPE)</option>
                    </select>
                  </label>

                  <label>
                    Nature du versement
                    <select
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value as any)}
                    >
                      <option value="total">Règlement total</option>
                      <option value="acompte">Acompte</option>
                      <option value="solde">Solde de séjour</option>
                      <option value="supplement">Supplément / Dépassement</option>
                    </select>
                  </label>
                </div>

                <label style={{ marginBottom: 0 }}>
                  Motif / Référence de transaction
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex. N° transaction Wave ou observation..."
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button">
                  Encaisser & générer reçu <CheckCircle2 />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

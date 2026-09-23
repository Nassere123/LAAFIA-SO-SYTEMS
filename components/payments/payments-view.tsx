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
import { Payment, PaymentMethod, Studio } from '@/lib/types'
import { formatFCFA, generateReceiptNumber } from '@/lib/store'

interface PaymentsViewProps {
  payments: Payment[]
  studios: Studio[]
  onAddPayment: (payment: Payment) => void
  onOpenReceipt: (payment: Payment) => void
}

export function PaymentsView({ payments, studios, onAddPayment, onOpenReceipt }: PaymentsViewProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Tous les modes')
  const [modalOpen, setModalOpen] = useState(false)

  // Formulaire nouveau paiement
  const [clientName, setClientName] = useState('')
  const [studioNumber, setStudioNumber] = useState('01')
  const [amount, setAmount] = useState(35000)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wave')
  const [paymentType, setPaymentType] = useState<'acompte' | 'solde' | 'total' | 'supplement'>('total')
  const [notes, setNotes] = useState('')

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
    const newPay: Payment = {
      id: 'pay-' + Date.now(),
      receipt_number: generateReceiptNumber(),
      client_name: clientName,
      studio_number: studioNumber,
      amount,
      balance_after: 0,
      payment_method: paymentMethod,
      payment_type: paymentType,
      recorded_by: 'Mariam A.',
      created_at: new Date().toISOString(),
      notes,
    }

    onAddPayment(newPay)
    setModalOpen(false)
    setClientName('')
    setNotes('')
    onOpenReceipt(newPay) // Ouvre immédiatement le reçu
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

        <button className="primary-button" style={{ marginTop: 0 }} onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Enregistrer un paiement
        </button>
      </div>

      <div style={{ background: 'var(--sage)', padding: '12px 18px', border: '1px solid #cfdfd7', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--ink)' }}>Total des encaissements affichés :</span>
        <strong style={{ fontSize: 16, fontFamily: 'var(--font-numeric)', fontVariantNumeric: 'tabular-nums lining-nums', color: 'var(--ink)' }}>{formatFCFA(totalEncaisse)}</strong>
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
                <div className="row-number" style={{ fontSize: 12 }}>
                  {pay.studio_number}
                </div>

                <div className="row-main">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong>{pay.client_name}</strong>
                    <span style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '.04em' }}>
                      {pay.receipt_number}
                    </span>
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
                  <strong style={{ color: 'var(--ink)', fontSize: 14 }}>
                    {formatFCFA(pay.amount)}
                  </strong>
                </div>

                <div>
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 10px', fontSize: 11 }}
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
                <label style={{ display: 'block', marginBottom: 14 }}>
                  Nom complet du client *
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex. Aïcha Kouamé"
                    required
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    Studio concerné :
                    <select
                      value={studioNumber}
                      onChange={(e) => setStudioNumber(e.target.value)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
                    >
                      {studios.map((s) => (
                        <option key={s.number} value={s.number}>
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
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                    />
                  </label>
                </div>

                <div className="form-two" style={{ marginBottom: 14 }}>
                  <label>
                    Mode de paiement :
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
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
                    Nature du versement :
                    <select
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value as any)}
                      style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px', background: 'white' }}
                    >
                      <option value="total">Règlement total</option>
                      <option value="acompte">Acompte</option>
                      <option value="solde">Solde de séjour</option>
                      <option value="supplement">Supplément / Dépassement</option>
                    </select>
                  </label>
                </div>

                <label style={{ display: 'block' }}>
                  Motif / Référence de transaction :
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex. N° transaction Wave ou observation..."
                    style={{ width: '100%', height: 40, border: '1px solid var(--line)', marginTop: 6, padding: '0 10px' }}
                  />
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
                  Encaisser & Générer reçu <CheckCircle2 size={14} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

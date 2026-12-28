'use client'

import { useState } from 'react'
import { X, ArrowRight, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { Studio, Stay, PaymentMethod, Payment } from '@/lib/types'
import { formatFCFA, generateReceiptNumber } from '@/lib/store'

interface CheckoutModalProps {
  studio: Studio
  stay: Stay
  onClose: () => void
  onComplete: (
    stayId: string,
    studioId: string,
    finalPayment: Payment | null,
    overtimeHours: number,
    overtimeAmount: number,
    cleaningNotes: string,
    remainingBalanceAfter: number
  ) => void
}

export function CheckoutModal({ studio, stay, onClose, onComplete }: CheckoutModalProps) {
  const [overtimeHours, setOvertimeHours] = useState<number>(() => {
    const expected = new Date(stay.check_out_expected).getTime()
    const now = new Date().getTime()
    if (now > expected) {
      const diffHours = Math.ceil((now - expected) / (1000 * 60 * 60))
      return diffHours > 0 ? Math.min(diffHours, 24) : 0
    }
    return 0
  })

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wave')
  const [settleBalanceNow, setSettleBalanceNow] = useState<boolean>(true)
  const [cleaningNotes, setCleaningNotes] = useState<string>('Draps à remplacer, désinfection standard')

  const hourlyRate = studio.price_hour || 5000
  const calculatedOvertimeAmount = overtimeHours * hourlyRate
  const totalBalanceDue = stay.balance_due + calculatedOvertimeAmount
  const amountCollectedNow = settleBalanceNow ? totalBalanceDue : 0
  const remainingAfterCheckout = Math.max(0, totalBalanceDue - amountCollectedNow)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    let finalPayment: Payment | null = null
    if (amountCollectedNow > 0) {
      finalPayment = {
        id: 'pay-' + Date.now(),
        organization_id: studio.organization_id,
        residence_id: studio.residence_id,
        receipt_number: generateReceiptNumber(),
        stay_id: stay.id,
        studio_id: studio.id,
        client_name: stay.client_name,
        studio_number: studio.number,
        amount: amountCollectedNow,
        balance_after: remainingAfterCheckout,
        payment_method: paymentMethod,
        payment_type: overtimeHours > 0 ? 'supplement' : 'solde',
        recorded_by: 'Réception',
        created_at: new Date().toISOString(),
        notes:
          overtimeHours > 0
            ? `Solde incluant ${overtimeHours}h de dépassement`
            : 'Solde final réglé au check-out',
      }
    }

    onComplete(
      stay.id,
      studio.id,
      finalPayment,
      overtimeHours,
      calculatedOvertimeAmount,
      cleaningNotes.trim() || 'Désinfection standard après départ',
      remainingAfterCheckout
    )
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow">Clôture de séjour</p>
            <h3>Check-out — {studio.name}</h3>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div
              style={{
                background: 'var(--canvas)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-md)',
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Client occupant :</span>
                <strong>{stay.client_name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Téléphone :</span>
                <span>{stay.client_phone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Départ prévu initialement :</span>
                <span>
                  {new Date(stay.check_out_expected).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {/* Dépassement horaire */}
            <div
              style={{
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-md)',
                padding: 16,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: overtimeHours > 0 ? 10 : 0,
                }}
              >
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    color: overtimeHours > 0 ? 'var(--accent)' : 'var(--ink)',
                  }}
                >
                  <Clock size={15} /> Dépassement horaire constaté (heures)
                </span>
                <input
                  type="number"
                  min="0"
                  max="48"
                  value={overtimeHours}
                  onChange={(e) => setOvertimeHours(Math.max(0, parseInt(e.target.value) || 0))}
                  style={{ width: 88, height: 36, marginTop: 0, textAlign: 'right' }}
                />
              </div>

              {overtimeHours > 0 && (
                <div
                  style={{
                    background: 'var(--accent-soft)',
                    border: '1px solid var(--accent-border)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--accent)',
                    padding: '9px 12px',
                    fontSize: 12.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AlertTriangle size={15} />
                  <span>
                    Supplément de {overtimeHours}h × {formatFCFA(hourlyRate)}/h ={' '}
                    <strong>{formatFCFA(calculatedOvertimeAmount)}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Récapitulatif financier */}
            <div
              style={{
                borderTop: '1px solid var(--line)',
                borderBottom: '1px solid var(--line)',
                padding: '14px 0',
                marginBottom: 18,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: 'var(--muted)' }}>Solde initial restant :</span>
                <span>{formatFCFA(stay.balance_due)}</span>
              </div>
              {overtimeHours > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 6,
                    fontSize: 13,
                    color: 'var(--accent)',
                  }}
                >
                  <span>Supplément dépassement :</span>
                  <span>+ {formatFCFA(calculatedOvertimeAmount)}</span>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 15,
                  fontWeight: 700,
                  color: totalBalanceDue > 0 ? 'var(--accent)' : 'var(--status-available-fg)',
                }}
              >
                <span>Total à encaisser au départ :</span>
                <span>{formatFCFA(totalBalanceDue)}</span>
              </div>
            </div>

            {totalBalanceDue > 0 && (
              <>
                <div style={{ marginBottom: 14 }}>
                  <label className="checkbox-label" style={{ marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      checked={settleBalanceNow}
                      onChange={(e) => setSettleBalanceNow(e.target.checked)}
                    />
                    Encaisser le solde maintenant ({formatFCFA(totalBalanceDue)})
                  </label>
                  {!settleBalanceNow && (
                    <div className="form-error" style={{ marginBottom: 0 }}>
                      Départ avec solde ouvert : la créance de {formatFCFA(totalBalanceDue)} restera
                      visible en caisse et dans le tableau de bord (aucun faux règlement enregistré).
                    </div>
                  )}
                </div>

                {settleBalanceNow && (
                  <label>
                    Mode de règlement du solde
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    >
                      <option value="wave">Wave Mobile Money</option>
                      <option value="orange_money">Orange Money</option>
                      <option value="mtn_money">MTN Mobile Money</option>
                      <option value="moov_money">Moov Money</option>
                      <option value="especes">Espèces</option>
                      <option value="carte">Carte Bancaire</option>
                    </select>
                  </label>
                )}
              </>
            )}

            <label style={{ marginBottom: 6 }}>
              Remise des clés & note de passage en nettoyage
              <input
                value={cleaningNotes}
                onChange={(e) => setCleaningNotes(e.target.value)}
                placeholder="Ex. Clé N°02 récupérée, draps à changer"
              />
            </label>
            <small style={{ display: 'block', color: 'var(--muted)', fontSize: 12 }}>
              Le studio basculera automatiquement au statut « En nettoyage » après validation.
            </small>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="primary-button">
              Valider le départ & libérer <ArrowRight />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

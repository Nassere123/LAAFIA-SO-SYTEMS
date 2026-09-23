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
    studioNumber: string,
    finalPayment: Payment | null,
    overtimeHours: number,
    overtimeAmount: number
  ) => void
}

export function CheckoutModal({ studio, stay, onClose, onComplete }: CheckoutModalProps) {
  const [overtimeHours, setOvertimeHours] = useState<number>(() => {
    // Calcul automatique du dépassement horaire
    const expected = new Date(stay.check_out_expected).getTime()
    const now = new Date().getTime()
    if (now > expected) {
      const diffHours = Math.ceil((now - expected) / (1000 * 60 * 60))
      return diffHours > 0 ? diffHours : 0
    }
    return 0
  })

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wave')
  const [cleaningNotes, setCleaningNotes] = useState<string>('Draps à remplacer, désinfection standard')

  // Calculs financiers automatiques
  const hourlyRate = studio.price_hour || 5000
  const calculatedOvertimeAmount = overtimeHours * hourlyRate
  const totalBalanceDue = stay.balance_due + calculatedOvertimeAmount

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    let finalPayment: Payment | null = null
    if (totalBalanceDue > 0) {
      finalPayment = {
        id: 'pay-' + Date.now(),
        receipt_number: generateReceiptNumber(),
        stay_id: stay.id,
        client_name: stay.client_name,
        studio_number: studio.number,
        amount: totalBalanceDue,
        balance_after: 0,
        payment_method: paymentMethod,
        payment_type: overtimeHours > 0 ? 'supplement' : 'solde',
        recorded_by: 'Mariam A.',
        created_at: new Date().toISOString(),
        notes: overtimeHours > 0 ? `Solde incluant ${overtimeHours}h de dépassement` : 'Solde final réglé au check-out',
      }
    }

    onComplete(stay.id, studio.number, finalPayment, overtimeHours, calculatedOvertimeAmount)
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
            <div style={{ background: 'var(--canvas)', border: '1px solid var(--line)', padding: 14, marginBottom: 16 }}>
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
                <span>{new Date(stay.check_out_expected).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>

            {/* Dépassement horaire */}
            <div style={{ border: '1px solid var(--line)', padding: 14, marginBottom: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, font: '11px Arial, sans-serif' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: overtimeHours > 0 ? 'var(--accent)' : 'var(--ink)' }}>
                  <Clock size={14} /> Dépassement horaire constaté (heures) :
                </span>
                <input
                  type="number"
                  min="0"
                  max="48"
                  value={overtimeHours}
                  onChange={(e) => setOvertimeHours(Math.max(0, parseInt(e.target.value) || 0))}
                  style={{ width: 80, height: 32, padding: '0 8px', textAlign: 'right' }}
                />
              </label>

              {overtimeHours > 0 && (
                <div style={{ background: 'var(--accent-soft)', color: 'var(--accent)', padding: '8px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} />
                  <span>
                    Supplément de {overtimeHours}h × {formatFCFA(hourlyRate)}/h = <strong>{formatFCFA(calculatedOvertimeAmount)}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Récapitulatif financier */}
            <div style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '12px 0', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                <span style={{ color: 'var(--muted)' }}>Solde initial restant :</span>
                <span>{formatFCFA(stay.balance_due)}</span>
              </div>
              {overtimeHours > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: 'var(--accent)' }}>
                  <span>Supplément dépassement :</span>
                  <span>+ {formatFCFA(calculatedOvertimeAmount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 'bold', color: totalBalanceDue > 0 ? 'var(--accent)' : '#5e9479' }}>
                <span>Total à encaisser au départ :</span>
                <span>{formatFCFA(totalBalanceDue)}</span>
              </div>
            </div>

            {totalBalanceDue > 0 && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 6, font: '11px Arial, sans-serif' }}>
                  Mode de règlement du solde :
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  style={{ width: '100%', height: 40, border: '1px solid var(--line)', padding: '0 10px', background: 'white' }}
                >
                  <option value="wave">Wave Mobile Money</option>
                  <option value="orange_money">Orange Money</option>
                  <option value="mtn_money">MTN Mobile Money</option>
                  <option value="moov_money">Moov Money</option>
                  <option value="especes">Espèces</option>
                  <option value="carte">Carte Bancaire</option>
                </select>
              </div>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: 6, font: '11px Arial, sans-serif', color: 'var(--muted)' }}>
                Remise des clés & Note de passage en nettoyage :
              </label>
              <input
                value={cleaningNotes}
                onChange={(e) => setCleaningNotes(e.target.value)}
                placeholder="Ex. Clé N°02 récupérée, draps à changer"
                style={{ width: '100%', height: 40, border: '1px solid var(--line)', padding: '0 10px' }}
              />
              <small style={{ display: 'block', color: 'var(--muted)', fontSize: 10, marginTop: 4 }}>
                Conformément au règlement de la résidence, le studio basculera immédiatement au statut « En nettoyage ».
              </small>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="primary-button" style={{ marginTop: 0 }}>
              Valider le départ & Libérer <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

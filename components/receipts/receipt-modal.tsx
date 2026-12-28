'use client'

import { Printer, X, CheckCircle2 } from 'lucide-react'
import { Payment, Residence } from '@/lib/types'
import { formatFCFA } from '@/lib/store'

interface ReceiptModalProps {
  payment: Payment | null
  residence?: Residence
  stayDetails?: {
    check_in_time?: string
    check_out_expected?: string
    duration?: string
    total_amount?: number
    balance_due?: number
  }
  onClose: () => void
}

export function ReceiptModal({ payment, residence, stayDetails, onClose }: ReceiptModalProps) {
  if (!payment) return null

  const handlePrint = () => {
    window.print()
  }

  const methodLabels: Record<string, string> = {
    especes: 'Espèces (Caisse physique)',
    wave: 'Wave Mobile Money',
    orange_money: 'Orange Money Côte d’Ivoire',
    mtn_money: 'MTN Mobile Money',
    moov_money: 'Moov Money',
    carte: 'Carte Bancaire (TPE)',
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="eyebrow" style={{ color: 'var(--status-available-fg)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={13} /> Paiement validé avec succès
            </p>
            <h3>Reçu Interne de Règlement</h3>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="receipt-paper">
            <div className="receipt-paper-header">
              <img
                src="/logo.png"
                alt="Laafia So"
                style={{
                  height: 54,
                  width: 54,
                  objectFit: 'contain',
                  margin: '0 auto 8px',
                  display: 'block',
                }}
              />
              <h4>{residence?.name || 'Laafia So'}</h4>
              <p>{residence?.establishment_type || 'Résidence meublée de standing'}</p>
              <p>
                {residence
                  ? `${residence.neighborhood ? `${residence.neighborhood}, ` : ''}${residence.city} — Tél: ${residence.phone}`
                  : 'Abidjan, Côte d’Ivoire'}
              </p>
              <div style={{ marginTop: 8, fontWeight: 600, fontSize: 13, letterSpacing: '.04em' }}>
                REÇU N° {payment.receipt_number}
              </div>
            </div>

            <div className="receipt-meta">
              <div>
                <span>Date d’émission :</span>
                <div>{new Date(payment.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div>
                <span>Réceptionniste :</span>
                <div>{payment.recorded_by || 'Mariam A.'}</div>
              </div>
              <div>
                <span>Client :</span>
                <div style={{ fontWeight: 600 }}>{payment.client_name}</div>
              </div>
              <div>
                <span>Studio attribué :</span>
                <div style={{ fontWeight: 600 }}>Studio {payment.studio_number}</div>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div className="receipt-line">
                <span>Règlement séjour {payment.studio_number}</span>
                <span>{formatFCFA(payment.amount)}</span>
              </div>
              <div className="receipt-line" style={{ color: 'var(--muted)', fontSize: 11 }}>
                <span>Mode de règlement :</span>
                <span>{methodLabels[payment.payment_method] || payment.payment_method}</span>
              </div>
              <div className="receipt-line" style={{ color: 'var(--muted)', fontSize: 11 }}>
                <span>Type de versement :</span>
                <span style={{ textTransform: 'capitalize' }}>{payment.payment_type}</span>
              </div>
              {stayDetails?.duration && (
                <div className="receipt-line" style={{ color: 'var(--muted)', fontSize: 11 }}>
                  <span>Durée du dossier :</span>
                  <span>{stayDetails.duration}</span>
                </div>
              )}
              {payment.notes && (
                <div className="receipt-line" style={{ color: 'var(--muted)', fontSize: 11 }}>
                  <span>Observations :</span>
                  <span>{payment.notes}</span>
                </div>
              )}
            </div>

            <div className="receipt-total">
              <span>Montant Encaissé</span>
              <span>{formatFCFA(payment.amount)}</span>
            </div>

            {payment.balance_after > 0 ? (
              <div className="receipt-line" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                <span>Reste à payer :</span>
                <span>{formatFCFA(payment.balance_after)}</span>
              </div>
            ) : (
              <div className="receipt-line" style={{ color: 'var(--status-available-fg)', fontWeight: 600 }}>
                <span>Statut du solde :</span>
                <span>Séjour soldé intégralement</span>
              </div>
            )}

            <div className="receipt-footer-note">
              Document interne tenant lieu de justificatif de paiement client.<br />
              Merci pour votre confiance et excellent séjour à la résidence !
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Fermer
          </button>
          <button className="primary-button" onClick={handlePrint} style={{ marginTop: 0 }}>
            <Printer size={15} /> Imprimer le reçu
          </button>
        </div>
      </div>
    </div>
  )
}

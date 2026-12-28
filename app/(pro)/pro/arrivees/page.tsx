'use client'

import { useState } from 'react'
import { CheckCircle2, DoorOpen } from 'lucide-react'
import { Button } from '@/components/ds/button'
import { Alert } from '@/components/ds/feedback'
import { HousekeepingStatusPill } from '@/components/ds/status-pill'
import { SHOWCASE_RESERVATIONS } from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

export default function ProArrivalsPage() {
  const [step, setStep] = useState(1)
  const [selectedId, setSelectedId] = useState(SHOWCASE_RESERVATIONS[0].id)
  const [deposit, setDeposit] = useState(40000)
  const [done, setDone] = useState(false)

  const selected = SHOWCASE_RESERVATIONS.find((r) => r.id === selectedId) ?? SHOWCASE_RESERVATIONS[0]
  const remaining = Math.max(0, selected.quotedAmountXof - selected.paidAmountXof - deposit)

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Réception · Assistant 3 étapes</p>
        <h1 className="page-title flex items-center gap-2.5">
          <DoorOpen className="h-7 w-7 text-[var(--brand-navy)]" />
          Enregistrer une arrivée
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Aucun séjour n’est créé tant que l’étape finale de remise de clé n’est pas confirmée.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {['1. Sélection du dossier', '2. Contrôle client & logement', '3. Montant & remise de clé'].map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i + 1)}
            className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold ${
              step === i + 1
                ? 'border-[var(--brand-navy)] bg-[var(--brand-navy)] text-white'
                : 'border-[var(--border)] bg-white text-[var(--text-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="ds-card space-y-5">
        {done ? (
          <div className="space-y-4 py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--success-bg)] text-[var(--success)]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="section-title">Arrivée validée (aperçu local)</h2>
            <p className="m-0 text-sm text-[var(--text-muted)]">
              Le blocage existant est converti en séjour actif sans doublon. Solde restant :{' '}
              <strong className="tabular text-[var(--brand-navy)]">{formatFcfa(remaining)}</strong>.
            </p>
            <Button variant="secondary" onClick={() => { setDone(false); setStep(1) }}>
              Nouvelle arrivée
            </Button>
          </div>
        ) : (
          <>
            {step === 1 && (
              <div className="space-y-3">
                <h2 className="section-title">Choisir la réservation attendue</h2>
                {SHOWCASE_RESERVATIONS.filter((r) => r.reservationStatus !== 'checked_in').map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`flex w-full items-center justify-between rounded-xl border p-4 text-left ${
                      selectedId === r.id
                        ? 'border-[var(--brand-navy)] bg-[var(--info-bg)]/60'
                        : 'border-[var(--border)] bg-white hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div>
                      <p className="m-0 text-sm font-extrabold text-[var(--brand-navy)]">
                        {r.guestName} · <span className="tabular">{r.referenceCode}</span>
                      </p>
                      <p className="m-0 text-xs text-[var(--text-muted)]">
                        {r.establishmentName} — {r.unitName}
                      </p>
                    </div>
                    <HousekeepingStatusPill status={r.housekeepingStatus} />
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="section-title">Contrôle client & préparation du logement</h2>
                {selected.housekeepingStatus !== 'clean' && (
                  <Alert tone="warning" title="Ménage non validé">
                    La remise de clé est bloquée tant que le statut d’entretien n’est pas « Prêt ».
                  </Alert>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="ds-field-label">Nom du client</label>
                    <input className="ds-input" defaultValue={selected.guestName} />
                  </div>
                  <div>
                    <label className="ds-field-label">Téléphone</label>
                    <input className="ds-input" defaultValue={selected.guestPhone} />
                  </div>
                  <div>
                    <label className="ds-field-label">Pièce présentée</label>
                    <select className="ds-select">
                      <option>CNI</option>
                      <option>Passeport</option>
                      <option>Permis de conduire</option>
                    </select>
                  </div>
                  <div>
                    <label className="ds-field-label">Numéro masqué (audit)</label>
                    <input className="ds-input" placeholder="Ex. CI-••••8912" />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="section-title">Montant, acompte & remise de clé</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="ds-field-label">Versement encaissé maintenant (FCFA)</label>
                    <input
                      type="number"
                      step={5000}
                      min={0}
                      value={deposit}
                      onChange={(e) => setDeposit(Number(e.target.value))}
                      className="ds-input tabular"
                    />
                  </div>
                  <div>
                    <label className="ds-field-label">Mode de règlement</label>
                    <select className="ds-select">
                      <option>Wave</option>
                      <option>Espèces</option>
                      <option>Orange Money</option>
                      <option>MTN Money</option>
                      <option>Moov Money</option>
                      <option>Carte</option>
                    </select>
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--surface-subtle)] p-4 text-sm">
                  <div className="flex justify-between">
                    <span>Total séjour</span>
                    <strong className="tabular">{formatFcfa(selected.quotedAmountXof)}</strong>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span>Déjà versé</span>
                    <strong className="tabular">{formatFcfa(selected.paidAmountXof)}</strong>
                  </div>
                  <div className="mt-1 flex justify-between border-t border-[var(--border)] pt-2 text-base">
                    <strong>Solde restant après versement</strong>
                    <strong className="tabular text-[var(--brand-navy)]">{formatFcfa(remaining)}</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between border-t border-[var(--border)] pt-4">
              <Button variant="secondary" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
                Précédent
              </Button>
              {step < 3 ? (
                <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                  Continuer
                </Button>
              ) : (
                <Button variant="primary" onClick={() => setDone(true)}>
                  Valider l’arrivée et remettre la clé
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

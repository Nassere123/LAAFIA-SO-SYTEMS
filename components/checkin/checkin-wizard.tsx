'use client'

import { useState } from 'react'
import {
  BedDouble,
  ClipboardList,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  UsersRound,
} from 'lucide-react'
import { Studio, Client, Stay, Payment, DurationType, PaymentMethod, Reservation } from '@/lib/types'
import { formatFCFA, generateReceiptNumber } from '@/lib/store'

interface CheckinWizardProps {
  studios: Studio[]
  clients: Client[]
  initialReservation?: Reservation | null
  initialClient?: Client | null
  initialStudioId?: string | null
  onComplete: (newStay: Stay, newPayment: Payment | null, newClient?: Client) => void
  onCancel: () => void
}

export function CheckinWizard({
  studios,
  clients,
  initialReservation,
  initialClient,
  initialStudioId,
  onComplete,
  onCancel,
}: CheckinWizardProps) {
  // Client issu de l'enregistrement direct ou de la réservation
  const matchedClient = initialClient
    ? initialClient
    : initialReservation
    ? clients.find(
        (c) =>
          c.phone === initialReservation.client_phone ||
          c.full_name.toLowerCase() === initialReservation.client_name.toLowerCase()
      )
    : null

  // Si le client est déjà identifié, on commence directement au choix du studio (étape 2)
  const [step, setStep] = useState<1 | 2 | 3>(initialClient || initialReservation ? 2 : 1)

  // Étape 1 : Client
  const [isExistingClient, setIsExistingClient] = useState<boolean>(!!matchedClient || !!initialClient)
  const [selectedClientId, setSelectedClientId] = useState<string>(initialClient?.id || matchedClient?.id || '')
  const [fullName, setFullName] = useState<string>(
    initialClient?.full_name || initialReservation?.client_name || matchedClient?.full_name || ''
  )
  const [phone, setPhone] = useState<string>(
    initialClient?.phone || initialReservation?.client_phone || matchedClient?.phone || ''
  )
  const [idType, setIdType] = useState<'CNI' | 'Passeport' | 'Permis'>(
    (initialClient?.id_type as any) || (matchedClient?.id_type as any) || 'CNI'
  )
  const [idNumber, setIdNumber] = useState<string>(
    initialClient?.id_number || matchedClient?.id_number || ''
  )
  const [nationality, setNationality] = useState<string>(
    initialClient?.nationality || matchedClient?.nationality || 'Ivoirienne'
  )
  const [observations, setObservations] = useState<string>(
    initialClient?.observations || initialReservation?.notes || ''
  )

  // Étape 2 : Séjour & Logement (identifié par studio.id)
  const availableStudios = studios.filter((s) => s.status === 'available')
  const matchedReservationStudio = initialReservation
    ? studios.find(
        (s) =>
          (initialReservation.studio_id && s.id === initialReservation.studio_id) ||
          (s.residence_id === initialReservation.residence_id &&
            s.number === initialReservation.studio_number)
      )
    : undefined

  const [selectedStudioId, setSelectedStudioId] = useState<string>(
    matchedReservationStudio?.id || initialStudioId || availableStudios[0]?.id || studios[0]?.id || ''
  )
  const [durationType, setDurationType] = useState<DurationType>(initialReservation?.duration_type || 'days')
  const [durationValue, setDurationValue] = useState<number>(initialReservation?.duration_value || 1)

  // Acompte déjà versé sur la réservation (repris sans doublon)
  const alreadyPaidOnReservation = initialReservation?.amount_paid || 0

  // Étape 3 : Paiement & Clés
  const [paymentOption, setPaymentOption] = useState<'full' | 'deposit' | 'later'>('full')
  const [customDeposit, setCustomDeposit] = useState<number>(0)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wave')
  const [keyHandedOver, setKeyHandedOver] = useState<string>('Clé physique remise en main propre')

  const currentStudio = studios.find((s) => s.id === selectedStudioId) || studios[0]
  const isBlockedByCleaning = currentStudio?.status === 'cleaning'

  // Calcul automatique du coût selon la durée et le studio
  const calculateTotal = (): number => {
    if (!currentStudio) return 35000
    switch (durationType) {
      case 'hours':
        return currentStudio.price_hour * durationValue
      case 'days':
        return currentStudio.price_day * durationValue
      case 'weeks':
        return currentStudio.price_week * durationValue
      case 'months':
        return currentStudio.price_month * durationValue
      default:
        return currentStudio.price_day * durationValue
    }
  }

  const totalCalculated = calculateTotal()
  const remainingBeforeCheckin = Math.max(0, totalCalculated - alreadyPaidOnReservation)
  const amountToPayNow =
    paymentOption === 'later'
      ? 0
      : paymentOption === 'full'
      ? remainingBeforeCheckin
      : Math.min(customDeposit || 0, remainingBeforeCheckin)
  const totalPaidAfter = alreadyPaidOnReservation + amountToPayNow
  const balanceDue = Math.max(0, totalCalculated - totalPaidAfter)

  // Sélection d'un client existant
  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId)
    const client = clients.find((c) => c.id === clientId)
    if (client) {
      setFullName(client.full_name)
      setPhone(client.phone)
      setIdType(client.id_type as any)
      setIdNumber(client.id_number)
      setNationality(client.nationality)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const now = new Date()
    const expectedCheckout = new Date(now)
    if (durationType === 'hours') {
      expectedCheckout.setHours(expectedCheckout.getHours() + durationValue)
    } else if (durationType === 'days') {
      expectedCheckout.setDate(expectedCheckout.getDate() + durationValue)
    } else if (durationType === 'weeks') {
      expectedCheckout.setDate(expectedCheckout.getDate() + durationValue * 7)
    } else if (durationType === 'months') {
      expectedCheckout.setMonth(expectedCheckout.getMonth() + durationValue)
    }

    const stayId = 'stay-' + Date.now()
    const newStay: Stay = {
      id: stayId,
      organization_id: currentStudio?.organization_id,
      residence_id: currentStudio?.residence_id,
      reservation_id: initialReservation?.id,
      studio_id: currentStudio?.id,
      client_name: fullName,
      client_phone: phone,
      studio_number: currentStudio?.number || '01',
      check_in_time: now.toISOString(),
      check_out_expected: expectedCheckout.toISOString(),
      duration_type: durationType,
      duration_value: durationValue,
      initial_amount: totalCalculated,
      overtime_hours: 0,
      overtime_amount: 0,
      total_amount: totalCalculated,
      amount_paid: totalPaidAfter,
      balance_due: balanceDue,
      key_handed_over: keyHandedOver,
      receptionist_name: 'Réception',
      status: 'active',
      notes: observations,
    }

    let newPayment: Payment | null = null
    if (amountToPayNow > 0) {
      newPayment = {
        id: 'pay-' + Date.now(),
        organization_id: currentStudio?.organization_id,
        residence_id: currentStudio?.residence_id,
        receipt_number: generateReceiptNumber(),
        stay_id: stayId,
        reservation_id: initialReservation?.id,
        studio_id: currentStudio?.id,
        client_name: fullName,
        studio_number: currentStudio?.number || '01',
        amount: amountToPayNow,
        balance_after: balanceDue,
        payment_method: paymentMethod,
        payment_type: balanceDue === 0 ? 'total' : 'acompte',
        recorded_by: 'Réception',
        created_at: now.toISOString(),
        notes: `Check-in ${durationValue} ${durationType === 'days' ? 'nuit(s)' : durationType}`,
      }
    }

    let newClientRecord: Client | undefined
    if (!isExistingClient) {
      newClientRecord = {
        id: 'cli-' + Date.now(),
        organization_id: currentStudio?.organization_id,
        full_name: fullName,
        phone,
        id_type: idType,
        id_number: idNumber,
        nationality,
        is_regular: false,
        observations,
        total_stays: 1,
        created_at: now.toISOString(),
      }
    }

    onComplete(newStay, newPayment, newClientRecord)
  }

  return (
    <section className="checkin-layout">
      <div className="checkin-form section-block">
        {initialReservation && (
          <div className="context-callout">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Sparkles size={16} color="var(--accent)" />
              <span>
                <strong>Check-in issu de la réservation :</strong> {initialReservation.client_name} • Studio{' '}
                {initialReservation.studio_number} ({initialReservation.duration_value} jours)
              </span>
            </div>
          </div>
        )}

        {initialClient && !initialReservation && (
          <div className="context-callout neutral">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <UsersRound size={16} color="var(--accent)" />
              <span>
                <strong>Check-in immédiat :</strong> {initialClient.full_name} ({initialClient.phone}) •{' '}
                {initialClient.id_type} {initialClient.id_number}
              </span>
            </div>
            {step === 2 && (
              <button type="button" className="text-button" onClick={() => setStep(1)}>
                Vérifier les coordonnées
              </button>
            )}
          </div>
        )}

        {/* Stepper 1 - 2 - 3 */}
        <div className="stepper">
          <span className={`step ${step >= 1 ? 'active' : ''}`}>
            <b>1</b> Client
          </span>
          <span className="step-line" />
          <span className={`step ${step >= 2 ? 'active' : ''}`}>
            <b>2</b> Séjour
          </span>
          <span className="step-line" />
          <span className={`step ${step >= 3 ? 'active' : ''}`}>
            <b>3</b> Paiement
          </span>
        </div>

        {/* Étape 1 : Infos Client */}
        {step === 1 && (
          <div>
            <div className="form-heading">
              <p className="eyebrow">Étape 1 sur 3</p>
              <h2>Informations du client</h2>
              <p>Recherchez un client existant ou créez une nouvelle fiche.</p>
            </div>

            <label className="checkbox-label" style={{ marginBottom: 16 }}>
              <input
                type="checkbox"
                checked={isExistingClient}
                onChange={(e) => setIsExistingClient(e.target.checked)}
              />
              Sélectionner parmi les clients déjà enregistrés
            </label>

            {isExistingClient ? (
              <label>
                Choisir un client
                <select
                  value={selectedClientId}
                  onChange={(e) => handleSelectClient(e.target.value)}
                >
                  <option value="">-- Choisir dans la liste --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.phone}) {c.is_regular ? '★ Client régulier' : ''}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <label>
              Nom complet *
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. Aïcha Kouamé"
                required
              />
            </label>

            <div className="form-two">
              <label>
                Téléphone *
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="07 08 09 10 11"
                  required
                />
              </label>
              <label>
                Pièce d’identité *
                <select value={idType} onChange={(e) => setIdType(e.target.value as any)}>
                  <option value="CNI">CNI</option>
                  <option value="Passeport">Passeport</option>
                  <option value="Permis">Permis de conduire</option>
                </select>
              </label>
            </div>

            <div className="form-two">
              <label>
                Numéro de la pièce *
                <input
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="Ex. CI0123456789"
                  required
                />
              </label>
              <label>
                Nationalité
                <input
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder="Ivoirienne"
                />
              </label>
            </div>

            <label>
              Observations particulières
              <input
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Préférences, remarques spécifiques..."
              />
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
              <button type="button" className="btn-secondary" onClick={onCancel}>
                Annuler
              </button>
              <button
                type="button"
                className="primary-button"
                disabled={!fullName || !phone}
                onClick={() => setStep(2)}
              >
                Continuer vers le séjour <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Étape 2 : Choix Studio & Durée */}
        {step === 2 && (
          <div>
            <div className="form-heading">
              <p className="eyebrow">Étape 2 sur 3</p>
              <h2>Attribution du studio & Durée</h2>
              <p>Sélectionnez un studio disponible et indiquez la durée prévue.</p>
            </div>

            <label>
              Logement à attribuer
              <select
                value={selectedStudioId}
                onChange={(e) => setSelectedStudioId(e.target.value)}
              >
                {studios.map((s) => {
                  const isReservedMatch =
                    initialReservation &&
                    ((initialReservation.studio_id && s.id === initialReservation.studio_id) ||
                      s.number === initialReservation.studio_number)
                  return (
                    <option
                      key={s.id}
                      value={s.id}
                      disabled={s.status !== 'available' && !isReservedMatch && s.status !== 'cleaning'}
                    >
                      {s.name} ({s.type}) — {s.price} / nuit —{' '}
                      {s.status === 'available'
                        ? 'Disponible'
                        : s.status === 'cleaning'
                        ? 'Ménage en cours (clé bloquée)'
                        : isReservedMatch
                        ? 'Réservé pour ce client'
                        : `Indisponible (${s.status})`}
                    </option>
                  )
                })}
              </select>
            </label>

            {isBlockedByCleaning && (
              <div className="form-error">
                Ce logement est actuellement en cours de ménage. Validez d’abord le ménage dans
                « Logements » avant de pouvoir remettre la clé.
              </div>
            )}

            <div className="form-two" style={{ marginTop: 14 }}>
              <label>
                Type de tarification :
                <select
                  value={durationType}
                  onChange={(e) => setDurationType(e.target.value as DurationType)}
                >
                  <option value="days">Journalier (par jour / nuit)</option>
                  <option value="hours">Horaire (par heure de passage)</option>
                  <option value="weeks">Hebdomadaire (par semaine)</option>
                  <option value="months">Mensuel (longue durée)</option>
                </select>
              </label>

              <label>
                Quantité / Nombre ({durationType === 'hours' ? 'heures' : durationType === 'days' ? 'jours' : durationType}) :
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={durationValue}
                  onChange={(e) => setDurationValue(Math.max(1, parseInt(e.target.value) || 1))}
                  required
                />
              </label>
            </div>

            <div
              style={{
                background: 'var(--canvas)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-md)',
                padding: 16,
                margin: '18px 0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: 'var(--muted)' }}>Tarif unitaire applicable :</span>
                <strong>
                  {durationType === 'hours'
                    ? formatFCFA(currentStudio.price_hour) + ' / heure'
                    : durationType === 'weeks'
                    ? formatFCFA(currentStudio.price_week) + ' / semaine'
                    : durationType === 'months'
                    ? formatFCFA(currentStudio.price_month) + ' / mois'
                    : formatFCFA(currentStudio.price_day) + ' / jour'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span>Montant total estimé du séjour :</span>
                <strong style={{ color: 'var(--accent)' }}>{formatFCFA(totalCalculated)}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-secondary" onClick={onCancel}>
                  Annuler
                </button>
                <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                  <ArrowLeft size={14} /> Retour au client
                </button>
              </div>
              <button
                type="button"
                className="primary-button"
                disabled={isBlockedByCleaning}
                onClick={() => setStep(3)}
              >
                Continuer vers le règlement <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Étape 3 : Paiement & Reçu */}
        {step === 3 && (
          <form onSubmit={handleSubmit}>
            <div className="form-heading">
              <p className="eyebrow">Étape 3 sur 3</p>
              <h2>Règlement & Remise de clé</h2>
              <p>Enregistrez le paiement initial et la remise du badge physique.</p>
            </div>

            {alreadyPaidOnReservation > 0 && (
              <div className="context-callout">
                <span>
                  Acompte déjà encaissé sur la réservation :{' '}
                  <strong>{formatFCFA(alreadyPaidOnReservation)}</strong> (repris sans doublon •
                  reste dû : <strong>{formatFCFA(remainingBeforeCheckin)}</strong>).
                </span>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6 }}>
                Option de versement à l&apos;arrivée :
              </label>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <label className="checkbox-label" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="payOption"
                    checked={paymentOption === 'full'}
                    onChange={() => setPaymentOption('full')}
                  />
                  Règlement du solde ({formatFCFA(remainingBeforeCheckin)})
                </label>
                <label className="checkbox-label" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="payOption"
                    checked={paymentOption === 'deposit'}
                    onChange={() => {
                      setPaymentOption('deposit')
                      setCustomDeposit(Math.round(remainingBeforeCheckin / 2))
                    }}
                  />
                  Acompte partiel
                </label>
                <label className="checkbox-label" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="payOption"
                    checked={paymentOption === 'later'}
                    onChange={() => setPaymentOption('later')}
                  />
                  Régler plus tard (solde conservé)
                </label>
              </div>
            </div>

            {paymentOption === 'deposit' && (
              <label>
                Montant de l'acompte à verser maintenant (FCFA) :
                <input
                  type="number"
                  min="0"
                  max={totalCalculated}
                  value={customDeposit}
                  onChange={(e) => setCustomDeposit(parseInt(e.target.value) || 0)}
                  required
                />
              </label>
            )}

            <div className="form-two" style={{ marginTop: 14 }}>
              <label>
                Moyen de paiement déclaré :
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
                Remise de clé / badge physique :
                <input
                  value={keyHandedOver}
                  onChange={(e) => setKeyHandedOver(e.target.value)}
                  placeholder="Clé N° remise..."
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-secondary" onClick={onCancel}>
                  Annuler
                </button>
                <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
                  <ArrowLeft size={14} /> Retour au séjour
                </button>
              </div>
              <button type="submit" className="primary-button" disabled={isBlockedByCleaning}>
                Valider l&apos;arrivée & remettre la clé <CheckCircle2 size={14} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Résumé latéral fidèle au Design System */}
      <aside className="stay-summary">
        <div className="summary-heading">
          <span className="summary-icon">
            <ClipboardList />
          </span>
          <div>
            <p className="eyebrow">Nouveau séjour</p>
            <h3>Résumé du check-in</h3>
          </div>
        </div>

        {fullName ? (
          <div style={{ margin: '20px 0', fontSize: 13.5 }}>
            <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: 12, marginBottom: 12 }}>
              <small style={{ color: 'var(--muted)', display: 'block', textTransform: 'uppercase', fontSize: 10.5, fontWeight: 600, letterSpacing: '0.06em' }}>
                Client
              </small>
              <strong style={{ fontSize: 15.5, color: 'var(--ink)' }}>{fullName}</strong>
              <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>{phone}</div>
            </div>

            <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: 12, marginBottom: 12 }}>
              <small style={{ color: 'var(--muted)', display: 'block', textTransform: 'uppercase', fontSize: 10.5, fontWeight: 600, letterSpacing: '0.06em' }}>
                Hébergement
              </small>
              <strong style={{ fontSize: 14.5, color: 'var(--ink)' }}>{currentStudio.name} ({currentStudio.type})</strong>
              <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>
                Durée : {durationValue} {durationType === 'days' ? 'jour(s)' : durationType}
              </div>
            </div>

            <div style={{ paddingBottom: 4 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Montant séjour :</span>
                <strong>{formatFCFA(totalCalculated)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Encaissé ce jour :</span>
                <strong style={{ color: 'var(--ink)' }}>{formatFCFA(amountToPayNow)}</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  marginTop: 8,
                  borderTop: '1px solid var(--line)',
                  color: balanceDue > 0 ? 'var(--accent)' : 'var(--status-available-fg)',
                  fontWeight: 700,
                }}
              >
                <span>Solde dû restant :</span>
                <span>{formatFCFA(balanceDue)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="summary-empty">
            <BedDouble />
            <p>
              Les détails du séjour
              <br />
              apparaîtront ici
            </p>
          </div>
        )}

        <div className="summary-help">
          <Sparkles />
          <p>Les montants se calculent automatiquement selon le studio et la durée choisie.</p>
        </div>
      </aside>
    </section>
  )
}

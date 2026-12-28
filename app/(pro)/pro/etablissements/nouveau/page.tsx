'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, Save, Send } from 'lucide-react'
import { Button } from '@/components/ds/button'
import { Badge } from '@/components/ds/badge'
import { Alert } from '@/components/ds/feedback'
import { formatFcfa } from '@/lib/format'

const STEPS = [
  'Entreprise',
  'Établissement',
  'Premier hébergement',
  'Photos & tarifs',
  'Aperçu public',
  'Soumission YaPlace',
]

export default function NewEstablishmentWizardPage() {
  const [step, setStep] = useState(0)
  const [savedToast, setSavedToast] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [orgName, setOrgName] = useState('Résidences Ivoire Horizon')
  const [estName, setEstName] = useState('Résidence Cocody — Angré')
  const [estType, setEstType] = useState('Résidence meublée')
  const [city, setCity] = useState('Abidjan')
  const [neighborhood, setNeighborhood] = useState('Cocody Angré 8e Tranche')
  const [unitNumber, setUnitNumber] = useState('01')
  const [unitName, setUnitName] = useState('Studio 01 — Terrasse')
  const [unitType, setUnitType] = useState('Studio')
  const [capacity, setCapacity] = useState(2)
  const [priceDay, setPriceDay] = useState(45000)

  const missingFields = [
    !orgName.trim() && 'Nom de l’entreprise',
    !estName.trim() && 'Nom de l’établissement',
    !neighborhood.trim() && 'Quartier',
    !unitName.trim() && 'Nom du premier logement',
    priceDay <= 0 && 'Tarif nuitée valide',
  ].filter(Boolean) as string[]

  function saveDraft() {
    setSavedToast('Brouillon enregistré localement (aperçu). Vous pouvez déjà gérer ce parc en interne avant validation publique.')
    setTimeout(() => setSavedToast(null), 4500)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/pro/etablissements"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour aux établissements
          </Link>
          <h1 className="page-title">Créer un établissement</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Parcours guidé avec brouillon. Seuls les établissements approuvés par YaPlace apparaissent au public.
          </p>
        </div>
        <Button variant="secondary" onClick={saveDraft}>
          <Save className="h-4 w-4" />
          Enregistrer le brouillon
        </Button>
      </div>

      {savedToast && <Alert tone="info">{savedToast}</Alert>}

      {/* Barre d'étapes */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {STEPS.map((label, idx) => {
          const isCurrent = idx === step
          const isDone = idx < step || submitted
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                isCurrent
                  ? 'border-[var(--brand-navy)] bg-[var(--brand-navy)] text-white'
                  : isDone
                    ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]'
                    : 'border-[var(--border)] bg-white text-[var(--text-muted)]'
              }`}
            >
              <span className="tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[11px]">
                {isDone && !isCurrent ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="ds-card space-y-5">
          {submitted ? (
            <div className="space-y-4 py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--success-bg)] text-[var(--success)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="section-title">Dossier transmis à l’équipe YaPlace</h2>
              <p className="mx-auto max-w-md text-sm text-[var(--text-muted)]">
                <strong>{estName}</strong> passe au statut « En attente de validation ». Vous pouvez déjà
                utiliser le planning et la réception en interne pendant la vérification.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link href="/plateforme/etablissements" className="ds-btn ds-btn-primary no-underline">
                  Voir dans la file de validation
                </Link>
                <Link href="/pro/tableau-de-bord" className="ds-btn ds-btn-secondary no-underline">
                  Tableau de bord pro
                </Link>
              </div>
            </div>
          ) : (
            <>
              {step === 0 && (
                <div className="space-y-4">
                  <h2 className="section-title">1. Votre organisation exploitante</h2>
                  <div>
                    <label htmlFor="wz-org" className="ds-field-label">
                      Nom commercial ou raison sociale
                    </label>
                    <input
                      id="wz-org"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                  <Alert tone="info">
                    Votre organisation dispose d’un espace strictement isolé : votre caisse, vos
                    clients et votre équipe ne sont jamais partagés avec d’autres établissements.
                  </Alert>
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <h2 className="section-title sm:col-span-2">2. Informations de l’établissement</h2>
                  <div className="sm:col-span-2">
                    <label htmlFor="wz-est" className="ds-field-label">
                      Nom de l’établissement
                    </label>
                    <input
                      id="wz-est"
                      value={estName}
                      onChange={(e) => setEstName(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="wz-type" className="ds-field-label">
                      Type d’établissement
                    </label>
                    <select
                      id="wz-type"
                      value={estType}
                      onChange={(e) => setEstType(e.target.value)}
                      className="ds-select"
                    >
                      <option>Résidence meublée</option>
                      <option>Hôtel</option>
                      <option>Villa & Suites</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="wz-city" className="ds-field-label">
                      Ville
                    </label>
                    <input
                      id="wz-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="wz-quartier" className="ds-field-label">
                      Commune / Quartier
                    </label>
                    <input
                      id="wz-quartier"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <h2 className="section-title sm:col-span-2">3. Premier logement physique</h2>
                  <div>
                    <label htmlFor="wz-unum" className="ds-field-label">
                      Numéro interne
                    </label>
                    <input
                      id="wz-unum"
                      value={unitNumber}
                      onChange={(e) => setUnitNumber(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="wz-utype" className="ds-field-label">
                      Type de logement
                    </label>
                    <select
                      id="wz-utype"
                      value={unitType}
                      onChange={(e) => setUnitType(e.target.value)}
                      className="ds-select"
                    >
                      <option>Studio</option>
                      <option>Chambre</option>
                      <option>Appartement</option>
                      <option>Suite</option>
                      <option>Villa</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="wz-uname" className="ds-field-label">
                      Nom affiché
                    </label>
                    <input
                      id="wz-uname"
                      value={unitName}
                      onChange={(e) => setUnitName(e.target.value)}
                      className="ds-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="wz-cap" className="ds-field-label">
                      Capacité maximale (voyageurs)
                    </label>
                    <input
                      id="wz-cap"
                      type="number"
                      min={1}
                      max={12}
                      value={capacity}
                      onChange={(e) => setCapacity(Number(e.target.value))}
                      className="ds-input"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="section-title">4. Photos & tarification en FCFA</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="wz-price" className="ds-field-label">
                        Tarif par nuit (FCFA)
                      </label>
                      <input
                        id="wz-price"
                        type="number"
                        step={1000}
                        min={5000}
                        value={priceDay}
                        onChange={(e) => setPriceDay(Number(e.target.value))}
                        className="ds-input tabular"
                      />
                    </div>
                    <div className="flex items-end">
                      <div className="w-full rounded-xl bg-[var(--info-bg)] px-4 py-3 text-sm font-bold text-[var(--brand-navy)]">
                        Affichage public : <span className="tabular">{formatFcfa(priceDay)} / nuit</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-5 text-sm text-[var(--text-muted)]">
                    Les photos ajoutées sont placées dans le stockage privé <code>pending-media</code> jusqu’à la validation.
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="section-title">5. Aperçu public</h2>
                  <div className="overflow-hidden rounded-[18px] border border-[var(--border)]">
                    <img
                      src="/images/cocody-studio-01.jpg"
                      alt={unitName}
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="p-4">
                      <div className="mb-2 flex gap-2">
                        <Badge tone="neutral">{estType}</Badge>
                        <Badge tone="info">{unitType}</Badge>
                      </div>
                      <h3 className="m-0 text-lg font-extrabold text-[var(--brand-navy)]">
                        {unitName}
                      </h3>
                      <p className="m-0 mt-0.5 text-sm text-[var(--text-muted)]">
                        {estName} · {neighborhood}, {city} · {capacity} voyageur(s)
                      </p>
                      <p className="tabular m-0 mt-3 text-xl font-extrabold text-[var(--brand-navy)]">
                        {formatFcfa(priceDay)} <span className="text-xs font-medium text-[var(--text-muted)]">/ nuit</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <h2 className="section-title">6. Soumission pour validation YaPlace</h2>
                  {missingFields.length > 0 ? (
                    <Alert tone="warning" title="Informations manquantes">
                      Complétez : {missingFields.join(', ')}.
                    </Alert>
                  ) : (
                    <Alert tone="success" title="Dossier complet">
                      Votre établissement est prêt à être soumis. Aucun logement ne sera visible en ligne avant validation manuelle par YaPlace.
                    </Alert>
                  )}
                  <Button
                    variant="primary"
                    disabled={missingFields.length > 0}
                    onClick={() => setSubmitted(true)}
                  >
                    <Send className="h-4 w-4" />
                    Soumettre mon établissement à YaPlace
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                <Button
                  variant="secondary"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Précédent
                </Button>
                {step < STEPS.length - 1 && (
                  <Button variant="primary" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                    Suivant
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Panneau récapitulatif */}
        <aside className="ds-card h-fit space-y-4">
          <h3 className="m-0 text-sm font-extrabold text-[var(--brand-navy)]">
            Statut de publication
          </h3>
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Établissement</span>
              <Badge tone={submitted ? 'warning' : 'neutral'}>
                {submitted ? 'En attente de validation' : 'Brouillon'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Gestion interne</span>
              <Badge tone="success">Active</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">Réservation en ligne</span>
              <Badge tone="neutral">Bloquée avant accord</Badge>
            </div>
          </div>
          <div className="border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
            Un propriétaire ne peut jamais valider lui-même l’agrément de son propre établissement.
          </div>
        </aside>
      </div>
    </div>
  )
}

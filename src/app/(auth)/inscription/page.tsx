'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { brandConfig } from '@/config/brand'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/feedback'

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<'traveler' | 'owner'>('traveler')
  const [notice, setNotice] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setNotice(
      accountType === 'owner'
        ? 'Mode aperçu local : aucune donnée envoyée. Le parcours de création d’établissement reste accessible à /pro/etablissements/nouveau.'
        : 'Mode aperçu local : le compte voyageur sera relié à Supabase Auth lors du raccordement serveur.',
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center">
            <img
              src={brandConfig.logoPath}
              alt={brandConfig.name}
              className="h-12 w-12 rounded-2xl border border-[var(--border)] bg-white object-contain p-1.5 shadow-[var(--shadow-sm)]"
            />
          </Link>
          <h1 className="page-title mt-4">Créer un compte</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Une seule identité pour réserver ou exploiter vos établissements.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="ds-card space-y-4">
          {notice && <Alert tone="info">{notice}</Alert>}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAccountType('traveler')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold ${
                accountType === 'traveler'
                  ? 'border-[var(--brand-navy)] bg-[var(--brand-navy)] text-white'
                  : 'border-[var(--border)] bg-white text-[var(--brand-navy)]'
              }`}
            >
              Voyageur
            </button>
            <button
              type="button"
              onClick={() => setAccountType('owner')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold ${
                accountType === 'owner'
                  ? 'border-[var(--brand-navy)] bg-[var(--brand-navy)] text-white'
                  : 'border-[var(--border)] bg-white text-[var(--brand-navy)]'
              }`}
            >
              Propriétaire / Hôtel
            </button>
          </div>

          <div>
            <label htmlFor="reg-name" className="ds-field-label">Nom complet</label>
            <input id="reg-name" required placeholder="Ex. Koffi Yao" className="ds-input" />
          </div>
          <div>
            <label htmlFor="reg-phone" className="ds-field-label">Téléphone</label>
            <input id="reg-phone" required placeholder="+225 07 00 00 00 00" className="ds-input" />
          </div>
          <div>
            <label htmlFor="reg-email" className="ds-field-label">Adresse e-mail</label>
            <input id="reg-email" type="email" required placeholder="vous@exemple.ci" className="ds-input" />
          </div>
          <div>
            <label htmlFor="reg-pwd" className="ds-field-label">Mot de passe</label>
            <input id="reg-pwd" type="password" required placeholder="Minimum 8 caractères" className="ds-input" />
          </div>

          <Button type="submit" variant="primary" className="w-full">
            <UserPlus className="h-4 w-4" />
            Créer mon compte
          </Button>

          <p className="m-0 text-center text-xs text-[var(--text-muted)]">
            Déjà inscrit ?{' '}
            <Link href="/connexion" className="font-bold text-[var(--brand-navy)] underline">
              Se connecter
            </Link>
          </p>
        </form>

        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  )
}

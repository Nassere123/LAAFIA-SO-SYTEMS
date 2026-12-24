'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, LogIn } from 'lucide-react'
import { brandConfig } from '@/config/brand'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/feedback'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setNotice(
      'L’authentification réelle est prête via Supabase Auth. En mode aperçu visuel local, utilisez les liens directs vers l’espace voyageur, pro ou ODACE.',
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-3 no-underline">
            <img
              src={brandConfig.logoPath}
              alt={brandConfig.name}
              className="h-12 w-12 rounded-2xl border border-[var(--border)] bg-white object-contain p-1.5 shadow-[var(--shadow-sm)]"
            />
          </Link>
          <h1 className="page-title mt-4">Se connecter</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Accédez à vos réservations ou à l’espace professionnel de votre établissement.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="ds-card space-y-4">
          {notice && <Alert tone="info">{notice}</Alert>}
          <div>
            <label htmlFor="login-email" className="ds-field-label">
              Adresse e-mail
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.ci"
              className="ds-input"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="ds-field-label">
              Mot de passe
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="ds-input"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            <LogIn className="h-4 w-4" />
            Connexion
          </Button>

          <p className="m-0 text-center text-xs text-[var(--text-muted)]">
            Pas encore de compte ?{' '}
            <Link href="/inscription" className="font-bold text-[var(--brand-navy)] underline">
              Créer un compte
            </Link>
          </p>
        </form>

        <div className="flex flex-wrap justify-center gap-2 text-xs">
          <Link href="/" className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)] no-underline hover:text-[var(--brand-navy)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Accueil
          </Link>
          <span>·</span>
          <Link href="/mes-reservations" className="font-semibold text-[var(--brand-navy)] no-underline hover:underline">
            Aperçu Voyageur
          </Link>
          <span>·</span>
          <Link href="/pro/tableau-de-bord" className="font-semibold text-[var(--brand-navy)] no-underline hover:underline">
            Aperçu Pro
          </Link>
          <span>·</span>
          <Link href="/plateforme" className="font-semibold text-[var(--brand-navy)] no-underline hover:underline">
            Aperçu ODACE
          </Link>
        </div>
      </div>
    </div>
  )
}

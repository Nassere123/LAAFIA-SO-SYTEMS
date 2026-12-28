'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Building2, LogIn, ShieldCheck, User } from 'lucide-react'
import { brandConfig } from '@/config/brand'

interface DemoAccount {
  id: 'traveler' | 'pro' | 'admin'
  label: string
  email: string
  password: string
  redirectTo: string
  badge: string
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'traveler',
    label: 'Voyageur',
    email: 'voyageur@yaplace.ci',
    password: 'demo1234',
    redirectTo: '/?space=traveler',
    badge: 'Espace Voyageur',
  },
  {
    id: 'pro',
    label: 'Propriétaire / Hôtel',
    email: 'pro@yaplace.ci',
    password: 'demo1234',
    redirectTo: '/?space=pro',
    badge: 'Espace Pro',
  },
  {
    id: 'admin',
    label: 'Administrateur YaPlace',
    email: 'admin@yaplace.ci',
    password: 'demo1234',
    redirectTo: '/?space=platform',
    badge: 'Administration YaPlace',
  },
]

const SHOW_DEMO_HINTS = process.env.NODE_ENV !== 'production'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const normalized = email.trim().toLowerCase()
    const match = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password,
    )

    if (!match) {
      setError('Adresse e-mail ou mot de passe incorrect. Vérifiez vos identifiants.')
      return
    }

    setSubmitting(true)
    try {
      sessionStorage.setItem(
        'yaplace_demo_session',
        JSON.stringify({ id: match.id, email: match.email, label: match.label }),
      )
    } catch {
      // ignore storage errors
    }
    router.push(match.redirectTo)
  }

  function fillAccount(acc: DemoAccount) {
    setEmail(acc.email)
    setPassword(acc.password)
    setError(null)
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#f5f7f7] px-4 py-12"
      style={{
        fontFamily:
          "var(--font-booking), BlinkMacSystemFont, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <div className="w-full max-w-[460px] space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center no-underline">
            <span className="text-[26px] font-extrabold tracking-tight text-[#006b5a]">
              {brandConfig.name}
            </span>
          </Link>
          <h1 className="m-0 mt-4 text-[26px] font-bold tracking-tight text-[#1a1a1a]">
            Connexion
          </h1>
          <p className="m-0 mt-1.5 text-[14px] text-[#595959]">
            Connectez-vous pour être redirigé automatiquement vers votre espace.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[14px] border border-[#e3e8ec] bg-white p-7 shadow-[0_8px_28px_rgba(27,34,38,0.06)]"
        >
          {error && (
            <div className="rounded-[10px] border border-[#f5bdc5] bg-[#fdebed] px-4 py-3 text-[13px] font-semibold text-[#a32632]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-[13px] font-bold text-[#1a1a1a]">
              Adresse e-mail
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.ci"
              className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:border-[#006b5a] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-[13px] font-bold text-[#1a1a1a]">
              Mot de passe
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:border-[#006b5a] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border-0 bg-[#006b5a] px-5 py-3 text-[14.5px] font-bold text-white transition-colors hover:bg-[#005245] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Connexion…' : 'Se connecter'}
          </button>

          <p className="m-0 pt-1 text-center text-[13px] text-[#595959]">
            Pas encore de compte ?{' '}
            <Link href="/inscription" className="font-bold text-[#006b5a] no-underline hover:underline">
              S’inscrire
            </Link>
          </p>
        </form>

        {/* Accès démo visibles uniquement en développement local */}
        {SHOW_DEMO_HINTS && (
          <div className="rounded-[12px] border border-dashed border-[#c8d1d6] bg-white p-4">
            <p className="m-0 mb-2.5 text-[12px] font-bold uppercase tracking-wide text-[#595959]">
              Accès démo (local uniquement · mot de passe : <code>demo1234</code>)
            </p>
            <div className="space-y-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => fillAccount(acc)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-[#e3e8ec] bg-[#f7f9fa] px-3 py-2 text-left transition-colors hover:border-[#006b5a] hover:bg-[#e5f6f2]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {acc.id === 'traveler' ? (
                      <User className="h-4 w-4 text-[#006b5a]" />
                    ) : acc.id === 'pro' ? (
                      <Building2 className="h-4 w-4 text-[#006b5a]" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-[#006b5a]" />
                    )}
                    <span>
                      <strong className="block text-[13px] font-bold text-[#1a1a1a]">
                        {acc.badge}
                      </strong>
                      <span className="block text-[12px] text-[#595959]">{acc.email}</span>
                    </span>
                  </span>
                  <span className="text-[12px] font-bold text-[#006b5a]">Remplir</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#595959] no-underline hover:text-[#1a1a1a]"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  )
}

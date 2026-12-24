import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'
import { brandConfig } from '@/config/brand'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--canvas)] px-4 text-center">
      <img
        src={brandConfig.logoPath}
        alt={brandConfig.name}
        className="mb-4 h-14 w-14 rounded-2xl border border-[var(--border)] bg-white object-contain p-2 shadow-[var(--shadow-sm)]"
      />
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--info-bg)] text-[var(--brand-navy)]">
        <Compass className="h-6 w-6" />
      </div>
      <h1 className="page-title">Page introuvable</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        L’adresse demandée n’existe pas ou l’hébergement n’est plus publié.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="ds-btn ds-btn-primary no-underline">
          <ArrowLeft className="h-4 w-4" />
          Retour à l’accueil
        </Link>
        <Link href="/pro/tableau-de-bord" className="ds-btn ds-btn-secondary no-underline">
          Espace professionnel
        </Link>
      </div>
    </div>
  )
}

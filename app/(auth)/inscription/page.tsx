'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, Building2, User, UserPlus } from 'lucide-react'
import { brandConfig } from '@/config/brand'

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<'traveler' | 'owner'>('traveler')
  const [notice, setNotice] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setNotice(
      accountType === 'owner'
        ? 'Votre compte propriétaire sera créé via Supabase Auth dès le raccordement serveur. En attendant, vous pouvez découvrir le parcours d’ajout d’établissement.'
        : 'Votre compte voyageur sera activé dès le raccordement Supabase Auth.',
    )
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
            Créer un compte
          </h1>
          <p className="m-0 mt-1.5 text-[14px] text-[#595959]">
            Une seule identité pour réserver ou gérer vos établissements sur YaPlace.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[14px] border border-[#e3e8ec] bg-white p-7 shadow-[0_8px_28px_rgba(27,34,38,0.06)]"
        >
          {notice && (
            <div className="rounded-[10px] border border-[#a9dfd4] bg-[#e5f6f2] px-4 py-3 text-[13px] font-medium text-[#004f42]">
              {notice}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setAccountType('traveler')}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border px-3 py-2.5 text-[13px] font-bold transition-colors ${
                accountType === 'traveler'
                  ? 'border-[#006b5a] bg-[#006b5a] text-white'
                  : 'border-[#c8d1d6] bg-white text-[#1a1a1a] hover:border-[#006b5a]'
              }`}
            >
              <User className="h-4 w-4" />
              Voyageur
            </button>
            <button
              type="button"
              onClick={() => setAccountType('owner')}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border px-3 py-2.5 text-[13px] font-bold transition-colors ${
                accountType === 'owner'
                  ? 'border-[#006b5a] bg-[#006b5a] text-white'
                  : 'border-[#c8d1d6] bg-white text-[#1a1a1a] hover:border-[#006b5a]'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Propriétaire / Hôtel
            </button>
          </div>

          <p className="m-0 rounded-[8px] bg-[#f7f9fa] px-3 py-2 text-[12px] text-[#595959]">
            {accountType === 'owner'
              ? 'Les membres d’équipe (gérant, réception, entretien) rejoignent votre établissement uniquement sur invitation.'
              : 'Réservez des résidences meublées et hôtels vérifiés et retrouvez tous vos reçus au même endroit.'}
          </p>

          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-[13px] font-bold text-[#1a1a1a]">
              Nom complet
            </label>
            <input
              id="reg-name"
              required
              placeholder="Ex. Koffi Yao"
              className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:border-[#006b5a] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="reg-phone" className="mb-1.5 block text-[13px] font-bold text-[#1a1a1a]">
              Téléphone
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              placeholder="+225 07 00 00 00 00"
              className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:border-[#006b5a] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-[13px] font-bold text-[#1a1a1a]">
              Adresse e-mail
            </label>
            <input
              id="reg-email"
              type="email"
              required
              placeholder="vous@exemple.ci"
              className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:border-[#006b5a] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="reg-pwd" className="mb-1.5 block text-[13px] font-bold text-[#1a1a1a]">
              Mot de passe
            </label>
            <input
              id="reg-pwd"
              type="password"
              required
              placeholder="Minimum 8 caractères"
              className="w-full rounded-[8px] border border-[#c8d1d6] bg-white px-3.5 py-2.5 text-[14px] text-[#1a1a1a] focus:border-[#006b5a] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border-0 bg-[#006b5a] px-5 py-3 text-[14.5px] font-bold text-white transition-colors hover:bg-[#005245]"
          >
            <UserPlus className="h-4 w-4" />
            Créer mon compte
          </button>

          <p className="m-0 pt-1 text-center text-[13px] text-[#595959]">
            Déjà inscrit ?{' '}
            <Link href="/connexion" className="font-bold text-[#006b5a] no-underline hover:underline">
              Se connecter
            </Link>
          </p>
        </form>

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

import type { Metadata } from 'next'
import { Manrope } from 'next/font/google'
import { brandConfig } from '@/config/brand'
import '@/styles/globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  title: `${brandConfig.name} — ${brandConfig.tagline}`,
  description:
    'Plateforme ivoirienne de réservation directe et de gestion hôtelière pour les résidences meublées, hôtels indépendants et villas.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={manrope.variable}>
      <body style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}

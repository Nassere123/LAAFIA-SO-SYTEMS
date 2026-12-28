import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-booking',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'YaPlace | Hôtels, Résidences & Gestion Hôtelière',
  description:
    'Plateforme ivoirienne de réservation directe et de gestion hôtelière multi-établissements — YaPlace.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#007F6B',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

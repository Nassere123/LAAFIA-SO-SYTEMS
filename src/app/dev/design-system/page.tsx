import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BedDouble, DoorOpen, SearchX, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader } from '@/components/ui/card'
import { KpiCard } from '@/components/ui/kpi-card'
import { Alert, EmptyState, ReceiptPaper } from '@/components/ui/feedback'
import { OccupancyBarChart, StatusDonutChart } from '@/components/ui/charts'
import {
  ChannelPill,
  HousekeepingStatusPill,
  OccupationStatusPill,
  PaymentStatusPill,
  ReservationStatusPill,
  ValidationStatusPill,
} from '@/components/ui/status-pill'
import { ListingCard } from '@/components/booking/listing-card'
import {
  SHOWCASE_OCCUPANCY_7D,
  SHOWCASE_UNITS,
} from '@/lib/data/showcase-data'
import { formatFcfa } from '@/lib/format'

const swatches = [
  { name: '--brand-navy', hex: '#012845', text: '#FFFFFF' },
  { name: '--brand-pastel', hex: '#A6C5FE', text: '#012845' },
  { name: '--brand-sky', hex: '#BDE7FF', text: '#012845' },
  { name: '--surface', hex: '#FFFFFF', text: '#012845' },
  { name: '--canvas', hex: '#F5F5F5', text: '#012845' },
  { name: '--text-muted', hex: '#516579', text: '#FFFFFF' },
  { name: '--border', hex: '#DCE5ED', text: '#012845' },
]

export default function DesignSystemGalleryPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[var(--canvas)] pb-16">
      <header className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="eyebrow">Développement uniquement · /dev/design-system</p>
            <h1 className="page-title">Système de design — Laafia So</h1>
            <p className="m-0 mt-1 text-sm text-[var(--text-muted)]">
              Structure Hotella × palette The Royal · Police Manrope · Devise FCFA tabulaire.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className="ds-btn ds-btn-secondary ds-btn-sm no-underline">
              <ArrowLeft className="h-4 w-4" />
              Site public
            </Link>
            <Link href="/pro/tableau-de-bord" className="ds-btn ds-btn-primary ds-btn-sm no-underline">
              Tableau de bord pro
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-8 px-6 py-8">
        {/* Couleurs */}
        <Card>
          <CardHeader
            title="Palette centralisée"
            subtitle="Source unique : src/styles/tokens.css. Un changement se propage aux 4 espaces."
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {swatches.map((s) => (
              <div key={s.name} className="overflow-hidden rounded-2xl border border-[var(--border)]">
                <div
                  className="flex h-20 items-end p-3 text-xs font-bold"
                  style={{ background: s.hex, color: s.text }}
                >
                  {s.hex}
                </div>
                <div className="bg-white px-3 py-2 text-[11px] font-semibold text-[var(--brand-navy)]">
                  {s.name}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Boutons & Badges */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader title="Boutons (46 px par défaut)" />
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primaire bleu nuit</Button>
              <Button variant="pastel">Accent pastel</Button>
              <Button variant="secondary">Secondaire</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="primary" disabled>
                Désactivé
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Statuts séparés"
              subtitle="Réservation, occupation, ménage et paiement affichés distinctement."
            />
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <ReservationStatusPill status="pending" />
                <ReservationStatusPill status="confirmed" />
                <ReservationStatusPill status="checked_in" />
                <ReservationStatusPill status="rejected" />
                <ReservationStatusPill status="expired" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <OccupationStatusPill status="free" />
                <OccupationStatusPill status="occupied" />
                <OccupationStatusPill status="reserved" />
                <OccupationStatusPill status="maintenance" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <HousekeepingStatusPill status="clean" />
                <HousekeepingStatusPill status="dirty" />
                <HousekeepingStatusPill status="in_progress" />
                <PaymentStatusPill status="unpaid" />
                <PaymentStatusPill status="partial" />
                <PaymentStatusPill status="paid" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <ChannelPill channel="web" />
                <ChannelPill channel="comptoir" />
                <ValidationStatusPill status="pending_review" />
                <ValidationStatusPill status="approved" />
                <Badge tone="neutral">Standard</Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* KPI Cards */}
        <div className="ds-kpi-grid">
          <KpiCard
            primary
            label="Libres ce soir"
            value="4"
            meta="Première carte en dégradé pastel"
            icon={<BedDouble className="h-5 w-5" />}
          />
          <KpiCard
            label="Arrivées attendues"
            value="2"
            meta="Carte blanche standard"
            icon={<DoorOpen className="h-5 w-5" />}
          />
          <KpiCard
            label="Montant exemple"
            value={formatFcfa(1250000)}
            meta="Chiffres tabulaires complets"
            icon={<Wallet className="h-5 w-5" />}
          />
          <KpiCard
            label="Taux d’occupation"
            value="67 %"
            meta="Catégories exclusives"
            icon={<BedDouble className="h-5 w-5" />}
          />
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader title="Histogramme 7 jours" />
            <OccupancyBarChart data={SHOWCASE_OCCUPANCY_7D} />
          </Card>
          <Card className="lg:col-span-5">
            <CardHeader title="Anneau d’état du parc" />
            <StatusDonutChart
              segments={[
                { id: 'f', label: 'Libres', count: 3, color: '#146343' },
                { id: 'o', label: 'Occupés', count: 2, color: '#012845' },
                { id: 'm', label: 'Maintenance', count: 1, color: '#A32632' },
              ]}
            />
          </Card>
        </div>

        {/* Carte hébergement + Reçu + Alertes */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <ListingCard unit={SHOWCASE_UNITS[0]} nights={2} checkIn="2027-01-10" checkOut="2027-01-12" guests={2} />
          <ReceiptPaper
            receiptNumber="REC-20261224-00018"
            establishmentName="Résidence Cocody — Laafia So"
            guestName="Koffi Yao"
            unitLabel="Studio 01 — Lagune"
            reservationRef="LFS-2026-482104"
            dateLabel="24 déc. 2026 · 16:12"
            method="Wave"
            paymentType="Acompte"
            amountXof={40000}
            remainingXof={50000}
          />
          <div className="space-y-3">
            <Alert tone="success" title="Succès">Opération confirmée sans doublon.</Alert>
            <Alert tone="warning" title="En attente">Option valide jusqu’à 18:05.</Alert>
            <Alert tone="danger" title="Conflit">Ce créneau vient d’être réservé.</Alert>
            <Alert tone="info" title="Information">Fuseau horaire Africa/Abidjan (24 h).</Alert>
          </div>
        </div>

        <EmptyState
          icon={<SearchX className="h-6 w-6" />}
          title="Absence de résultat"
          description="Exemple d’état vide réutilisé dans la recherche, les réservations et le ménage."
          action={<Button variant="secondary">Réinitialiser</Button>}
        />
      </main>
    </div>
  )
}

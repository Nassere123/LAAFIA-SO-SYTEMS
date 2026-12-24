'use client'

import { useState } from 'react'
import { CheckCircle2, MapPin, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ValidationStatusPill } from '@/components/ui/status-pill'
import { Alert } from '@/components/ui/feedback'
import { SHOWCASE_ESTABLISHMENTS } from '@/lib/data/showcase-data'

export default function PlatformEstablishmentsPage() {
  const [statuses, setStatuses] = useState<Record<string, 'pending_review' | 'approved' | 'rejected'>>({
    'est-assinie': 'pending_review',
  })
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const decide = (id: string, name: string, next: 'approved' | 'rejected') => {
    if (next === 'rejected' && !reason.trim()) {
      setMessage('Un motif de refus explicite est obligatoire avant de rejeter un établissement.')
      return
    }
    setStatuses((prev) => ({ ...prev, [id]: next }))
    setMessage(
      next === 'approved'
        ? `${name} a été approuvé (aperçu local). Ses logements publiés peuvent désormais apparaître sur le site.`
        : `${name} a été refusé avec le motif : « ${reason} ».`,
    )
    setReason('')
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Modération</p>
        <h1 className="page-title">Demandes d’établissements</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Vérifiez les informations publiques et les photos avant d’autoriser la publication en ligne.
        </p>
      </div>

      {message && <Alert tone="info">{message}</Alert>}

      <div className="space-y-4">
        {SHOWCASE_ESTABLISHMENTS.map((est) => {
          const currentStatus = statuses[est.id] ?? est.validationStatus
          return (
            <div key={est.id} className="ds-card flex flex-col gap-5 lg:flex-row lg:items-center">
              <img
                src={est.coverImage}
                alt={est.name}
                className="h-32 w-full rounded-2xl object-cover lg:h-28 lg:w-44"
              />
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="m-0 text-lg font-extrabold text-[var(--brand-navy)]">{est.name}</h2>
                  <ValidationStatusPill status={currentStatus} />
                </div>
                <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                  <MapPin className="h-3.5 w-3.5" />
                  {est.neighborhood}, {est.city} · {est.organizationName} · Soumis le {est.submittedAt}
                </p>
                <p className="m-0 text-sm text-[var(--text-muted)]">{est.description}</p>
              </div>

              {currentStatus === 'pending_review' && (
                <div className="flex w-full flex-col gap-2 lg:w-[270px]">
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Motif (obligatoire si refus)"
                    className="ds-input h-10 min-h-[40px]"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => decide(est.id, est.name, 'approved')}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approuver
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      className="flex-1"
                      onClick={() => decide(est.id, est.name, 'rejected')}
                    >
                      <XCircle className="h-4 w-4" />
                      Refuser
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

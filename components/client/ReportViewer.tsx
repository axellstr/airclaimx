'use client'

import { Clock } from 'lucide-react'

import { LiveFlightView } from '@/components/client/LiveFlightView'
import { PhotoGallery } from '@/components/client/PhotoGallery'
import { StatusStepper } from '@/components/client/StatusStepper'
import { ReportPdfPreview } from '@/components/reports/ReportPdfPreview'
import { EmptyState } from '@/components/shared/EmptyState'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { useMedia } from '@/hooks/useMedia'
import { useReport } from '@/hooks/useReport'
import { formatDate } from '@/lib/utils'
import type { Mission } from '@/types/mission'

interface ReportViewerProps {
  mission: Mission
}

export function ReportViewer({ mission }: ReportViewerProps) {
  const { report, isLoading: reportLoading } = useReport(mission.id)
  const { media, isLoading: mediaLoading } = useMedia(mission.id)

  const isLoading = reportLoading || mediaLoading
  const canShowReport =
    (mission.status === 'done' || mission.status === 'review') && report !== null
  const isAwaitingApproval = mission.status === 'review'

  const progressMessage = (() => {
    switch (mission.status) {
      case 'pending':
        return 'Your request is awaiting operator approval.'
      case 'approved':
        return 'Approved — the drone flight will be scheduled soon.'
      case 'flying':
        return 'Drone is in flight. Photos will be uploaded after landing.'
      case 'processing':
        return 'Photos are being processed. Detections will appear shortly.'
      default:
        return 'Report not available yet.'
    }
  })()

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (mission.status === 'flying') {
    return (
      <div className="space-y-4">
        <StatusStepper status={mission.status} />
        <LiveFlightView mission={mission} />
      </div>
    )
  }

  if (!canShowReport) {
    return (
      <div className="space-y-4">
        <StatusStepper status={mission.status} />
        <EmptyState icon={Clock} message={progressMessage} />
      </div>
    )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-4 duration-300">
      {isAwaitingApproval && (
        <div className="rounded-card border border-orange-900 bg-orange-950/30 px-4 py-3 text-sm text-orange-400">
          Report draft is available for preview. Final approval is pending from the
          operator.
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
              Report PDF
            </p>
            <ReportPdfPreview missionId={mission.id} reportId={report.id} />
          </div>

          <PhotoGallery media={media} />
        </div>

        <aside className="min-w-0 space-y-6 rounded-card border border-surface-border bg-surface-card p-4">
          <StatusStepper status={mission.status} compact embedded />

          {report.summary && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
                Summary
              </p>
              <p className="mt-2 text-sm text-content-secondary">{report.summary}</p>
            </div>
          )}

          {report.operatorNotes && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
                Operator notes
              </p>
              <p className="mt-2 text-sm text-content-secondary">
                {report.operatorNotes}
              </p>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
              Report date
            </p>
            <p className="mt-2 text-sm text-content-primary">
              {formatDate(report.createdAt)}
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

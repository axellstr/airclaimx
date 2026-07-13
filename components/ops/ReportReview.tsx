'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { ApproveButton } from '@/components/ops/ApproveButton'
import { PhotoGallery } from '@/components/client/PhotoGallery'
import { ReportPdfPreview } from '@/components/reports/ReportPdfPreview'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { useMedia } from '@/hooks/useMedia'
import { mockApi } from '@/lib/mock-api'
import { formatDate } from '@/lib/utils'
import type { Mission } from '@/types/mission'
import type { Report } from '@/types/report'

interface ReportReviewProps {
  mission: Mission
  report: Report
}

export function ReportReview({ mission, report }: ReportReviewProps) {
  const { media, isLoading: mediaLoading } = useMedia(mission.id)
  const [summary, setSummary] = useState(report.summary ?? '')
  const [operatorNotes, setOperatorNotes] = useState(report.operatorNotes ?? '')

  useEffect(() => {
    setSummary(report.summary ?? '')
    setOperatorNotes(report.operatorNotes ?? '')
  }, [report.summary, report.operatorNotes])

  const handleSummaryBlur = async () => {
    if (summary !== (report.summary ?? '')) {
      try {
        await mockApi.updateReport(report.id, { summary })
        toast.success('Summary saved')
      } catch (error) {
        toast.error('Could not save summary', {
          description: error instanceof Error ? error.message : 'Please try again.',
        })
      }
    }
  }

  const handleNotesBlur = async () => {
    if (operatorNotes !== (report.operatorNotes ?? '')) {
      try {
        await mockApi.updateReport(report.id, { operatorNotes })
        toast.success('Operator notes saved')
      } catch (error) {
        toast.error('Could not save notes', {
          description: error instanceof Error ? error.message : 'Please try again.',
        })
      }
    }
  }

  if (mediaLoading) {
    return <LoadingSpinner />
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
            Report PDF
          </p>
          <ReportPdfPreview
            missionId={mission.id}
            reportId={report.id}
            showDownload={false}
          />
        </div>

        <PhotoGallery media={media} />
      </div>

      <aside className="flex flex-col gap-5 rounded-card border border-surface-border bg-surface-card p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
            Mission
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-brand">{mission.id}</p>
          <p className="mt-1 text-sm text-content-secondary">{mission.address}</p>
        </div>

        <div>
          <label
            htmlFor="report-summary"
            className="text-xs font-semibold uppercase tracking-widest text-content-muted"
          >
            Summary
          </label>
          <textarea
            id="report-summary"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            onBlur={handleSummaryBlur}
            rows={4}
            className="mt-2 w-full rounded-md border border-surface-border bg-surface-base px-3 py-2 text-sm text-content-primary placeholder:text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            placeholder="Add a report summary…"
          />
        </div>

        <div>
          <label
            htmlFor="operator-notes"
            className="text-xs font-semibold uppercase tracking-widest text-content-muted"
          >
            Operator notes
          </label>
          <textarea
            id="operator-notes"
            value={operatorNotes}
            onChange={(event) => setOperatorNotes(event.target.value)}
            onBlur={handleNotesBlur}
            rows={4}
            className="mt-2 w-full rounded-md border border-surface-border bg-surface-base px-3 py-2 text-sm text-content-primary placeholder:text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            placeholder="Add operator notes…"
          />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
            Report date
          </p>
          <p className="mt-1 text-sm text-content-primary">
            {formatDate(report.createdAt)}
          </p>
        </div>

        <div className="mt-auto border-t border-surface-border pt-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-content-muted">
            Approval
          </p>
          <p className="mt-2 text-sm text-content-secondary">
            Approving this report will mark the mission as done and make it visible to
            the client.
          </p>
          <div className="mt-4">
            <ApproveButton missionId={mission.id} report={report} />
          </div>
        </div>
      </aside>
    </div>
  )
}

'use client'

import { Download } from 'lucide-react'

import { ErrorMessage } from '@/components/shared/ErrorMessage'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { useReportPdfUrl } from '@/hooks/useReportPdfUrl'

interface ReportPdfPreviewProps {
  missionId: string
  reportId: string
  showDownload?: boolean
}

export function ReportPdfPreview({
  missionId,
  reportId,
  showDownload = true,
}: ReportPdfPreviewProps) {
  const { url, isGenerating, error } = useReportPdfUrl(missionId)

  return (
    <div className="space-y-3">
      {showDownload && (
        <div className="flex items-center justify-end">
          <Button variant="outline" size="sm" asChild disabled={!url || isGenerating}>
            <a
              href={url ?? undefined}
              download={`${missionId}-report.pdf`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Download className="h-4 w-4" />
              Download
            </a>
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-card border border-surface-border bg-surface-base">
        {isGenerating && (
          <div className="flex h-[360px] md:h-[480px] items-center justify-center">
            <LoadingSpinner />
          </div>
        )}
        {!isGenerating && error && (
          <div className="flex h-[360px] md:h-[480px] items-center justify-center p-6">
            <ErrorMessage message={error} />
          </div>
        )}
        {!isGenerating && !error && url && (
          <iframe
            src={url}
            title={`Inspection report ${reportId}`}
            className="h-[360px] md:h-[480px] w-full"
          />
        )}
        {!isGenerating && !error && !url && (
          <div className="flex h-[360px] md:h-[480px] items-center justify-center text-sm text-content-muted">
            Report PDF unavailable.
          </div>
        )}
      </div>
    </div>
  )
}

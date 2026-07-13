'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CheckCircle2, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

import { PhotoUploader } from '@/components/ops/PhotoUploader'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { mockApi } from '@/lib/mock-api'
import type { Media } from '@/types/media'
import type { Mission } from '@/types/mission'
import type { Report } from '@/types/report'

interface MissionInternalNotesProps {
  mission: Mission
}

export function MissionInternalNotes({ mission }: MissionInternalNotesProps) {
  const [operatorNotes, setOperatorNotes] = useState(mission.operatorNotes ?? '')
  const [notesSaved, setNotesSaved] = useState(false)

  useEffect(() => {
    setOperatorNotes(mission.operatorNotes ?? '')
  }, [mission.operatorNotes])

  const handleNotesBlur = async () => {
    if (operatorNotes === (mission.operatorNotes ?? '')) return
    try {
      await mockApi.updateMissionOperatorNotes(mission.id, operatorNotes)
      setNotesSaved(true)
      toast.success('Internal notes saved')
      window.setTimeout(() => setNotesSaved(false), 2000)
    } catch (error) {
      toast.error('Could not save notes', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    }
  }

  return (
    <div className="rounded-card border border-surface-border bg-surface-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-content-muted">
        Internal notes
      </h2>
      <p className="mt-1 text-xs text-content-muted">
        Operator-only — not visible to the client.
      </p>
      <div className="mt-3 space-y-1.5">
        <Label htmlFor="mission-operator-notes" className="sr-only">
          Internal notes
        </Label>
        <textarea
          id="mission-operator-notes"
          value={operatorNotes}
          onChange={(event) => setOperatorNotes(event.target.value)}
          onBlur={() => void handleNotesBlur()}
          rows={3}
          placeholder="Add internal context for this mission…"
          className="w-full rounded-md border border-surface-border bg-surface-base px-3 py-2 text-sm text-content-primary placeholder:text-content-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        />
        {notesSaved && <p className="text-xs text-green-400">Notes saved</p>}
      </div>
    </div>
  )
}

interface MissionActionsProps {
  mission: Mission
  media: Media[]
  report: Report | null
  onPhotosUploaded: () => void
  showDetections?: boolean
}

export function MissionActions({
  mission,
  media,
  report,
  onPhotosUploaded,
  showDetections = false,
}: MissionActionsProps) {
  return (
    <div className="rounded-card border border-surface-border bg-surface-card p-5">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-content-muted">
        Actions
      </h2>

      <div className="mt-4">
        {mission.status === 'pending' && (
          <p className="text-sm text-content-secondary">
            Approve or deny this mission from the mission queue.
          </p>
        )}

        {mission.status === 'approved' && (
          <p className="text-sm text-content-secondary">
            Cleared for takeoff — launch the flight from the pre-flight panel above.
          </p>
        )}

        {mission.status === 'flying' && (
          <p className="text-sm text-content-secondary">
            Flight in progress — follow the live cockpit above. Photos upload
            automatically when the drone returns.
          </p>
        )}

        {mission.status === 'processing' && (
          <div className="space-y-3">
            <p className="text-sm text-content-secondary">
              {media.length > 0
                ? showDetections
                  ? `${media.length} photo${media.length === 1 ? '' : 's'} uploaded. Add more angles if needed, or review detections above.`
                  : `${media.length} photo${media.length === 1 ? '' : 's'} uploaded. Add more angles if needed.`
                : 'Upload photos to continue processing.'}
            </p>
            <PhotoUploader missionId={mission.id} onComplete={onPhotosUploaded} />
          </div>
        )}

        {mission.status === 'review' && report && (
          <div className="space-y-3">
            <p className="text-sm text-content-secondary">
              Report is ready for operator review and approval.
            </p>
            <Button asChild>
              <Link href={`/ops/reports/${report.id}`}>Review Report</Link>
            </Button>
          </div>
        )}

        {mission.status === 'review' && !report && (
          <p className="text-sm text-content-secondary">
            Report is being prepared. Send to review again if needed.
          </p>
        )}

        {mission.status === 'done' && (
          <div className="flex items-start gap-3 rounded-md border border-green-900 bg-green-950/30 p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
            <div className="space-y-2">
              <p className="text-sm font-medium text-green-400">
                Mission complete — report approved.
              </p>
              <Link
                href={`/dashboard/${mission.id}`}
                className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
              >
                View client report
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {mission.status === 'denied' && (
          <p className="text-sm text-red-400">
            This mission was denied. Reason: {mission.denialReason ?? 'Not specified'}
          </p>
        )}
      </div>
    </div>
  )
}

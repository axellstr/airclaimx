'use client'

import { notFound, useRouter } from 'next/navigation'
import { RocketIcon } from 'lucide-react'
import { toast } from 'sonner'

import { DetectionResults } from '@/components/ops/DetectionResults'
import { MissionCockpit } from '@/components/ops/MissionCockpit'
import { MissionActions, MissionInternalNotes } from '@/components/ops/MissionDetail'
import { MissionMetaStrip } from '@/components/shared/MissionMetaStrip'
import { PageBreadcrumb } from '@/components/shared/PageBreadcrumb'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { mockApi } from '@/lib/mock-api'
import { useMedia } from '@/hooks/useMedia'
import { useMission } from '@/hooks/useMission'
import { useReport } from '@/hooks/useReport'

interface OpsMissionDetailPageProps {
  params: { id: string }
}

export default function OpsMissionDetailPage({ params }: OpsMissionDetailPageProps) {
  const router = useRouter()
  const { mission, isLoading: missionLoading } = useMission(params.id)
  const { media, isLoading: mediaLoading } = useMedia(params.id)
  const { report, isLoading: reportLoading } = useReport(params.id)

  const isLoading = missionLoading || mediaLoading || reportLoading

  if (isLoading) {
    return (
      <>
        <SiteHeader title="Mission Detail" />
        <LoadingSpinner />
      </>
    )
  }

  if (!mission) {
    notFound()
  }

  const showDetections =
    media.length > 0 &&
    ['processing', 'review', 'done'].includes(mission.status)

  const handleLaunchFlight = async () => {
    try {
      await mockApi.updateMissionStatus(mission.id, 'flying')
      toast.success('Drone launched', {
        description: `${mission.id} — live flight in progress.`,
      })
    } catch (error) {
      toast.error('Could not launch flight', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    }
  }

  const handleSendToReview = async () => {
    try {
      const report = await mockApi.createReportForMission(mission.id)
      await mockApi.updateMissionStatus(mission.id, 'review')
      toast.success('Sent to review', {
        description: `Report draft created for ${mission.id}.`,
      })
      router.push(`/ops/reports/${report.id}`)
    } catch (error) {
      toast.error('Could not send to review', {
        description: error instanceof Error ? error.message : 'Please try again.',
      })
    }
  }

  const handlePhotosUploaded = () => {
    toast.success('Flight complete', {
      description: 'Photos captured and processing started.',
    })
  }

  return (
    <>
      <SiteHeader title="Mission Detail" />
      <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <PageBreadcrumb
          items={[
            { label: 'Missions', href: '/ops/missions' },
            { label: mission.id },
          ]}
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <StatusBadge status={mission.status} />
            <div className="min-w-0">
              <h1 className="font-mono text-xl font-bold text-brand">{mission.id}</h1>
              <p className="mt-1 truncate text-sm text-content-secondary">
                {mission.address}
              </p>
            </div>
          </div>

          {mission.status === 'processing' && media.length > 0 && (
            <Button
              className="shrink-0"
              onClick={() => void handleSendToReview()}
            >
              Send to Review
            </Button>
          )}
        </div>

        <MissionMetaStrip mission={mission} notesLabel="Client notes" />

        {mission.status === 'approved' && (
          <section
            aria-label="Pre-flight"
            className="rounded-card border border-brand/40 bg-brand/5 p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-content-primary">
                  <RocketIcon className="h-4 w-4 text-brand" aria-hidden />
                  Cleared for takeoff
                </h2>
                <p className="mt-1 max-w-xl text-sm text-content-secondary">
                  Mission approved. Launch the drone to start the live inspection —
                  the client follows the flight in real time from their portal.
                </p>
              </div>
              <Button size="lg" onClick={() => void handleLaunchFlight()}>
                <RocketIcon className="mr-2 h-4 w-4" aria-hidden />
                Launch Flight
              </Button>
            </div>
          </section>
        )}

        {mission.status === 'flying' && (
          <section
            aria-label="Live flight"
            className="overflow-hidden rounded-card border border-surface-border bg-surface-card"
          >
            <div className="border-b border-surface-border bg-surface-elevated px-4 py-2.5 sm:px-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                Live flight
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <MissionCockpit mission={mission} onComplete={handlePhotosUploaded} />
            </div>
          </section>
        )}

        <MissionInternalNotes mission={mission} />

        {showDetections && <DetectionResults media={media} />}

        <MissionActions
          mission={mission}
          media={media}
          report={report}
          onPhotosUploaded={handlePhotosUploaded}
          showDetections={showDetections}
        />
      </main>
    </>
  )
}
